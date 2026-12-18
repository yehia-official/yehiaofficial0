import { Resend } from "resend";

export function isEmailDispatchConfigured(): boolean {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const recipient = process.env.CONTACT_EMAIL?.trim();
  const sender = process.env.RESEND_FROM_EMAIL?.trim();
  return Boolean(
    apiKey &&
      apiKey.length > 5 &&
      recipient &&
      recipient.includes("@") &&
      sender &&
      sender.includes("@")
  );
}

type DispatchInquiryEmailParams = {
  referenceCode: string;
  subject: string;
  replyTo: string;
  lines: Array<{ label: string; value: string }>;
};

export async function dispatchInquiryEmail(
  params: DispatchInquiryEmailParams
): Promise<{ configured: boolean; dispatched: boolean }> {
  if (!isEmailDispatchConfigured()) {
    return { configured: false, dispatched: false };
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

    const { error } = await resend.emails.send({
      from: fromAddress,
      to: [recipient],
      replyTo: params.replyTo,
      subject: `[${params.referenceCode}] ${params.subject}`,
      text: plainBody,
    });

    if (error) {
      return { configured: true, dispatched: false };
    }

    return { configured: true, dispatched: true };
  } catch {
    return { configured: true, dispatched: false };
  }
}
