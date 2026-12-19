type SupabaseAdminConfig = {
  url: string;
  secretKey: string;
};

export type InquiryKind = "contact" | "institution";
export type InquiryStatus = "new" | "in_progress" | "responded" | "archived";
export type InquiryPriority = "normal" | "high" | "urgent";

export type AdminInquiry = {
  id: string;
  reference_code: string;
  kind: InquiryKind;
  locale: "ar" | "en";
  payload: Record<string, unknown>;
  status: InquiryStatus;
  priority: InquiryPriority;
  internal_note: string | null;
  email_dispatched: boolean;
  created_at: string;
  updated_at: string;
  total_count: number;
};

export type AdminInquirySummary = {
  total: number;
  new: number;
  in_progress: number;
  responded: number;
  archived: number;
  urgent: number;
  contact: number;
  institution: number;
  overdue_follow_ups: number;
  due_next_24_hours: number;
  scheduled_follow_ups: number;
};

export type AdminInquiryEvent = {
  id: string;
  actor_email: string;
  action: "updated";
  changes: Record<string, unknown>;
  created_at: string;
};

type ListInquiriesInput = {
  status: InquiryStatus | "all";
  kind: InquiryKind | "all";
  search: string;
  limit: number;
  offset: number;
};

function getConfig(): SupabaseAdminConfig | null {
  const rawUrl = process.env.SUPABASE_URL?.trim();
  const secretKey = process.env.SUPABASE_SECRET_KEY?.trim();

  if (!rawUrl || !secretKey?.startsWith("sb_secret_")) {
    return null;
  }

  try {
    const parsedUrl = new URL(rawUrl);
    if (
      parsedUrl.protocol !== "https:" &&
      !(parsedUrl.protocol === "http:" &&
        ["localhost", "127.0.0.1"].includes(parsedUrl.hostname))
    ) {
      return null;
    }

    return {
      url: parsedUrl.toString().replace(/\/+$/, ""),
      secretKey,
    };
  } catch {
    return null;
  }
}

function headers(config: SupabaseAdminConfig): Record<string, string> {
  return {
    apikey: config.secretKey,
    "Content-Type": "application/json",
    Accept: "application/json",
  };
}

async function callRpc<T>(name: string, body: Record<string, unknown>): Promise<T> {
  const config = getConfig();
  if (!config) {
    throw new Error("Admin data service is not configured.");
  }

  const response = await fetch(
    `${config.url}/rest/v1/rpc/${name}`,
    {
      method: "POST",
      headers: headers(config),
      body: JSON.stringify(body),
      cache: "no-store",
      signal: AbortSignal.timeout(8_000),
    }
  );

  if (!response.ok) {
    throw new Error(`Admin data operation failed: ${name}.`);
  }

  return (await response.json()) as T;
}

export function isAdminDataConfigured(): boolean {
  return getConfig() !== null;
}

export async function consumeAdminLoginRateLimit(
  ipHash: string,
  maxRequests = 6,
  windowSeconds = 900
): Promise<boolean> {
  return callRpc<boolean>("consume_admin_login_rate_limit", {
    p_ip_hash: ipHash,
    p_max_requests: maxRequests,
    p_window_seconds: windowSeconds,
  });
}

export async function listAdminInquiries(
  input: ListInquiriesInput
): Promise<{ items: AdminInquiry[]; total: number }> {
  const rows = await callRpc<AdminInquiry[]>("admin_list_inquiries", {
    p_status: input.status,
    p_kind: input.kind,
    p_search: input.search || null,
    p_limit: input.limit,
    p_offset: input.offset,
  });

  return {
    items: rows,
    total: rows[0]?.total_count ?? 0,
  };
}

export async function getAdminInquirySummary(): Promise<AdminInquirySummary> {
  return callRpc<AdminInquirySummary>("admin_get_inquiry_summary", {});
}

export async function updateAdminInquiry(input: {
  id: string;
  status: InquiryStatus;
  priority: InquiryPriority;
  internalNote: string;
  actorEmail: string;
}): Promise<Record<string, unknown>> {
  return callRpc<Record<string, unknown>>("admin_update_inquiry", {
    p_id: input.id,
    p_status: input.status,
    p_priority: input.priority,
    p_internal_note: input.internalNote,
    p_actor_email: input.actorEmail,
  });
}

export async function listAdminInquiryEvents(
  inquiryId: string,
  limit = 25
): Promise<AdminInquiryEvent[]> {
  return callRpc<AdminInquiryEvent[]>("admin_list_inquiry_events", {
    p_inquiry_id: inquiryId,
    p_limit: limit,
  });
}


export type AdminInquiryMessageStatus = "pending" | "sent" | "failed" | "unknown";

export type AdminInquiryMessage = {
  id: string;
  request_key: string;
  inquiry_id: string;
  actor_email: string;
  recipient_email: string;
  subject: string;
  body: string;
  status: AdminInquiryMessageStatus;
  provider_message_id: string | null;
  failure_code: string | null;
  created_at: string;
  sent_at: string | null;
};

export type PreparedAdminInquiryMessage = AdminInquiryMessage & {
  request_key: string;
  reference_code: string;
  locale: "ar" | "en";
};

export async function prepareAdminInquiryMessage(input: {
  inquiryId: string;
  requestKey: string;
  actorEmail: string;
  subject: string;
  body: string;
}): Promise<PreparedAdminInquiryMessage> {
  return callRpc<PreparedAdminInquiryMessage>("admin_prepare_inquiry_message", {
    p_inquiry_id: input.inquiryId,
    p_request_key: input.requestKey,
    p_actor_email: input.actorEmail,
    p_subject: input.subject,
    p_body: input.body,
  });
}

export async function setAdminInquiryMessageResult(input: {
  messageId: string;
  status: Exclude<AdminInquiryMessageStatus, "pending">;
  providerMessageId?: string | null;
  failureCode?: string | null;
}): Promise<Record<string, unknown>> {
  return callRpc<Record<string, unknown>>("admin_set_inquiry_message_result", {
    p_message_id: input.messageId,
    p_status: input.status,
    p_provider_message_id: input.providerMessageId ?? null,
    p_failure_code: input.failureCode ?? null,
  });
}

export async function listAdminInquiryMessages(
  inquiryId: string,
  limit = 30
): Promise<AdminInquiryMessage[]> {
  return callRpc<AdminInquiryMessage[]>("admin_list_inquiry_messages", {
    p_inquiry_id: inquiryId,
    p_limit: limit,
  });
}


export type AdminInquiryFollowUpStatus =
  | "scheduled"
  | "completed"
  | "superseded"
  | "cancelled";

export type AdminInquiryFollowUp = {
  id: string;
  inquiry_id: string;
  scheduled_for: string;
  note: string;
  status: AdminInquiryFollowUpStatus;
  created_by: string;
  completed_by: string | null;
  created_at: string;
  completed_at: string | null;
};

export async function scheduleAdminInquiryFollowUp(input: {
  inquiryId: string;
  scheduledFor: string;
  note: string;
  actorEmail: string;
}): Promise<AdminInquiryFollowUp> {
  const rows = await callRpc<AdminInquiryFollowUp[]>(
    "admin_schedule_inquiry_follow_up",
    {
      p_inquiry_id: input.inquiryId,
      p_scheduled_for: input.scheduledFor,
      p_note: input.note,
      p_actor_email: input.actorEmail,
    }
  );

  const item = rows[0];
  if (!item) {
    throw new Error("Follow-up schedule operation returned no record.");
  }
  return item;
}

export async function completeAdminInquiryFollowUp(input: {
  followUpId: string;
  actorEmail: string;
}): Promise<AdminInquiryFollowUp> {
  const rows = await callRpc<AdminInquiryFollowUp[]>(
    "admin_complete_inquiry_follow_up",
    {
      p_follow_up_id: input.followUpId,
      p_actor_email: input.actorEmail,
    }
  );

  const item = rows[0];
  if (!item) {
    throw new Error("Follow-up completion operation returned no record.");
  }
  return item;
}

export async function listAdminInquiryFollowUps(
  inquiryId: string,
  limit = 20
): Promise<AdminInquiryFollowUp[]> {
  return callRpc<AdminInquiryFollowUp[]>(
    "admin_list_inquiry_follow_ups",
    {
      p_inquiry_id: inquiryId,
      p_limit: limit,
    }
  );
}
