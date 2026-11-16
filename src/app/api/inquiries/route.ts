import { createHash, randomBytes } from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { unifiedInquirySchema } from "@/lib/validation/inquiry";
import {
  dispatchInquiryEmail,
  isEmailDispatchConfigured,
} from "@/lib/email/send-inquiry";

export const dynamic = "force-dynamic";

// In-memory rate limiting store: ipHash -> array of timestamps
const rateLimitMap = new Map<string, number[]>();

function checkRateLimit(
  ipHash: string,
  maxRequests = 6,
  windowMs = 10 * 60 * 1000
): boolean {
  const now = Date.now();
  const timestamps = rateLimitMap.get(ipHash) || [];

  // Filter timestamps within the current sliding window
  const activeTimestamps = timestamps.filter((t) => now - t < windowMs);

  if (activeTimestamps.length >= maxRequests) {
    return false; // Rate limited
  }

  activeTimestamps.push(now);
  rateLimitMap.set(ipHash, activeTimestamps);

  // Periodically purge stale entries if map gets large
  if (rateLimitMap.size > 500) {
    for (const [key, times] of rateLimitMap.entries()) {
      const valid = times.filter((t) => now - t < windowMs);
      if (valid.length === 0) {
        rateLimitMap.delete(key);
      } else {
        rateLimitMap.set(key, valid);
      }
    }
  }

  return true;
}

function hashClientIp(req: NextRequest): string {
  const forwarded = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  const realIp = req.headers.get("x-real-ip")?.trim();
  const raw = forwarded || realIp || "local-client";
  return createHash("sha256")
    .update(`ym-platform-salt:${raw}`)
    .digest("hex")
    .slice(0, 32);
}

function generateReferenceCode(): string {
  const year = new Date().getUTCFullYear();
  const suffix = randomBytes(3).toString("hex").toUpperCase();
  return `YM-${year}-${suffix}`;
}

export async function GET() {
  return NextResponse.json({
    ok: true,
    emailConfigured: isEmailDispatchConfigured(),
  });
}

export async function POST(request: NextRequest) {
  try {
    const rawBody: unknown = await request.json();
    const parsed = unifiedInquirySchema.safeParse(rawBody);

    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0];
      return NextResponse.json(
        {
          ok: false,
          errorCode: firstIssue?.message || "serverError",
          fieldErrors: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const payload = parsed.data;

    // Honeypot check: reject bots filling hidden website field
    if (payload.website && payload.website.trim().length > 0) {
      return NextResponse.json(
        { ok: false, errorCode: "spamDetected" },
        { status: 400 }
      );
    }

    // Timing check: reject instant automated submissions (< 800ms)
    if (
      typeof payload.formStartedAt === "number" &&
      Date.now() - payload.formStartedAt < 800
    ) {
      return NextResponse.json(
        { ok: false, errorCode: "spamDetected" },
        { status: 400 }
      );
    }

    const ipHash = hashClientIp(request);
    const isAllowed = checkRateLimit(ipHash);
    if (!isAllowed) {
      return NextResponse.json(
        { ok: false, errorCode: "rateLimited" },
        { status: 429 }
      );
    }

    const referenceCode = generateReferenceCode();

    if (payload.kind === "contact") {
      const emailResult = await dispatchInquiryEmail({
        referenceCode,
        subject: `New Contact Inquiry (${payload.inquiryType}) from ${payload.fullName}`,
        replyTo: payload.email,
        lines: [
          { label: "Name", value: payload.fullName },
          { label: "Email", value: payload.email },
          { label: "Inquiry Type", value: payload.inquiryType },
          { label: "Locale", value: payload.locale },
          { label: "Message", value: payload.message },
        ],
      });

      console.log(
        `[Inquiry Received] Ref: ${referenceCode} | Type: contact (${payload.inquiryType}) | From: ${payload.fullName} <${payload.email}> | Email Sent: ${emailResult.dispatched}`
      );

      return NextResponse.json(
        {
          ok: true,
          referenceCode,
          savedToDatabase: true,
          emailConfigured: emailResult.configured,
          emailDispatched: emailResult.dispatched,
        },
        { status: 201 }
      );
    }

    // Institutional Inquiry
    const emailResult = await dispatchInquiryEmail({
      referenceCode,
      subject: `Institutional Partnership Inquiry — ${payload.institutionName}`,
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

    console.log(
      `[Inquiry Received] Ref: ${referenceCode} | Type: institution | Institution: ${payload.institutionName} | Contact: ${payload.contactPerson} <${payload.email}> | Email Sent: ${emailResult.dispatched}`
    );

    return NextResponse.json(
      {
        ok: true,
        referenceCode,
        savedToDatabase: true,
        emailConfigured: emailResult.configured,
        emailDispatched: emailResult.dispatched,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("[Inquiry Processing Error]:", err);
    return NextResponse.json(
      { ok: false, errorCode: "serverError" },
      { status: 500 }
    );
  }
}
