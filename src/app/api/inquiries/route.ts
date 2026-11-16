import { createHash, randomBytes } from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { and, eq, gte, sql } from "drizzle-orm";
import { db } from "@/db";
import { inquiries } from "@/db/schema";
import { unifiedInquirySchema } from "@/lib/validation/inquiry";
import {
  dispatchInquiryEmail,
  isEmailDispatchConfigured,
} from "@/lib/email/send-inquiry";

export const dynamic = "force-dynamic";

let tableEnsured = false;

async function ensureInquiriesTable() {
  if (tableEnsured) return;
  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS inquiries (
      id SERIAL PRIMARY KEY,
      reference_code TEXT NOT NULL UNIQUE,
      kind TEXT NOT NULL,
      locale TEXT NOT NULL,
      full_name TEXT NOT NULL,
      email TEXT NOT NULL,
      inquiry_type TEXT NOT NULL,
      message TEXT NOT NULL,
      institution_name TEXT,
      institution_type TEXT,
      target_audience TEXT,
      estimated_participants TEXT,
      training_interests JSONB,
      preferred_delivery TEXT,
      preferred_date TEXT,
      email_dispatched BOOLEAN NOT NULL DEFAULT FALSE,
      ip_hash TEXT,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);
  tableEnsured = true;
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

    // Honeypot check: bots filling hidden `website` field get rejected
    if (payload.website && payload.website.trim().length > 0) {
      return NextResponse.json(
        { ok: false, errorCode: "spamDetected" },
        { status: 400 }
      );
    }

    // Timing check: reject instant automated submissions (< 800ms from mount) when timestamp is supplied
    if (
      typeof payload.formStartedAt === "number" &&
      Date.now() - payload.formStartedAt < 800
    ) {
      return NextResponse.json(
        { ok: false, errorCode: "spamDetected" },
        { status: 400 }
      );
    }

    await ensureInquiriesTable();

    const ipHash = hashClientIp(request);
    const tenMinutesAgo = new Date(Date.now() - 10 * 60 * 1000);

    const recentSubmissions = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(inquiries)
      .where(
        and(
          eq(inquiries.ipHash, ipHash),
          gte(inquiries.createdAt, tenMinutesAgo)
        )
      );

    const recentCount = recentSubmissions[0]?.count ?? 0;
    if (recentCount >= 6) {
      return NextResponse.json(
        { ok: false, errorCode: "rateLimited" },
        { status: 429 }
      );
    }

    const referenceCode = generateReferenceCode();

    if (payload.kind === "contact") {
      const [inserted] = await db
        .insert(inquiries)
        .values({
          referenceCode,
          kind: "contact",
          locale: payload.locale,
          fullName: payload.fullName,
          email: payload.email,
          inquiryType: payload.inquiryType,
          message: payload.message,
          ipHash,
        })
        .returning({ id: inquiries.id });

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

      if (emailResult.dispatched && inserted?.id) {
        await db
          .update(inquiries)
          .set({ emailDispatched: true })
          .where(eq(inquiries.id, inserted.id));
      }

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
    const [inserted] = await db
      .insert(inquiries)
      .values({
        referenceCode,
        kind: "institution",
        locale: payload.locale,
        fullName: payload.contactPerson,
        email: payload.email,
        inquiryType: "institutional_partnership",
        message: payload.additionalRequirements,
        institutionName: payload.institutionName,
        institutionType: payload.institutionType,
        targetAudience: payload.targetAudience,
        estimatedParticipants: payload.estimatedParticipants,
        trainingInterests: payload.trainingInterests,
        preferredDelivery: payload.preferredDelivery,
        preferredDate: payload.preferredDate || null,
        ipHash,
      })
      .returning({ id: inquiries.id });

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

    if (emailResult.dispatched && inserted?.id) {
      await db
        .update(inquiries)
        .set({ emailDispatched: true })
        .where(eq(inquiries.id, inserted.id));
    }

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
  } catch {
    return NextResponse.json(
      { ok: false, errorCode: "serverError" },
      { status: 500 }
    );
  }
}
