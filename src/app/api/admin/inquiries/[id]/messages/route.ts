import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  applyAdminSessionCookies,
  clearAdminSessionCookies,
  resolveAdminSession,
} from "@/lib/auth/admin-auth";
import {
  isAdminDataConfigured,
  listAdminInquiryMessages,
  prepareAdminInquiryMessage,
  setAdminInquiryMessageResult,
} from "@/lib/persistence/admin-crm";
import {
  isAdminReplyConfigured,
  sendAdminReply,
} from "@/lib/email/send-admin-reply";

export const dynamic = "force-dynamic";

const uuidSchema = z.string().uuid();
const messageSchema = z.object({
  requestKey: uuidSchema,
  subject: z
    .string()
    .trim()
    .min(1)
    .max(180)
    .refine((value) => !/[\r\n]/.test(value)),
  body: z.string().trim().min(1).max(12_000),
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
    const messages = await listAdminInquiryMessages(parsedId.data, 30);
    return auth.apply(
      jsonResponse({
        ok: true,
        configured: isAdminReplyConfigured(),
        messages,
      })
    );
  } catch {
    console.error("[AdminCRM] Message history request failed.");
    return auth.apply(
      jsonResponse({ ok: false, error: "message_history_unavailable" }, 503)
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

  if (!isAdminReplyConfigured()) {
    return auth.apply(
      jsonResponse({ ok: false, error: "email_not_configured" }, 503)
    );
  }

  const parsedId = await parseInquiryId(context);
  if (!parsedId.success) {
    return auth.apply(
      jsonResponse({ ok: false, error: "invalid_inquiry_id" }, 400)
    );
  }

  const contentType = request.headers.get("content-type")?.toLowerCase() ?? "";
  if (!contentType.includes("application/json")) {
    return auth.apply(
      jsonResponse({ ok: false, error: "invalid_request" }, 415)
    );
  }

  const declaredLength = Number(request.headers.get("content-length") ?? 0);
  if (declaredLength > 24_576) {
    return auth.apply(
      jsonResponse({ ok: false, error: "request_too_large" }, 413)
    );
  }

  let body: unknown;
  try {
    const raw = await request.text();
    if (new TextEncoder().encode(raw).byteLength > 24_576) {
      return auth.apply(
        jsonResponse({ ok: false, error: "request_too_large" }, 413)
      );
    }
    body = JSON.parse(raw);
  } catch {
    return auth.apply(
      jsonResponse({ ok: false, error: "invalid_request" }, 400)
    );
  }

  const parsed = messageSchema.safeParse(body);
  if (!parsed.success) {
    return auth.apply(
      jsonResponse({ ok: false, error: "invalid_message" }, 400)
    );
  }

  try {
    const message = await prepareAdminInquiryMessage({
      inquiryId: parsedId.data,
      requestKey: parsed.data.requestKey,
      actorEmail: auth.user.email,
      subject: parsed.data.subject,
      body: parsed.data.body,
    });

    if (message.status === "sent") {
      return auth.apply(
        jsonResponse({ ok: true, alreadySent: true, message })
      );
    }

    if (message.status === "failed") {
      return auth.apply(
        jsonResponse(
          { ok: false, error: "previous_send_failed", message },
          409
        )
      );
    }

    // Resend retains idempotency keys for 24 hours. Stop automatic retries
    // after 23 hours so a delayed retry cannot become a duplicate send.
    const createdAt = Date.parse(message.created_at);
    const retryWindowElapsed =
      !Number.isFinite(createdAt) ||
      Date.now() - createdAt >= 23 * 60 * 60 * 1000;

    if (retryWindowElapsed) {
      return auth.apply(
        jsonResponse(
          {
            ok: false,
            error: "idempotency_window_expired",
            message,
          },
          409
        )
      );
    }

    const delivery = await sendAdminReply({
      recipient: message.recipient_email,
      referenceCode: message.reference_code,
      subject: message.subject,
      body: message.body,
      requestKey: message.request_key,
    });

    try {
      const saved = await setAdminInquiryMessageResult({
        messageId: message.id,
        status: delivery.status,
        providerMessageId: delivery.providerMessageId,
        failureCode: delivery.failureCode,
      });

      const responseMessage = {
        ...message,
        status: saved.status ?? delivery.status,
        provider_message_id:
          saved.provider_message_id ?? delivery.providerMessageId,
        failure_code: saved.failure_code ?? delivery.failureCode,
        sent_at: saved.sent_at ?? message.sent_at,
      };

      if (delivery.status === "failed") {
        return auth.apply(
          jsonResponse(
            {
              ok: false,
              error: "email_send_failed",
              message: responseMessage,
            },
            502
          )
        );
      }

      if (delivery.status === "unknown") {
        return auth.apply(
          jsonResponse(
            {
              ok: true,
              retryable: true,
              error: "email_result_unknown",
              message: responseMessage,
            },
            202
          )
        );
      }

      return auth.apply(
        jsonResponse({ ok: true, message: responseMessage })
      );
    } catch {
      // Provider idempotency makes a retry safe if delivery succeeded but
      // updating the database was interrupted.
      console.error("[AdminCRM] Message result could not be persisted.");
      return auth.apply(
        jsonResponse(
          {
            ok: true,
            retryable: true,
            error: "message_history_pending",
            message: { ...message, status: "pending" },
          },
          202
        )
      );
    }
  } catch {
    console.error("[AdminCRM] Outbound message request failed.");
    return auth.apply(
      jsonResponse({ ok: false, error: "message_send_unavailable" }, 503)
    );
  }
}
