import { Resend } from "resend";

export type AdminReplyResult =
  | { status: "sent"; providerMessageId: string | null; failureCode: null }
  | { status: "failed"; providerMessageId: null; failureCode: string }
  | { status: "unknown"; providerMessageId: null; failureCode: string };

export function isAdminReplyConfigured(): boolean {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const sender = process.env.RESEND_FROM_EMAIL?.trim();
  return Boolean(
    apiKey &&
      apiKey.length > 5 &&
      sender &&
      /^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(sender)
  );
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function safeFailureCode(value: string | undefined): string {
  if (!value) return "provider_rejected";
  const normalized = value.toLowerCase().replace(/[^a-z0-9_-]/g, "").slice(0, 64);
  return normalized || "provider_rejected";
}

export async function sendAdminReply(input: {
  recipient: string;
  referenceCode: string;
  subject: string;
  body: string;
  requestKey: string;
}): Promise<AdminReplyResult> {
  if (!isAdminReplyConfigured()) {
    return {
      status: "failed",
      providerMessageId: null,
      failureCode: "email_not_configured",
    };
  }

  const apiKey = process.env.RESEND_API_KEY!.trim();
  const fromAddress = process.env.RESEND_FROM_EMAIL!.trim();
  const configuredReplyTo = process.env.CONTACT_EMAIL?.trim();
  const replyTo =
    configuredReplyTo &&
    /^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(configuredReplyTo)
      ? configuredReplyTo
      : undefined;

  const safeBody = escapeHtml(input.body).replace(/\\r?\\n/g, "<br />");
  const safeReference = escapeHtml(input.referenceCode);

  try {
    const resend = new Resend(apiKey);
    const { data, error } = await resend.emails.send(
      {
        from: fromAddress,
        to: [input.recipient],
        ...(replyTo ? { replyTo } : {}),
        subject: "[" + input.referenceCode + "] " + input.subject,
        text:
          "Reference: " + input.referenceCode + "\\n\\n" + input.body,
        html:
          '<div style="font-family:Arial,sans-serif;max-width:640px;margin:0 auto;color:#25163f;line-height:1.8">' +
          '<p style="font-size:12px;color:#796b8e">Reference: ' +
          safeReference +
          "</p><div>" +
          safeBody +
          "</div></div>",
      },
      { idempotencyKey: "inquiry-reply/" + input.requestKey }
    );

    if (error) {
      return {
        status: "failed",
        providerMessageId: null,
        failureCode: safeFailureCode(error.name),
      };
    }

    return {
      status: "sent",
      providerMessageId: data?.id ?? null,
      failureCode: null,
    };
  } catch {
    // A network interruption can happen after the provider accepted the email.
    // Keep the message retryable with the same provider idempotency key.
    return {
      status: "unknown",
      providerMessageId: null,
      failureCode: "network_result_unknown",
    };
  }
}
