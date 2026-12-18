import { randomBytes } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { unifiedInquirySchema } from "@/lib/validation/inquiry";
import {
  dispatchInquiryEmail,
  isEmailDispatchConfigured,
} from "@/lib/email/send-inquiry";
import {
  consumeInquiryRateLimit,
  hashRequestIp,
  isInquiryStorageConfigured,
  markInquiryEmailDispatched,
  persistInquiry,
} from "@/lib/persistence/supabase";

export const dynamic = "force-dynamic";

const MAX_REQUEST_BYTES = 16 * 1024;
const RATE_LIMIT_MAX_REQUESTS = 6;
const RATE_LIMIT_WINDOW_SECONDS = 10 * 60;
const PRIVACY_NOTICE_VERSION = "2026-12-19";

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

function isSameOriginRequest(request: NextRequest): boolean {
  const origin = request.headers.get("origin");

  // Non-browser clients may omit Origin. Browser requests must be same-origin.
  if (!origin) {
    return true;
  }

  try {
    return new URL(origin).origin === new URL(request.url).origin;
  } catch {
    return false;
  }
}

function generateReferenceCode(): string {
  const year = new Date().getUTCFullYear();
  const suffix = randomBytes(5).toString("hex").toUpperCase();
  return `YM-${year}-${suffix}`;
}

export async function GET() {
  return jsonResponse({
    ok: true,
    storageConfigured: isInquiryStorageConfigured(),
    emailConfigured: isEmailDispatchConfigured(),
  });
}

export async function POST(request: NextRequest) {
  if (!isInquiryStorageConfigured()) {
    return jsonResponse(
      { ok: false, errorCode: "serviceUnavailable" },
      503
    );
  }

  if (!isSameOriginRequest(request)) {
    return jsonResponse({ ok: false, errorCode: "requestRejected" }, 403);
  }

  const contentType = request.headers.get("content-type")?.toLowerCase() ?? "";
  if (!contentType.includes("application/json")) {
    return jsonResponse({ ok: false, errorCode: "invalidRequest" }, 415);
  }

  const declaredLength = Number(request.headers.get("content-length") ?? 0);
  if (declaredLength > MAX_REQUEST_BYTES) {
    return jsonResponse({ ok: false, errorCode: "requestTooLarge" }, 413);
  }

  let rawBody = "";
  try {
    const reader = request.body?.getReader();

    if (reader) {
      const decoder = new TextDecoder();
      let receivedBytes = 0;

      while (true) {
        const { done, value } = await reader.read();
        if (done) {
          break;
        }

        receivedBytes += value.byteLength;
        if (receivedBytes > MAX_REQUEST_BYTES) {
          await reader.cancel();
          return jsonResponse(
            { ok: false, errorCode: "requestTooLarge" },
            413
          );
        }

        rawBody += decoder.decode(value, { stream: true });
      }

      rawBody += decoder.decode();
    }
  } catch {
    return jsonResponse({ ok: false, errorCode: "invalidRequest" }, 400);
  }

  let body: unknown;
  try {
    body = JSON.parse(rawBody);
  } catch {
    return jsonResponse({ ok: false, errorCode: "invalidRequest" }, 400);
  }

  const parsed = unifiedInquirySchema.safeParse(body);

  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    return jsonResponse(
      {
        ok: false,
        errorCode: firstIssue?.message || "serverError",
        fieldErrors: parsed.error.flatten().fieldErrors,
      },
      400
    );
  }

  const payload = parsed.data;

  if (payload.website && payload.website.trim().length > 0) {
    return jsonResponse({ ok: false, errorCode: "spamDetected" }, 400);
  }

  if (
    typeof payload.formStartedAt === "number" &&
    Date.now() - payload.formStartedAt < 800
  ) {
    return jsonResponse({ ok: false, errorCode: "spamDetected" }, 400);
  }

  const ipHash = hashRequestIp(request);
  let rateLimitAllowed: boolean;

  try {
    rateLimitAllowed = await consumeInquiryRateLimit(
      ipHash,
      RATE_LIMIT_MAX_REQUESTS,
      RATE_LIMIT_WINDOW_SECONDS
    );
  } catch {
    console.error("[Inquiry] Rate-limit service unavailable.");
    return jsonResponse(
      { ok: false, errorCode: "serviceUnavailable" },
      503
    );
  }

  if (!rateLimitAllowed) {
    return jsonResponse({ ok: false, errorCode: "rateLimited" }, 429);
  }

  const referenceCode = generateReferenceCode();
  const storedPayload = { ...payload };
  delete storedPayload.website;
  delete storedPayload.formStartedAt;

  try {
    await persistInquiry({
      referenceCode,
      kind: payload.kind,
      locale: payload.locale,
      payload: storedPayload,
      ipHash,
      privacyNoticeVersion: PRIVACY_NOTICE_VERSION,
    });
  } catch {
    // Do not log request data or contact details.
    console.error("[Inquiry] Durable inquiry insert failed.");
    return jsonResponse(
      { ok: false, errorCode: "serviceUnavailable" },
      503
    );
  }

  let emailDispatched = false;

  if (isEmailDispatchConfigured()) {
    const emailResult =
      payload.kind === "contact"
        ? await dispatchInquiryEmail({
            referenceCode,
            subject: `New Contact Inquiry (${payload.inquiryType})`,
            replyTo: payload.email,
            lines: [
              { label: "Name", value: payload.fullName },
              { label: "Email", value: payload.email },
              { label: "Inquiry Type", value: payload.inquiryType },
              { label: "Locale", value: payload.locale },
              { label: "Message", value: payload.message },
            ],
          })
        : await dispatchInquiryEmail({
            referenceCode,
            subject: "New Institutional Partnership Inquiry",
            replyTo: payload.email,
            lines: [
              { label: "Institution", value: payload.institutionName },
              { label: "Contact Person", value: payload.contactPerson },
              { label: "Professional Email", value: payload.email },
              { label: "Institution Type", value: payload.institutionType },
              { label: "Target Audience", value: payload.targetAudience },
              {
                label: "Estimated Participants",
                value: payload.estimatedParticipants,
              },
              {
                label: "Training Interests",
                value: payload.trainingInterests.join(", "),
              },
              { label: "Preferred Delivery", value: payload.preferredDelivery },
              { label: "Preferred Date", value: payload.preferredDate || "Flexible" },
              { label: "Requirements", value: payload.additionalRequirements },
            ],
          });

    emailDispatched = emailResult.dispatched;

    if (emailDispatched) {
      try {
        await markInquiryEmailDispatched(referenceCode);
      } catch {
        // The stored inquiry remains valid even if this bookkeeping update fails.
        console.error("[Inquiry] Email status update failed.", { referenceCode });
      }
    }
  }

  console.info("[Inquiry] Stored.", {
    referenceCode,
    kind: payload.kind,
    emailDispatched,
  });

  return jsonResponse(
    {
      ok: true,
      referenceCode,
      savedToDatabase: true,
      emailConfigured: isEmailDispatchConfigured(),
      emailDispatched,
    },
    201
  );
}
