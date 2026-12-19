import { NextRequest, NextResponse } from "next/server";

const ACCESS_COOKIE = "ym_admin_access";
const REFRESH_COOKIE = "ym_admin_refresh";
const ACCESS_COOKIE_MAX_AGE = 60 * 60;
const REFRESH_COOKIE_MAX_AGE = 60 * 60 * 24 * 30;

type SupabaseAuthConfig = {
  url: string;
  publishableKey: string;
};

export type AdminUser = {
  id: string;
  email: string;
};

export type AdminAuthSession = {
  access_token: string;
  refresh_token: string;
  expires_in?: number;
  user?: {
    id?: string;
    email?: string;
    email_confirmed_at?: string | null;
    confirmed_at?: string | null;
  };
};

type SupabaseUser = {
  id?: string;
  email?: string;
  email_confirmed_at?: string | null;
  confirmed_at?: string | null;
};

export type AdminSessionResolution =
  | { ok: true; user: AdminUser; refreshedSession?: AdminAuthSession }
  | { ok: false; reason: "unauthorized" | "forbidden" | "unavailable" };

function getAuthConfig(): SupabaseAuthConfig | null {
  const rawUrl = process.env.SUPABASE_URL?.trim();
  const publishableKey = process.env.SUPABASE_PUBLISHABLE_KEY?.trim();

  const validKey =
    publishableKey?.startsWith("sb_publishable_") ||
    Boolean(publishableKey?.startsWith("eyJ"));

  if (!rawUrl || !publishableKey || !validKey) {
    return null;
  }

  try {
    const parsedUrl = new URL(rawUrl);
    if (
      parsedUrl.protocol !== "https:" &&
      !(parsedUrl.protocol === "http:" &&
        ["localhost", "127.0.0.1"].includes(parsedUrl.hostname))
    ) {
      return null;
    }

    return {
      url: parsedUrl.toString().replace(/\/+$/, ""),
      publishableKey,
    };
  } catch {
    return null;
  }
}

export function isAdminAuthConfigured(): boolean {
  return Boolean(getAuthConfig() && getAdminEmailAllowlist().size > 0);
}

export function getAdminEmailAllowlist(): Set<string> {
  return new Set(
    (process.env.ADMIN_EMAILS ?? "")
      .split(",")
      .map((email) => email.trim().toLowerCase())
      .filter(Boolean)
  );
}

function isAllowedAdmin(email: string): boolean {
  return getAdminEmailAllowlist().has(email.trim().toLowerCase());
}

async function authRequest<T>(
  path: string,
  init: RequestInit
): Promise<{ response: Response; data: T | null }> {
  const config = getAuthConfig();
  if (!config) {
    throw new Error("Supabase Auth is not configured.");
  }

  const response = await fetch(`${config.url}/auth/v1/${path}`, {
    ...init,
    headers: (() => {
      const requestHeaders = new Headers(init.headers);
      requestHeaders.set("apikey", config.publishableKey);
      requestHeaders.set("Content-Type", "application/json");
      requestHeaders.set("Accept", "application/json");
      return requestHeaders;
    })(),
    cache: "no-store",
    signal: AbortSignal.timeout(8_000),
  });

  let data: T | null = null;
  try {
    data = (await response.json()) as T;
  } catch {
    data = null;
  }

  return { response, data };
}

export async function signInAdmin(
  email: string,
  password: string
): Promise<
  | { ok: true; session: AdminAuthSession; user: AdminUser }
  | { ok: false; reason: "invalid_credentials" | "forbidden" | "unavailable" }
> {
  if (!isAdminAuthConfigured()) {
    return { ok: false, reason: "unavailable" };
  }

  try {
    const { response, data } = await authRequest<AdminAuthSession>(
      "token?grant_type=password",
      {
        method: "POST",
        body: JSON.stringify({ email, password }),
      }
    );

    if (!response.ok || !data?.access_token || !data.refresh_token || !data.user?.id) {
      return { ok: false, reason: response.status >= 500 ? "unavailable" : "invalid_credentials" };
    }

    const userEmail = data.user.email?.trim().toLowerCase();
    const confirmed =
      Boolean(data.user.email_confirmed_at) || Boolean(data.user.confirmed_at);

    if (!userEmail || !confirmed || !isAllowedAdmin(userEmail)) {
      await authRequest("logout", {
        method: "POST",
        headers: { Authorization: `Bearer ${data.access_token}` },
      }).catch(() => undefined);

      return { ok: false, reason: "forbidden" };
    }

    return {
      ok: true,
      session: data,
      user: { id: data.user.id ?? "", email: userEmail },
    };
  } catch {
    return { ok: false, reason: "unavailable" };
  }
}

async function fetchCurrentUser(accessToken: string): Promise<{
  status: number;
  user: SupabaseUser | null;
}> {
  const { response, data } = await authRequest<SupabaseUser>("user", {
    method: "GET",
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  return { status: response.status, user: data };
}

async function refreshAdminSession(
  refreshToken: string
): Promise<AdminAuthSession | null> {
  const { response, data } = await authRequest<AdminAuthSession>(
    "token?grant_type=refresh_token",
    {
      method: "POST",
      body: JSON.stringify({ refresh_token: refreshToken }),
    }
  );

  if (
    !response.ok ||
    !data?.access_token ||
    !data.refresh_token ||
    !data.user?.id ||
    !data.user.email ||
    (!data.user.email_confirmed_at && !data.user.confirmed_at)
  ) {
    return null;
  }

  return data;
}

export async function resolveAdminSession(
  request: NextRequest
): Promise<AdminSessionResolution> {
  if (!isAdminAuthConfigured()) {
    return { ok: false, reason: "unavailable" };
  }

  const accessToken = request.cookies.get(ACCESS_COOKIE)?.value;
  const refreshToken = request.cookies.get(REFRESH_COOKIE)?.value;

  if (!accessToken && !refreshToken) {
    return { ok: false, reason: "unauthorized" };
  }

  try {
    if (accessToken) {
      const current = await fetchCurrentUser(accessToken);
      const email = current.user?.email?.trim().toLowerCase();

      if (current.status >= 500) {
        return { ok: false, reason: "unavailable" };
      }

      if (current.user && email) {
        const confirmed =
          Boolean(current.user.email_confirmed_at) ||
          Boolean(current.user.confirmed_at);

        if (!confirmed || !isAllowedAdmin(email)) {
          await revokeAdminSession(accessToken);
          return { ok: false, reason: "forbidden" };
        }

        return {
          ok: true,
          user: { id: current.user.id ?? "", email },
        };
      }
    }

    if (!refreshToken) {
      return { ok: false, reason: "unauthorized" };
    }

    const refreshedSession = await refreshAdminSession(refreshToken);
    const refreshedEmail = refreshedSession?.user?.email?.trim().toLowerCase();

    if (!refreshedSession || !refreshedEmail) {
      return { ok: false, reason: "unauthorized" };
    }

    if (!isAllowedAdmin(refreshedEmail)) {
      await revokeAdminSession(refreshedSession.access_token);
      return { ok: false, reason: "forbidden" };
    }

    return {
      ok: true,
      user: {
        id: refreshedSession.user?.id ?? "",
        email: refreshedEmail,
      },
      refreshedSession,
    };
  } catch {
    return { ok: false, reason: "unavailable" };
  }
}

export function applyAdminSessionCookies(
  response: NextResponse,
  session: AdminAuthSession
): NextResponse {
  const secure = process.env.NODE_ENV === "production";

  response.cookies.set(ACCESS_COOKIE, session.access_token, {
    httpOnly: true,
    secure,
    sameSite: "strict",
    path: "/",
    maxAge: Math.max(60, Math.min(session.expires_in ?? ACCESS_COOKIE_MAX_AGE, ACCESS_COOKIE_MAX_AGE)),
  });

  response.cookies.set(REFRESH_COOKIE, session.refresh_token, {
    httpOnly: true,
    secure,
    sameSite: "strict",
    path: "/",
    maxAge: REFRESH_COOKIE_MAX_AGE,
  });

  return response;
}

export function clearAdminSessionCookies(response: NextResponse): NextResponse {
  const secure = process.env.NODE_ENV === "production";

  for (const name of [ACCESS_COOKIE, REFRESH_COOKIE]) {
    response.cookies.set(name, "", {
      httpOnly: true,
      secure,
      sameSite: "strict",
      path: "/",
      maxAge: 0,
    });
  }

  return response;
}

export async function revokeAdminSession(accessToken: string): Promise<void> {
  if (!getAuthConfig()) {
    return;
  }

  await authRequest("logout", {
    method: "POST",
    headers: { Authorization: `Bearer ${accessToken}` },
  }).catch(() => undefined);
}
