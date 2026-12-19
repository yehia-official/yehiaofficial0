"use client";

import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import {
  CalendarClock,
  Check,
  Clock3,
  LoaderCircle,
  RefreshCw,
} from "lucide-react";

type FollowUpStatus = "scheduled" | "completed" | "superseded" | "cancelled";

type FollowUp = {
  id: string;
  inquiry_id: string;
  scheduled_for: string;
  note: string;
  status: FollowUpStatus;
  created_by: string;
  completed_by: string | null;
  created_at: string;
  completed_at: string | null;
};

type Props = {
  inquiryId: string;
  isArabic: boolean;
  onChanged?: () => void;
};

function toLocalDateTime(value: string | number): string {
  const date = new Date(value);
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60_000);
  return local.toISOString().slice(0, 16);
}


export function InquiryFollowUpPanel({
  inquiryId,
  isArabic,
  onChanged,
}: Props) {
  const [items, setItems] = useState<FollowUp[]>([]);
  const [scheduledFor, setScheduledFor] = useState("");
  const [minimumDate, setMinimumDate] = useState("");
  const [now, setNow] = useState(0);
  const [note, setNote] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [completingId, setCompletingId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [migrationRequired, setMigrationRequired] = useState(false);

  const copy = useMemo(
    () =>
      isArabic
        ? {
            title: "المتابعة القادمة",
            description: "حدد موعدًا للرجوع للعميل حتى لا يسقط الطلب من المتابعة.",
            date: "موعد المتابعة",
            note: "ماذا يجب أن تتابع؟",
            notePlaceholder: "مثال: تأكيد عدد المشاركين أو مراجعة العرض...",
            schedule: "جدولة المتابعة",
            reschedule: "تغيير موعد المتابعة",
            scheduling: "جارٍ الحفظ...",
            complete: "تمت المتابعة",
            completing: "جارٍ التحديث...",
            overdue: "متأخرة",
            scheduled: "مجدولة",
            completed: "مكتملة",
            superseded: "تم استبدالها",
            cancelled: "ملغاة",
            history: "سجل المتابعات",
            empty: "لا توجد متابعات سابقة.",
            loadError: "تعذّر تحميل سجل المتابعة.",
            setupRequired: "طبّق ترحيل قاعدة البيانات الرابع لتفعيل المتابعات.",
            saveError: "تعذّر حفظ موعد المتابعة. تحقق من الموعد وحاول مرة أخرى.",
            completeError: "تعذّر إغلاق المتابعة. حدّث القائمة وحاول مرة أخرى.",
            saved: "تم حفظ موعد المتابعة.",
            completedNotice: "تم تسجيل المتابعة كمكتملة.",
            createdBy: "تمت الجدولة بواسطة",
            completedBy: "أُغلقت بواسطة",
            requestDate: "الموعد",
            minHint: "اختر موعدًا مستقبليًا خلال السنة القادمة.",
          }
        : {
            title: "Next follow-up",
            description: "Set a clear next-touch date so an inquiry does not quietly go cold.",
            date: "Follow-up date and time",
            note: "What needs to happen?",
            notePlaceholder: "e.g. Confirm participant count or review the proposal...",
            schedule: "Schedule follow-up",
            reschedule: "Reschedule follow-up",
            scheduling: "Saving...",
            complete: "Mark completed",
            completing: "Updating...",
            overdue: "Overdue",
            scheduled: "Scheduled",
            completed: "Completed",
            superseded: "Rescheduled",
            cancelled: "Cancelled",
            history: "Follow-up history",
            empty: "No previous follow-ups.",
            loadError: "Could not load follow-up history.",
            setupRequired: "Apply the fourth Supabase migration to enable follow-ups.",
            saveError: "Could not save the follow-up. Check the date and try again.",
            completeError: "Could not complete this follow-up. Refresh and try again.",
            saved: "Follow-up scheduled.",
            completedNotice: "Follow-up marked as completed.",
            createdBy: "Scheduled by",
            completedBy: "Completed by",
            requestDate: "Due",
            minHint: "Choose a future date within the next year.",
          },
    [isArabic]
  );

  const formatDate = (value: string) =>
    new Intl.DateTimeFormat(isArabic ? "ar-EG" : "en-US", {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date(value));

  const endpoint = "/api/admin/inquiries/" + encodeURIComponent(inquiryId) + "/follow-ups";

  const loadFollowUps = useCallback(async () => {
    setError("");
    try {
      const response = await fetch(endpoint, { cache: "no-store" });
      const data = (await response.json()) as {
        ok?: boolean;
        error?: string;
        followUps?: FollowUp[];
      };

      if (!response.ok || !data.ok) {
        if (data.error === "follow_up_history_unavailable") {
          setMigrationRequired(true);
          throw new Error("migration_required");
        }
        throw new Error("load_failed");
      }
      setMigrationRequired(false);
      setItems(data.followUps ?? []);
    } catch (cause) {
      setError(
        cause instanceof Error && cause.message === "migration_required"
          ? copy.setupRequired
          : copy.loadError
      );
    } finally {
      setLoading(false);
    }
  }, [copy.loadError, copy.setupRequired, endpoint]);

  useEffect(() => {
    let active = true;
    const timer = window.setTimeout(() => {
      if (active) {
        setMinimumDate(toLocalDateTime(Date.now()));
        setNow(Date.now());
        void loadFollowUps();
      }
    }, 0);

    const clock = window.setInterval(() => setNow(Date.now()), 60_000);

    return () => {
      active = false;
      window.clearTimeout(timer);
      window.clearInterval(clock);
    };
  }, [loadFollowUps]);

  const activeFollowUp = items.find((item) => item.status === "scheduled") ?? null;
  const history = items.filter((item) => item.status !== "scheduled");

  const schedule = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const date = new Date(scheduledFor);
    if (!Number.isFinite(date.getTime()) || date.getTime() < Date.now() - 60_000) {
      setError(copy.saveError);
      return;
    }

    setSaving(true);
    setError("");
    setNotice("");

    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          scheduledFor: date.toISOString(),
          note: note.trim(),
        }),
      });
      const data = (await response.json()) as {
        ok?: boolean;
        followUps?: FollowUp[];
      };

      if (!response.ok || !data.ok) throw new Error("schedule_failed");
      setItems(data.followUps ?? []);
      setNotice(copy.saved);
      setNote("");
      onChanged?.();
    } catch {
      setError(copy.saveError);
    } finally {
      setSaving(false);
    }
  };

  const complete = async (followUpId: string) => {
    setCompletingId(followUpId);
    setError("");
    setNotice("");

    try {
      const response = await fetch(endpoint, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ followUpId }),
      });
      const data = (await response.json()) as {
        ok?: boolean;
        followUps?: FollowUp[];
      };

      if (!response.ok || !data.ok) throw new Error("complete_failed");
      setItems(data.followUps ?? []);
      setNotice(copy.completedNotice);
      onChanged?.();
    } catch {
      setError(copy.completeError);
    } finally {
      setCompletingId(null);
    }
  };

  const isOverdue = activeFollowUp
    ? now > 0 && Date.parse(activeFollowUp.scheduled_for) < now
    : false;

  const statusLabel = (status: FollowUpStatus) =>
    status === "scheduled"
      ? copy.scheduled
      : status === "completed"
        ? copy.completed
        : status === "superseded"
          ? copy.superseded
          : copy.cancelled;

  return (
    <section className="rounded-2xl border border-[#DCD2EF] bg-gradient-to-br from-[#FCFAFF] to-white p-4">
      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-100 text-violet-700">
          <CalendarClock size={19} />
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="text-sm font-black text-[#30204B]">{copy.title}</h3>
          <p className="mt-1 text-xs leading-5 text-[#8A7BA2]">{copy.description}</p>
        </div>
        {loading && <LoaderCircle size={16} className="animate-spin text-violet-600" />}
      </div>

      {activeFollowUp && (
        <div className="mt-4 rounded-xl border border-violet-100 bg-white p-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span
              className={isOverdue
                ? "inline-flex rounded-full bg-rose-100 px-2.5 py-1 text-[10px] font-black text-rose-700"
                : "inline-flex rounded-full bg-violet-100 px-2.5 py-1 text-[10px] font-black text-violet-700"}
            >
              {isOverdue ? copy.overdue : copy.scheduled}
            </span>
            <span className="text-[10px] font-semibold text-[#9A8CAF]">
              {copy.requestDate}
            </span>
          </div>
          <p className="mt-2 text-sm font-black text-[#30204B]">
            {formatDate(activeFollowUp.scheduled_for)}
          </p>
          {activeFollowUp.note && (
            <p className="mt-2 whitespace-pre-wrap break-words text-xs leading-5 text-[#75668D]">
              {activeFollowUp.note}
            </p>
          )}
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
            <span className="text-[10px] text-[#9A8CAF]">
              {copy.createdBy}: {activeFollowUp.created_by}
            </span>
            <button
              type="button"
              onClick={() => void complete(activeFollowUp.id)}
              disabled={completingId !== null}
              className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-3 py-2 text-[11px] font-black text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {completingId === activeFollowUp.id ? (
                <LoaderCircle size={13} className="animate-spin" />
              ) : (
                <Check size={13} />
              )}
              {completingId === activeFollowUp.id ? copy.completing : copy.complete}
            </button>
          </div>
        </div>
      )}

      <form onSubmit={schedule} className="mt-4 space-y-3">
        <label className="block">
          <span className="mb-1.5 block text-[11px] font-black text-[#75668D]">
            {copy.date}
          </span>
          <input
            type="datetime-local"
            required
            min={minimumDate || undefined}
            value={scheduledFor}
            onChange={(event) => setScheduledFor(event.target.value)}
            className="w-full rounded-xl border border-[#E7DFF4] bg-white px-3 py-3 text-sm font-semibold text-[#55416F] outline-none focus:border-violet-400 focus:ring-4 focus:ring-violet-100"
          />
          <span className="mt-1 block text-[10px] text-[#A392BF]">{copy.minHint}</span>
        </label>

        <label className="block">
          <span className="mb-1.5 block text-[11px] font-black text-[#75668D]">
            {copy.note}
          </span>
          <textarea
            value={note}
            onChange={(event) => setNote(event.target.value)}
            maxLength={1000}
            rows={2}
            placeholder={copy.notePlaceholder}
            className="w-full resize-y rounded-xl border border-[#E7DFF4] bg-white px-3 py-2.5 text-xs leading-5 text-[#55416F] outline-none placeholder:text-[#B2A5C5] focus:border-violet-400 focus:ring-4 focus:ring-violet-100"
          />
        </label>

        <button
          type="submit"
          disabled={saving || loading || migrationRequired}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#5E35B1] px-4 py-3 text-xs font-black text-white transition hover:bg-[#4D2A98] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {saving ? (
            <LoaderCircle size={15} className="animate-spin" />
          ) : (
            <Clock3 size={15} />
          )}
          {saving ? copy.scheduling : activeFollowUp ? copy.reschedule : copy.schedule}
        </button>
      </form>

      {(error || notice) && (
        <p
          role={error ? "alert" : "status"}
          className={error ? "mt-3 text-xs leading-5 text-rose-700" : "mt-3 text-xs leading-5 text-emerald-700"}
        >
          {error || notice}
        </p>
      )}

      <div className="mt-5 border-t border-[#EEE8F6] pt-4">
        <div className="flex items-center justify-between gap-2">
          <h4 className="text-[11px] font-black text-[#55416F]">{copy.history}</h4>
          <button
            type="button"
            onClick={() => void loadFollowUps()}
            disabled={loading}
            aria-label={copy.history}
            className="rounded-lg p-1.5 text-[#9A8CAF] transition hover:bg-violet-50 hover:text-violet-700 disabled:opacity-50"
          >
            <RefreshCw size={13} className={loading ? "animate-spin" : ""} />
          </button>
        </div>

        {history.length === 0 && !loading && (
          <p className="mt-2 text-xs text-[#9A8CAF]">{copy.empty}</p>
        )}

        {history.length > 0 && (
          <ol className="mt-3 space-y-3">
            {history.map((item) => (
              <li key={item.id} className="border-s-2 border-[#E7DFF4] ps-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[11px] font-black text-[#55416F]">
                    {statusLabel(item.status)}
                  </span>
                  <span className="text-[10px] text-[#9A8CAF]">
                    {formatDate(item.scheduled_for)}
                  </span>
                </div>
                {item.note && (
                  <p className="mt-1 whitespace-pre-wrap break-words text-xs leading-5 text-[#75668D]">
                    {item.note}
                  </p>
                )}
                <p className="mt-1 text-[10px] text-[#A392BF]">
                  {item.status === "completed" && item.completed_by
                    ? copy.completedBy + ": " + item.completed_by
                    : copy.createdBy + ": " + item.created_by}
                  {" · "}
                  {formatDate(item.completed_at ?? item.created_at)}
                </p>
              </li>
            ))}
          </ol>
        )}
      </div>
    </section>
  );
}
