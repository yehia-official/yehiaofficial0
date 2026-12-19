import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  applyAdminSessionCookies,
  clearAdminSessionCookies,
  resolveAdminSession,
} from "@/lib/auth/admin-auth";
import {
  completeAdminInquiryFollowUp,
  isAdminDataConfigured,
  listAdminInquiryFollowUps,
  scheduleAdminInquiryFollowUp,
} from "@/lib/persistence/admin-crm";

export const dynamic = "force-dynamic";

const uuidSchema = z.string().uuid();
const scheduleSchema = z.object({
  scheduledFor: z.string().datetime({ offset: true }),
  note: z.string().trim().max(1000).default(""),
});
const completionSchema = z.object({
  followUpId: uuidSchema,
});

type RouteContext = {
  params: Promise<{ id: string }>;
};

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

function sameOrigin(request: NextRequest, requireOrigin: boolean): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return !requireOrigin;

  try {
    return new URL(origin).origin === new URL(request.url).origin;
  } catch {
    return false;
  }
}

async function authenticate(request: NextRequest) {
  const session = await resolveAdminSession(request);

  if (!session.ok) {
    const response = jsonResponse(
      { ok: false, error: session.reason },
      session.reason === "forbidden"
        ? 403
        : session.reason === "unavailable"
          ? 503
          : 401
    );

    if (session.reason !== "unavailable") {
      clearAdminSessionCookies(response);
    }

    return { ok: false as const, response };
  }

  return {
    ok: true as const,
    user: session.user,
    apply: (response: NextResponse) =>
      session.refreshedSession
        ? applyAdminSessionCookies(response, session.refreshedSession)
        : response,
  };
}

async function parseInquiryId(context: RouteContext) {
  const { id } = await context.params;
  return uuidSchema.safeParse(id);
}

async function readJson(request: NextRequest): Promise<
  | { ok: true; value: unknown }
  | { ok: false; response: NextResponse }
> {
  const contentType = request.headers.get("content-type")?.toLowerCase() ?? "";
  if (!contentType.includes("application/json")) {
    return {
      ok: false,
      response: jsonResponse({ ok: false, error: "invalid_request" }, 415),
    };
  }

  const declaredLength = Number(request.headers.get("content-length") ?? 0);
  if (declaredLength > 8_192) {
    return {
      ok: false,
      response: jsonResponse({ ok: false, error: "request_too_large" }, 413),
    };
  }

  try {
    const raw = await request.text();
    if (new TextEncoder().encode(raw).byteLength > 8_192) {
      return {
        ok: false,
        response: jsonResponse({ ok: false, error: "request_too_large" }, 413),
      };
    }

    return { ok: true, value: JSON.parse(raw) as unknown };
  } catch {
    return {
      ok: false,
      response: jsonResponse({ ok: false, error: "invalid_request" }, 400),
    };
  }
}

export async function GET(request: NextRequest, context: RouteContext) {
  if (!sameOrigin(request, false)) {
    return jsonResponse({ ok: false, error: "request_rejected" }, 403);
  }

  const auth = await authenticate(request);
  if (!auth.ok) return auth.response;

  if (!isAdminDataConfigured()) {
    return auth.apply(
      jsonResponse({ ok: false, error: "admin_data_not_configured" }, 503)
    );
  }

  const parsedId = await parseInquiryId(context);
  if (!parsedId.success) {
    return auth.apply(
      jsonResponse({ ok: false, error: "invalid_inquiry_id" }, 400)
    );
  }

  try {
    const followUps = await listAdminInquiryFollowUps(parsedId.data, 30);
    return auth.apply(jsonResponse({ ok: true, followUps }));
  } catch {
    console.error("[AdminCRM] Follow-up history request failed.");
    return auth.apply(
      jsonResponse({ ok: false, error: "follow_up_history_unavailable" }, 503)
    );
  }
}

export async function POST(request: NextRequest, context: RouteContext) {
  if (!sameOrigin(request, true)) {
    return jsonResponse({ ok: false, error: "request_rejected" }, 403);
  }

  const auth = await authenticate(request);
  if (!auth.ok) return auth.response;

  if (!isAdminDataConfigured()) {
    return auth.apply(
      jsonResponse({ ok: false, error: "admin_data_not_configured" }, 503)
    );
  }

  const parsedId = await parseInquiryId(context);
  if (!parsedId.success) {
    return auth.apply(
      jsonResponse({ ok: false, error: "invalid_inquiry_id" }, 400)
    );
  }

  const parsedBody = await readJson(request);
  if (!parsedBody.ok) return auth.apply(parsedBody.response);

  const parsed = scheduleSchema.safeParse(parsedBody.value);
  if (!parsed.success) {
    return auth.apply(
      jsonResponse({ ok: false, error: "invalid_follow_up" }, 400)
    );
  }

  const scheduledTimestamp = Date.parse(parsed.data.scheduledFor);
  if (
    !Number.isFinite(scheduledTimestamp) ||
    scheduledTimestamp < Date.now() - 60_000 ||
    scheduledTimestamp > Date.now() + 365 * 24 * 60 * 60 * 1000
  ) {
    return auth.apply(
      jsonResponse({ ok: false, error: "invalid_follow_up_date" }, 400)
    );
  }

  try {
    const followUp = await scheduleAdminInquiryFollowUp({
      inquiryId: parsedId.data,
      scheduledFor: new Date(scheduledTimestamp).toISOString(),
      note: parsed.data.note,
      actorEmail: auth.user.email,
    });

    const followUps = await listAdminInquiryFollowUps(parsedId.data, 30);
    return auth.apply(jsonResponse({ ok: true, followUp, followUps }, 201));
  } catch {
    console.error("[AdminCRM] Follow-up scheduling failed.");
    return auth.apply(
      jsonResponse({ ok: false, error: "follow_up_schedule_failed" }, 400)
    );
  }
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  if (!sameOrigin(request, true)) {
    return jsonResponse({ ok: false, error: "request_rejected" }, 403);
  }

  const auth = await authenticate(request);
  if (!auth.ok) return auth.response;

  if (!isAdminDataConfigured()) {
    return auth.apply(
      jsonResponse({ ok: false, error: "admin_data_not_configured" }, 503)
    );
  }

  const parsedId = await parseInquiryId(context);
  if (!parsedId.success) {
    return auth.apply(
      jsonResponse({ ok: false, error: "invalid_inquiry_id" }, 400)
    );
  }

  const parsedBody = await readJson(request);
  if (!parsedBody.ok) return auth.apply(parsedBody.response);

  const parsed = completionSchema.safeParse(parsedBody.value);
  if (!parsed.success) {
    return auth.apply(
      jsonResponse({ ok: false, error: "invalid_follow_up" }, 400)
    );
  }

  try {
    const existingFollowUps = await listAdminInquiryFollowUps(parsedId.data, 100);
    if (!existingFollowUps.some((item) => item.id === parsed.data.followUpId)) {
      return auth.apply(
        jsonResponse({ ok: false, error: "follow_up_not_found" }, 404)
      );
    }

    const followUp = await completeAdminInquiryFollowUp({
      followUpId: parsed.data.followUpId,
      actorEmail: auth.user.email,
    });

    const followUps = await listAdminInquiryFollowUps(parsedId.data, 30);
    return auth.apply(jsonResponse({ ok: true, followUp, followUps }));
  } catch {
    console.error("[AdminCRM] Follow-up completion failed.");
    return auth.apply(
      jsonResponse({ ok: false, error: "follow_up_completion_failed" }, 400)
    );
  }
}
