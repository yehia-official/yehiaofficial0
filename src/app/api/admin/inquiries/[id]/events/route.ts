import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  applyAdminSessionCookies,
  clearAdminSessionCookies,
  resolveAdminSession,
} from "@/lib/auth/admin-auth";
import { listAdminInquiryEvents, isAdminDataConfigured } from "@/lib/persistence/admin-crm";

export const dynamic = "force-dynamic";

const uuidSchema = z.string().uuid();

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(request: NextRequest, context: RouteContext) {
  const origin = request.headers.get("origin");
  if (origin) {
    try {
      if (new URL(origin).origin !== new URL(request.url).origin) {
        return NextResponse.json(
          { ok: false, error: "request_rejected" },
          { status: 403, headers: { "Cache-Control": "no-store, max-age=0" } }
        );
      }
    } catch {
      return NextResponse.json(
        { ok: false, error: "request_rejected" },
        { status: 403, headers: { "Cache-Control": "no-store, max-age=0" } }
      );
    }
  }

  const session = await resolveAdminSession(request);

  if (!session.ok) {
    const response = NextResponse.json(
      { ok: false, error: session.reason },
      {
        status:
          session.reason === "forbidden"
            ? 403
            : session.reason === "unavailable"
              ? 503
              : 401,
        headers: { "Cache-Control": "no-store, max-age=0" },
      }
    );

    if (session.reason !== "unavailable") {
      clearAdminSessionCookies(response);
    }

    return response;
  }

  if (!isAdminDataConfigured()) {
    return NextResponse.json(
      { ok: false, error: "admin_data_not_configured" },
      { status: 503, headers: { "Cache-Control": "no-store, max-age=0" } }
    );
  }

  const { id } = await context.params;
  const parsedId = uuidSchema.safeParse(id);

  if (!parsedId.success) {
    return NextResponse.json(
      { ok: false, error: "invalid_inquiry_id" },
      { status: 400, headers: { "Cache-Control": "no-store, max-age=0" } }
    );
  }

  try {
    const events = await listAdminInquiryEvents(parsedId.data, 25);
    const response = NextResponse.json(
      { ok: true, events },
      { headers: { "Cache-Control": "no-store, max-age=0" } }
    );

    return session.refreshedSession
      ? applyAdminSessionCookies(response, session.refreshedSession)
      : response;
  } catch {
    console.error("[AdminCRM] Inquiry activity request failed.");
    return NextResponse.json(
      { ok: false, error: "admin_activity_unavailable" },
      { status: 503, headers: { "Cache-Control": "no-store, max-age=0" } }
    );
  }
}
