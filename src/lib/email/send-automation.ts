import { Resend } from "resend";
import {
  buildInquiryNotificationContent,
} from "@/lib/email/inquiry-notification";
import {
  dispatchInquiryEmail,
  isEmailDispatchConfigured,
  type EmailDispatchOutcome,
} from "@/lib/email/send-inquiry";
import type { AutomationNotification } from "@/lib/persistence/automation";

export type AutomationDeliveryResult = {
  outcome: EmailDispatchOutcome;
  providerMessageId: string | null;
  failureCode: string | null;
};

function safeFailureCode(error: unknown): string {
  if (error && typeof error === "object") {
    const statusCode = (error as { statusCode?: unknown }).statusCode;
    if (typeof statusCode === "number") return `resend_${statusCode}`;

    const name = (error as { name?: unknown }).name;
    if (typeof name === "string") {
      const safe = name.toLowerCase().replace(/[^a-z0-9_-]/g, "").slice(0, 48);
      if (safe) return safe;
    }
  }
  return "provider_rejected";
}

function isRetryable(error: unknown): boolean {
  if (!error || typeof error !== "object") return false;
  const statusCode = (error as { statusCode?: unknown }).statusCode;
  return (
    typeof statusCode === "number" &&
    (statusCode === 408 || statusCode === 429 || statusCode >= 500)
  );
}

function displayValue(value: unknown): string {
  if (typeof value === "string") return value.trim();
  if (typeof value === "number" || typeof value === "boolean") return String(value);
  return "";
}

function formatDate(value: string | null, locale: "ar" | "en"): string {
  if (!value) return "—";
  const parsed = new Date(value);
  if (!Number.isFinite(parsed.getTime())) return "—";

  return new Intl.DateTimeFormat(locale === "ar" ? "ar-EG" : "en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Africa/Cairo",
  }).format(parsed);
}

function dashboardUrl(): string {
  const candidate = process.env.NEXT_PUBLIC_SITE_URL?.trim() ||
    "https://yehiaofficial0.vercel.app";

  try {
    const url = new URL(candidate);
    if (url.protocol !== "https:" && url.hostname !== "localhost") {
      return "https://yehiaofficial0.vercel.app/admin";
    }
    url.pathname = "/admin";
    url.search = "";
    url.hash = "";
    return url.toString();
  } catch {
    return "https://yehiaofficial0.vercel.app/admin";
  }
}

async function sendFollowUpNotification(
  notification: AutomationNotification
): Promise<AutomationDeliveryResult> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const recipient = process.env.CONTACT_EMAIL?.trim();
  const sender = process.env.RESEND_FROM_EMAIL?.trim();

  if (!apiKey || !recipient || !sender) {
    return {
      outcome: "failed",
      providerMessageId: null,
      failureCode: "email_not_configured",
    };
  }

  const locale = notification.inquiry_locale;
  const isReminder = notification.notification_type === "follow_up_reminder";
  const payload = notification.inquiry_payload ?? {};
  const contactName =
    displayValue(payload.fullName) ||
    displayValue(payload.contactPerson) ||
    displayValue(payload.institutionName) ||
    "—";
  const contactEmail = displayValue(payload.email);
  const followUpDate = formatDate(notification.follow_up_scheduled_for, locale);
  const note = displayValue(notification.follow_up_note);
  const link = dashboardUrl();

  const subject =
    locale === "ar"
      ? isReminder
        ? `تذكير بمتابعة قريبة — ${notification.reference_code}`
        : `متابعة متأخرة — ${notification.reference_code}`
      : isReminder
        ? `Follow-up reminder — ${notification.reference_code}`
        : `Overdue follow-up — ${notification.reference_code}`;

  const lines =
    locale === "ar"
      ? [
          isReminder
            ? "موعد المتابعة المحدد بعد حوالي 30 دقيقة."
            : "مرّ 30 دقيقة على موعد المتابعة المحدد.",
          `الرقم المرجعي: ${notification.reference_code}`,
          `الاسم: ${contactName}`,
          `البريد الإلكتروني: ${contactEmail || "—"}`,
          `موعد المتابعة: ${followUpDate} (توقيت القاهرة)`,
          note ? `ملاحظة المتابعة: ${note}` : "",
          `لوحة إدارة الاستفسارات: ${link}`,
        ]
      : [
          isReminder
            ? "The scheduled follow-up is due in about 30 minutes."
            : "The scheduled follow-up is now 30 minutes overdue.",
          `Reference: ${notification.reference_code}`,
          `Contact: ${contactName}`,
          `Email: ${contactEmail || "—"}`,
          `Scheduled for: ${followUpDate} (Cairo time)`,
          note ? `Follow-up note: ${note}` : "",
          `Open the inquiry CRM: ${link}`,
        ];

  const text = lines.filter(Boolean).join("\n");

  try {
    const resend = new Resend(apiKey);
    const { data, error } = await resend.emails.send(
      {
        from: sender,
        to: [recipient],
        subject: `[${notification.reference_code}] ${subject}`,
        text,
      },
      { idempotencyKey: `crm-automation/${notification.notification_id}` }
    );

    if (error) {
      return {
        outcome: isRetryable(error) ? "unknown" : "failed",
        providerMessageId: null,
        failureCode: safeFailureCode(error),
      };
    }

    return {
      outcome: "sent",
      providerMessageId: data?.id ?? null,
      failureCode: null,
    };
  } catch {
    return {
      outcome: "unknown",
      providerMessageId: null,
      failureCode: "network_result_unknown",
    };
  }
}

export async function sendAutomationNotification(
  notification: AutomationNotification
): Promise<AutomationDeliveryResult> {
  if (!isEmailDispatchConfigured()) {
    return {
      outcome: "failed",
      providerMessageId: null,
      failureCode: "email_not_configured",
    };
  }

  if (notification.notification_type === "new_inquiry") {
    const content = buildInquiryNotificationContent(
      notification.inquiry_kind,
      notification.inquiry_payload ?? {},
      notification.inquiry_locale
    );
    const result = await dispatchInquiryEmail({
      referenceCode: notification.reference_code,
      ...content,
    });

    return {
      outcome: result.outcome as EmailDispatchOutcome,
      providerMessageId: result.providerMessageId,
      failureCode: result.failureCode,
    };
  }

  return sendFollowUpNotification(notification);
}
