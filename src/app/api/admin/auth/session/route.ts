import { NextRequest, NextResponse } from "next/server";
import {
  applyAdminSessionCookies,
  clearAdminSessionCookies,
  resolveAdminSession,
} from "@/lib/auth/admin-auth";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const result = await resolveAdminSession(request);

  if (!result.ok) {
    const response = NextResponse.json(
      {
        ok: false,
        error: result.reason,
      },
      {
        status:
          result.reason === "forbidden"
            ? 403
            : result.reason === "unavailable"
              ? 503
              : 401,
        headers: {
          "Cache-Control": "no-store, max-age=0",
        },
      }
    );

    if (result.reason !== "unavailable") {
      return clearAdminSessionCookies(response);
    }

    return response;
  }

  const response = NextResponse.json(
    {
      ok: true,
      user: result.user,
    },
    {
      headers: {
        "Cache-Control": "no-store, max-age=0",
      },
    }
  );

  return result.refreshedSession
    ? applyAdminSessionCookies(response, result.refreshedSession)
    : response;
}
