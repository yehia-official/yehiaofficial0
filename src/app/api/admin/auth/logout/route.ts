import { NextRequest, NextResponse } from "next/server";
import {
  clearAdminSessionCookies,
  revokeAdminSession,
} from "@/lib/auth/admin-auth";

export const dynamic = "force-dynamic";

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
    return NextResponse.json(
      { ok: false, error: "request_rejected" },
      { status: 403 }
    );
  }

  const accessToken = request.cookies.get("ym_admin_access")?.value;
  if (accessToken) {
    await revokeAdminSession(accessToken);
  }

  const response = NextResponse.json(
    { ok: true },
    {
      headers: {
        "Cache-Control": "no-store, max-age=0",
      },
    }
  );

  return clearAdminSessionCookies(response);
}
