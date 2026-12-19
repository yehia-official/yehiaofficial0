type SupabaseConfig = {
  url: string;
  secretKey: string;
};

export type AutomationNotificationType =
  | "new_inquiry"
  | "follow_up_reminder"
  | "follow_up_overdue";

export type AutomationNotification = {
  notification_id: string;
  notification_type: AutomationNotificationType;
  inquiry_id: string;
  follow_up_id: string | null;
  reference_code: string;
  inquiry_kind: "contact" | "institution";
  inquiry_locale: "ar" | "en";
  inquiry_status: string;
  inquiry_priority: string;
  inquiry_created_at: string;
  inquiry_payload: Record<string, unknown>;
  follow_up_scheduled_for: string | null;
  follow_up_note: string | null;
  attempts: number;
};

export type AutomationNotificationOutcome = "sent" | "failed" | "unknown";

function getConfig(): SupabaseConfig | null {
  const rawUrl = process.env.SUPABASE_URL?.trim();
  const secretKey = process.env.SUPABASE_SECRET_KEY?.trim();

  if (!rawUrl || !secretKey?.startsWith("sb_secret_")) return null;

  try {
    const parsedUrl = new URL(rawUrl);
    const isSecure = parsedUrl.protocol === "https:";
    const isLocalDevelopment =
      parsedUrl.protocol === "http:" &&
      ["localhost", "127.0.0.1"].includes(parsedUrl.hostname);

    if (!isSecure && !isLocalDevelopment) return null;

    return {
      url: parsedUrl.toString().replace(/\/+$/, ""),
      secretKey,
    };
  } catch {
    return null;
  }
}

function headers(config: SupabaseConfig): Record<string, string> {
  return {
    apikey: config.secretKey,
    "Content-Type": "application/json",
    Accept: "application/json",
  };
}

async function callRpc<T>(
  name: string,
  body: Record<string, unknown>
): Promise<T> {
  const config = getConfig();
  if (!config) throw new Error("Automation persistence is not configured.");

  const response = await fetch(`${config.url}/rest/v1/rpc/${name}`, {
    method: "POST",
    headers: headers(config),
    body: JSON.stringify(body),
    cache: "no-store",
    signal: AbortSignal.timeout(8_000),
  });

  if (!response.ok) {
    throw new Error(`Automation database operation failed: ${name}.`);
  }

  return (await response.json()) as T;
}

export function isAutomationPersistenceConfigured(): boolean {
  return getConfig() !== null;
}

export async function enqueueNewInquiryAutomationNotification(
  referenceCode: string
): Promise<void> {
  const result = await callRpc<{ id: string; status: string }>(
    "admin_enqueue_new_inquiry_notification",
    { p_reference_code: referenceCode }
  );

  if (!result?.id) {
    throw new Error("Automation enqueue returned no notification.");
  }
}

export async function markNewInquiryAutomationNotificationSent(input: {
  referenceCode: string;
  providerMessageId: string | null;
}): Promise<void> {
  await callRpc("admin_mark_new_inquiry_notification_sent", {
    p_reference_code: input.referenceCode,
    p_provider_message_id: input.providerMessageId,
  });
}

export async function claimAutomationNotifications(
  limit = 5
): Promise<AutomationNotification[]> {
  return callRpc<AutomationNotification[]>(
    "admin_claim_automation_notifications",
    {
      p_limit: limit,
      p_lock_seconds: 180,
    }
  );
}

export async function finishAutomationNotification(input: {
  notificationId: string;
  outcome: AutomationNotificationOutcome;
  failureCode?: string | null;
  providerMessageId?: string | null;
}): Promise<{ status: string }> {
  return callRpc<{ status: string }>(
    "admin_finish_automation_notification",
    {
      p_notification_id: input.notificationId,
      p_outcome: input.outcome,
      p_failure_code: input.failureCode ?? null,
      p_provider_message_id: input.providerMessageId ?? null,
    }
  );
}
