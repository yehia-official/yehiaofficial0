import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  applyAdminSessionCookies,
  isAdminAuthConfigured,
  signInAdmin,
} from "@/lib/auth/admin-auth";
import { hashRequestIp } from "@/lib/persistence/supabase";
import { consumeAdminLoginRateLimit } from "@/lib/persistence/admin-crm";

export const dynamic = "force-dynamic";

const loginSchema = z.object({
  email: z.string().trim().email().max(180),
  password: z.string().min(1).max(128),
});

function jsonResponse(
  body: Record<string, unknown>,
  status = 200
): NextResponse {
  return NextResponse.json(body, {
    status,
    headers: {
      "Cache-Control": "no-store, max-age=0",
      "X-Content-Type-Options": "nosniff",
    },
  });
}

function isSameOrigin(request: NextRequest): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return false;

  try {
    return new URL(origin).origin === new URL(request.url).origin;
  } catch {
    return false;
  }
}

export async function POST(request: NextRequest) {
  if (!isSameOrigin(request)) {
    return jsonResponse({ ok: false, error: "request_rejected" }, 403);
  }

  if (!isAdminAuthConfigured()) {
    return jsonResponse({ ok: false, error: "admin_auth_not_configured" }, 503);
  }

  const contentType = request.headers.get("content-type")?.toLowerCase() ?? "";
  if (!contentType.includes("application/json")) {
    return jsonResponse({ ok: false, error: "invalid_request" }, 415);
  }

  const declaredLength = Number(request.headers.get("content-length") ?? 0);
  if (declaredLength > 8_192) {
    return jsonResponse({ ok: false, error: "request_too_large" }, 413);
  }

  let body: unknown;
  try {
    const raw = await request.text();
    if (new TextEncoder().encode(raw).byteLength > 8_192) {
      return jsonResponse({ ok: false, error: "request_too_large" }, 413);
    }
    body = JSON.parse(raw);
  } catch {
    return jsonResponse({ ok: false, error: "invalid_request" }, 400);
  }

  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return jsonResponse({ ok: false, error: "invalid_credentials" }, 400);
  }

  let allowed: boolean;
  try {
    const ipHash = hashRequestIp(request);
    allowed = await consumeAdminLoginRateLimit(ipHash, 6, 900);
  } catch {
    console.error("[AdminAuth] Login rate-limit service unavailable.");
    return jsonResponse({ ok: false, error: "admin_auth_not_ready" }, 503);
  }

  if (!allowed) {
    return jsonResponse({ ok: false, error: "rate_limited" }, 429);
  }

  const result = await signInAdmin(
    parsed.data.email.toLowerCase(),
    parsed.data.password
  );

  if (!result.ok) {
    if (result.reason === "unavailable") {
      return jsonResponse({ ok: false, error: "admin_auth_not_ready" }, 503);
    }

    return jsonResponse(
      {
        ok: false,
        error:
          result.reason === "forbidden"
            ? "admin_access_denied"
            : "invalid_credentials",
      },
      result.reason === "forbidden" ? 403 : 401
    );
  }

  const response = jsonResponse({
    ok: true,
    user: result.user,
  });

  return applyAdminSessionCookies(response, result.session);
}
