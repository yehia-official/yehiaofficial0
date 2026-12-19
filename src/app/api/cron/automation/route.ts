import { timingSafeEqual } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import {
  claimAutomationNotifications,
  finishAutomationNotification,
  isAutomationPersistenceConfigured,
} from "@/lib/persistence/automation";
import { isEmailDispatchConfigured } from "@/lib/email/send-inquiry";
import { sendAutomationNotification } from "@/lib/email/send-automation";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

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

function isAuthorized(request: NextRequest): boolean {
  const expected = process.env.AUTOMATION_CRON_SECRET?.trim();
  const authorization = request.headers.get("authorization") ?? "";

  if (!expected || !authorization.startsWith("Bearer ")) return false;

  const supplied = authorization.slice("Bearer ".length);
  const expectedBuffer = Buffer.from(expected);
  const suppliedBuffer = Buffer.from(supplied);

  return (
    expectedBuffer.length === suppliedBuffer.length &&
    timingSafeEqual(expectedBuffer, suppliedBuffer)
  );
}

export async function POST(request: NextRequest) {
  if (!process.env.AUTOMATION_CRON_SECRET?.trim()) {
    return jsonResponse({ ok: false, error: "automation_secret_not_configured" }, 503);
  }

  if (!isAuthorized(request)) {
    return jsonResponse({ ok: false, error: "unauthorized" }, 401);
  }

  if (!isAutomationPersistenceConfigured()) {
    return jsonResponse({ ok: false, error: "automation_storage_not_configured" }, 503);
  }

  if (!isEmailDispatchConfigured()) {
    return jsonResponse({
      ok: true,
      skipped: true,
      reason: "email_not_configured",
      claimed: 0,
      sent: 0,
      retrying: 0,
      failed: 0,
    });
  }

  try {
    const notifications = await claimAutomationNotifications(5);
    let sent = 0;
    let retrying = 0;
    let failed = 0;

    for (const notification of notifications) {
      try {
        const delivery = await sendAutomationNotification(notification);
        const result = await finishAutomationNotification({
          notificationId: notification.notification_id,
          outcome: delivery.outcome,
          failureCode: delivery.failureCode,
          providerMessageId: delivery.providerMessageId,
        });

        if (result.status === "sent") sent += 1;
        else if (result.status === "pending" || result.status === "processing") {
          retrying += 1;
        } else if (result.status === "failed" || result.status === "unknown") {
          failed += 1;
        }
      } catch {
        // Keep the row leased until it expires. The next run will safely
        // reclaim it and reuse its stable Resend idempotency key.
        failed += 1;
        console.error("[Automation] Notification processing failed.", {
          notificationId: notification.notification_id,
        });
      }
    }

    return jsonResponse({
      ok: true,
      claimed: notifications.length,
      sent,
      retrying,
      failed,
    });
  } catch {
    console.error("[Automation] Queue claim failed.");
    return jsonResponse({ ok: false, error: "automation_queue_unavailable" }, 503);
  }
}
