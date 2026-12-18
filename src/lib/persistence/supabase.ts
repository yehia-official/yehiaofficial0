import { createHmac } from "node:crypto";

type SupabaseConfig = {
  url: string;
  secretKey: string;
};

type PersistInquiryInput = {
  referenceCode: string;
  kind: "contact" | "institution";
  locale: "ar" | "en";
  payload: Record<string, unknown>;
  ipHash: string;
  privacyNoticeVersion: string;
};

function getSupabaseConfig(): SupabaseConfig | null {
  const rawUrl = process.env.SUPABASE_URL?.trim();
  const secretKey = process.env.SUPABASE_SECRET_KEY?.trim();

  // Accept only the current Supabase Secret API key format. Publishable keys
  // must never be used to persist private inquiries from this server route.
  if (!rawUrl || !secretKey || !secretKey.startsWith("sb_secret_")) {
    return null;
  }

  try {
    const parsedUrl = new URL(rawUrl);
    const isSecure = parsedUrl.protocol === "https:";
    const isLocalDevelopment =
      parsedUrl.protocol === "http:" &&
      ["localhost", "127.0.0.1"].includes(parsedUrl.hostname);

    if (!isSecure && !isLocalDevelopment) {
      return null;
    }

    return {
      url: parsedUrl.toString().replace(/\/+$/, ""),
      secretKey,
    };
  } catch {
    return null;
  }
}

export function isInquiryStorageConfigured(): boolean {
  return getSupabaseConfig() !== null;
}

/**
 * Hashes the proxy-provided client IP with a server-only secret.
 * Raw IP addresses are never sent to or stored in the database.
 */
export function hashRequestIp(request: Request): string {
  const config = getSupabaseConfig();

  if (!config) {
    throw new Error("Inquiry storage is not configured.");
  }

  const forwardedFor = request.headers
    .get("x-forwarded-for")
    ?.split(",")[0]
    ?.trim();
  const realIp = request.headers.get("x-real-ip")?.trim();
  const clientIp = realIp || forwardedFor || "unknown-client";
  const hashSecret =
    process.env.RATE_LIMIT_HASH_SECRET?.trim() || config.secretKey;

  return createHmac("sha256", hashSecret).update(clientIp).digest("hex");
}

function buildHeaders(config: SupabaseConfig): Record<string, string> {
  return {
    apikey: config.secretKey,
    "Content-Type": "application/json",
    Accept: "application/json",
  };
}

async function supabaseFetch(
  url: string,
  init: RequestInit
): Promise<Response> {
  return fetch(url, {
    ...init,
    cache: "no-store",
    signal: AbortSignal.timeout(8_000),
  });
}

/**
 * Calls a Postgres function so rate-limit increments are atomic and shared
 * across serverless instances rather than being kept in process memory.
 */
export async function consumeInquiryRateLimit(
  ipHash: string,
  maxRequests = 6,
  windowSeconds = 600
): Promise<boolean> {
  const config = getSupabaseConfig();

  if (!config) {
    throw new Error("Inquiry storage is not configured.");
  }

  const response = await supabaseFetch(
    `${config.url}/rest/v1/rpc/consume_inquiry_rate_limit`,
    {
      method: "POST",
      headers: buildHeaders(config),
      body: JSON.stringify({
        p_ip_hash: ipHash,
        p_max_requests: maxRequests,
        p_window_seconds: windowSeconds,
      }),
    }
  );

  if (!response.ok) {
    throw new Error("Inquiry rate-limit service is unavailable.");
  }

  const allowed: unknown = await response.json();

  if (typeof allowed !== "boolean") {
    throw new Error("Inquiry rate-limit service returned an invalid response.");
  }

  return allowed;
}

export async function persistInquiry(
  input: PersistInquiryInput
): Promise<void> {
  const config = getSupabaseConfig();

  if (!config) {
    throw new Error("Inquiry storage is not configured.");
  }

  const response = await supabaseFetch(
    `${config.url}/rest/v1/inquiries`,
    {
      method: "POST",
      headers: {
        ...buildHeaders(config),
        Prefer: "return=minimal",
      },
      body: JSON.stringify({
        reference_code: input.referenceCode,
        kind: input.kind,
        locale: input.locale,
        payload: input.payload,
        ip_hash: input.ipHash,
        privacy_notice_version: input.privacyNoticeVersion,
      }),
    }
  );

  if (!response.ok) {
    throw new Error("Inquiry could not be persisted.");
  }
}

export async function markInquiryEmailDispatched(
  referenceCode: string
): Promise<void> {
  const config = getSupabaseConfig();

  if (!config) {
    throw new Error("Inquiry storage is not configured.");
  }

  const response = await supabaseFetch(
    `${config.url}/rest/v1/inquiries?reference_code=eq.${encodeURIComponent(referenceCode)}`,
    {
      method: "PATCH",
      headers: {
        ...buildHeaders(config),
        Prefer: "return=minimal",
      },
      body: JSON.stringify({ email_dispatched: true }),
    }
  );

  if (!response.ok) {
    throw new Error("Inquiry email status could not be updated.");
  }
}
