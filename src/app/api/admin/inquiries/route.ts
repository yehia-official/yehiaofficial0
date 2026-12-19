import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  applyAdminSessionCookies,
  clearAdminSessionCookies,
  resolveAdminSession,
} from "@/lib/auth/admin-auth";
import {
  getAdminInquirySummary,
  isAdminDataConfigured,
  listAdminInquiries,
  updateAdminInquiry,
  type AdminInquiry,
  type InquiryKind,
  type InquiryPriority,
  type InquiryStatus,
} from "@/lib/persistence/admin-crm";

export const dynamic = "force-dynamic";

const updateSchema = z.object({
  id: z.string().uuid(),
  status: z.enum(["new", "in_progress", "responded", "archived"]),
  priority: z.enum(["normal", "high", "urgent"]),
  internalNote: z.string().max(2_000),
});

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

function isSameOrigin(request: NextRequest): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return false;

  try {
    return new URL(origin).origin === new URL(request.url).origin;
  } catch {
    return false;
  }
}

async function authenticatedResponse(
  request: NextRequest
): Promise<
  | { ok: true; user: { id: string; email: string }; apply: (response: NextResponse) => NextResponse }
  | { ok: false; response: NextResponse }
> {
  const result = await resolveAdminSession(request);

  if (!result.ok) {
    const response = jsonResponse(
      {
        ok: false,
        error: result.reason,
      },
      result.reason === "forbidden"
        ? 403
        : result.reason === "unavailable"
          ? 503
          : 401
    );

    if (result.reason !== "unavailable") {
      clearAdminSessionCookies(response);
    }

    return { ok: false, response };
  }

  return {
    ok: true,
    user: result.user,
    apply: (response) =>
      result.refreshedSession
        ? applyAdminSessionCookies(response, result.refreshedSession)
        : response,
  };
}

function csvCell(value: unknown): string {
  let raw = value === null || value === undefined ? "" : String(value);

  // Prevent spreadsheet formula execution when the CSV is opened in Excel.
  if (/^[\s]*[=+\-@]/.test(raw)) {
    raw = `'${raw}`;
  }

  return `"${raw.replace(/"/g, '""').replace(/\r?\n/g, " ")}"`;
}

function inquiryName(item: AdminInquiry): string {
  const payload = item.payload ?? {};
  return String(
    payload.fullName ??
      payload.contactPerson ??
      payload.institutionName ??
      "—"
  );
}

function inquiryOrganization(item: AdminInquiry): string {
  return String(item.payload?.institutionName ?? "");
}

function inquiryMessage(item: AdminInquiry): string {
  return String(
    item.payload?.message ??
      item.payload?.additionalRequirements ??
      ""
  );
}

function toCsv(items: AdminInquiry[]): string {
  const headers = [
    "Reference",
    "Kind",
    "Name",
    "Organization",
    "Email",
    "Inquiry Type",
    "Status",
    "Priority",
    "Created At",
    "Message",
  ];

  const rows = items.map((item) => [
    item.reference_code,
    item.kind,
    inquiryName(item),
    inquiryOrganization(item),
    String(item.payload?.email ?? ""),
    String(item.payload?.inquiryType ?? item.payload?.institutionType ?? ""),
    item.status,
    item.priority,
    item.created_at,
    inquiryMessage(item),
  ]);

  return [
    headers.map(csvCell).join(","),
    ...rows.map((row) => row.map(csvCell).join(",")),
  ].join("\r\n");
}

export async function GET(request: NextRequest) {
  const auth = await authenticatedResponse(request);
  if (!auth.ok) return auth.response;

  if (!isAdminDataConfigured()) {
    return auth.apply(
      jsonResponse({ ok: false, error: "admin_data_not_configured" }, 503)
    );
  }

  const params = request.nextUrl.searchParams;
  const statusParam = params.get("status") ?? "all";
  const kindParam = params.get("kind") ?? "all";
  const search = (params.get("q") ?? "").trim().slice(0, 120);
  const exportCsv = params.get("format") === "csv";

  const validStatuses = [
    "all",
    "new",
    "in_progress",
    "responded",
    "archived",
  ] as const;
  const validKinds = ["all", "contact", "institution"] as const;

  const status = validStatuses.includes(statusParam as (typeof validStatuses)[number])
    ? (statusParam as InquiryStatus | "all")
    : "all";
  const kind = validKinds.includes(kindParam as (typeof validKinds)[number])
    ? (kindParam as InquiryKind | "all")
    : "all";

  const requestedPage = Number(params.get("page") ?? "1");
  const requestedLimit = Number(params.get("limit") ?? "25");
  const page = Number.isSafeInteger(requestedPage)
    ? Math.max(1, Math.min(requestedPage, 1_000_000))
    : 1;
  const limit = Number.isSafeInteger(requestedLimit)
    ? Math.max(1, Math.min(requestedLimit, exportCsv ? 1000 : 100))
    : 25;

  try {
    const [result, summary] = await Promise.all([
      listAdminInquiries({
        status,
        kind,
        search,
        limit: exportCsv ? 1000 : limit,
        offset: exportCsv ? 0 : (page - 1) * limit,
      }),
      getAdminInquirySummary(),
    ]);

    if (exportCsv) {
      const response = new NextResponse(
        `\uFEFF${toCsv(result.items)}\r\n`,
        {
          status: 200,
          headers: {
            "Content-Type": "text/csv; charset=utf-8",
            "Content-Disposition": 'attachment; filename="yehia-inquiries.csv"',
            "Cache-Control": "no-store, max-age=0",
            "X-Exported-Count": String(result.items.length),
            "X-Export-Limit": "1000",
          },
        }
      );
      return auth.apply(response);
    }

    return auth.apply(
      jsonResponse({
        ok: true,
        user: auth.user,
        items: result.items,
        total: result.total,
        page,
        limit,
        summary,
      })
    );
  } catch {
    console.error("[AdminCRM] Inquiry list request failed.");
    return auth.apply(
      jsonResponse({ ok: false, error: "admin_data_unavailable" }, 503)
    );
  }
}

export async function PATCH(request: NextRequest) {
  if (!isSameOrigin(request)) {
    return jsonResponse({ ok: false, error: "request_rejected" }, 403);
  }

  const auth = await authenticatedResponse(request);
  if (!auth.ok) return auth.response;

  if (!isAdminDataConfigured()) {
    return auth.apply(
      jsonResponse({ ok: false, error: "admin_data_not_configured" }, 503)
    );
  }

  const contentType = request.headers.get("content-type")?.toLowerCase() ?? "";
  if (!contentType.includes("application/json")) {
    return auth.apply(
      jsonResponse({ ok: false, error: "invalid_request" }, 415)
    );
  }

  const declaredLength = Number(request.headers.get("content-length") ?? 0);
  if (declaredLength > 8_192) {
    return auth.apply(
      jsonResponse({ ok: false, error: "request_too_large" }, 413)
    );
  }

  let body: unknown;
  try {
    const raw = await request.text();
    if (new TextEncoder().encode(raw).byteLength > 8_192) {
      return auth.apply(
        jsonResponse({ ok: false, error: "request_too_large" }, 413)
      );
    }
    body = JSON.parse(raw);
  } catch {
    return auth.apply(
      jsonResponse({ ok: false, error: "invalid_request" }, 400)
    );
  }

  const parsed = updateSchema.safeParse(body);
  if (!parsed.success) {
    return auth.apply(
      jsonResponse({ ok: false, error: "invalid_update" }, 400)
    );
  }

  try {
    const result = await updateAdminInquiry({
      id: parsed.data.id,
      status: parsed.data.status as InquiryStatus,
      priority: parsed.data.priority as InquiryPriority,
      internalNote: parsed.data.internalNote,
      actorEmail: auth.user.email,
    });

    return auth.apply(jsonResponse({ ok: true, item: result }));
  } catch {
    console.error("[AdminCRM] Inquiry update failed.");
    return auth.apply(
      jsonResponse({ ok: false, error: "update_failed" }, 400)
    );
  }
}
