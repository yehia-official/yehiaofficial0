export type InquiryNotificationKind = "contact" | "institution";

export type InquiryNotificationContent = {
  subject: string;
  replyTo: string;
  lines: Array<{ label: string; value: string }>;
};

function displayValue(value: unknown): string {
  if (typeof value === "string") return value;
  if (typeof value === "number" || typeof value === "boolean") return String(value);
  if (Array.isArray(value)) {
    return value.map((item) => displayValue(item)).filter(Boolean).join(", ");
  }
  return "";
}

/**
 * Shared message builder for the immediate compatibility fallback and the
 * asynchronous outbox worker. Keeping one builder preserves idempotent payloads.
 */
export function buildInquiryNotificationContent(
  kind: InquiryNotificationKind,
  payload: Record<string, unknown>,
  locale: "ar" | "en"
): InquiryNotificationContent {
  if (kind === "contact") {
    const inquiryType = displayValue(payload.inquiryType);
    return {
      subject: `New Contact Inquiry (${inquiryType})`,
      replyTo: displayValue(payload.email),
      lines: [
        { label: "Name", value: displayValue(payload.fullName) },
        { label: "Email", value: displayValue(payload.email) },
        { label: "Inquiry Type", value: inquiryType },
        { label: "Locale", value: locale },
        { label: "Message", value: displayValue(payload.message) },
      ],
    };
  }

  const interests = Array.isArray(payload.trainingInterests)
    ? payload.trainingInterests.map((item) => displayValue(item)).join(", ")
    : displayValue(payload.trainingInterests);

  return {
    subject: "New Institutional Partnership Inquiry",
    replyTo: displayValue(payload.email),
    lines: [
      { label: "Institution", value: displayValue(payload.institutionName) },
      { label: "Contact Person", value: displayValue(payload.contactPerson) },
      { label: "Professional Email", value: displayValue(payload.email) },
      { label: "Institution Type", value: displayValue(payload.institutionType) },
      { label: "Target Audience", value: displayValue(payload.targetAudience) },
      {
        label: "Estimated Participants",
        value: displayValue(payload.estimatedParticipants),
      },
      { label: "Training Interests", value: interests },
      { label: "Preferred Delivery", value: displayValue(payload.preferredDelivery) },
      {
        label: "Preferred Date",
        value: displayValue(payload.preferredDate) || "Flexible",
      },
      { label: "Requirements", value: displayValue(payload.additionalRequirements) },
      { label: "Locale", value: locale },
    ],
  };
}
