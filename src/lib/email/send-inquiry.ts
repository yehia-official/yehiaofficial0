import { Resend } from "resend";

export type EmailDispatchOutcome = "sent" | "failed" | "unknown";

export type EmailDispatchResult = {
  configured: boolean;
  dispatched: boolean;
  outcome: EmailDispatchOutcome;
  providerMessageId: string | null;
  failureCode: string | null;
};

export function isEmailDispatchConfigured(): boolean {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const recipient = process.env.CONTACT_EMAIL?.trim();
  const sender = process.env.RESEND_FROM_EMAIL?.trim();
  return Boolean(
    apiKey &&
      apiKey.length > 5 &&
      recipient &&
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(recipient) &&
      sender &&
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(sender)
  );
}

type DispatchInquiryEmailParams = {
  referenceCode: string;
  subject: string;
  replyTo: string;
  lines: Array<{ label: string; value: string }>;
};

function safeFailureCode(error: unknown): string {
  if (error && typeof error === "object") {
    const statusCode = (error as { statusCode?: unknown }).statusCode;
    if (typeof statusCode === "number") return `resend_${statusCode}`;

    const name = (error as { name?: unknown }).name;
    if (typeof name === "string") {
      const normalized = name.toLowerCase().replace(/[^a-z0-9_-]/g, "").slice(0, 48);
      if (normalized) return normalized;
    }
  }

  return "provider_rejected";
}

function isRetryableProviderError(error: unknown): boolean {
  if (!error || typeof error !== "object") return false;
  const statusCode = (error as { statusCode?: unknown }).statusCode;
  return (
    typeof statusCode === "number" &&
    (statusCode === 408 || statusCode === 429 || statusCode >= 500)
  );
}

export async function dispatchInquiryEmail(
  params: DispatchInquiryEmailParams
): Promise<EmailDispatchResult> {
  if (!isEmailDispatchConfigured()) {
    return {
      configured: false,
      dispatched: false,
      outcome: "failed",
      providerMessageId: null,
      failureCode: "email_not_configured",
    };
  }

  const apiKey = process.env.RESEND_API_KEY!.trim();
  const recipient = process.env.CONTACT_EMAIL!.trim();
  const fromAddress = process.env.RESEND_FROM_EMAIL!.trim();

  try {
    const resend = new Resend(apiKey);
    const plainBody = [
      `Reference: ${params.referenceCode}`,
      "",
      ...params.lines.map((line) => `${line.label}: ${line.value}`),
    ].join("\n");

    const { data, error } = await resend.emails.send(
      {
        from: fromAddress,
        to: [recipient],
        replyTo: params.replyTo,
        subject: `[${params.referenceCode}] ${params.subject}`,
        text: plainBody,
      },
      { idempotencyKey: `new-inquiry-alert/${params.referenceCode}` }
    );

    if (error) {
      return {
        configured: true,
        dispatched: false,
        outcome: isRetryableProviderError(error) ? "unknown" : "failed",
        providerMessageId: null,
        failureCode: safeFailureCode(error),
      };
    }

    return {
      configured: true,
      dispatched: true,
      outcome: "sent",
      providerMessageId: data?.id ?? null,
      failureCode: null,
    };
  } catch {
    // A timeout can occur after Resend accepted the message. The same
    // reference-scoped idempotency key makes the fallback retry safe.
    return {
      configured: true,
      dispatched: false,
      outcome: "unknown",
      providerMessageId: null,
      failureCode: "network_result_unknown",
    };
  }
}
