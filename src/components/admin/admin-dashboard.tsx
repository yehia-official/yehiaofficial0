"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useRouter } from "next/navigation";
import { InquiryReplyPanel } from "./inquiry-reply-panel";
import { InquiryFollowUpPanel } from "./inquiry-follow-up-panel";
import {
  Activity,
  AlertCircle,
  ArrowDownToLine,
  Building2,
  Check,
  CheckCircle2,
  CalendarClock,
  Clock3,
  CalendarDays,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  FileText,
  Inbox,
  Loader2,
  LogOut,
  Mail,
  MessageSquare,
  RefreshCw,
  Search,
  ShieldCheck,
  Sparkles,
  UserRound,
  X,
} from "lucide-react";

type InquiryStatus = "new" | "in_progress" | "responded" | "archived";
type InquiryPriority = "normal" | "high" | "urgent";
type InquiryKind = "contact" | "institution";

type Inquiry = {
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

type Summary = {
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

type ActivityEvent = {
  id: string;
  actor_email: string;
  action: "updated";
  changes: Record<string, unknown>;
  created_at: string;
};

type AdminUser = { id: string; email: string };

const emptySummary: Summary = {
  total: 0,
  new: 0,
  in_progress: 0,
  responded: 0,
  archived: 0,
  urgent: 0,
  contact: 0,
  institution: 0,
  overdue_follow_ups: 0,
  due_next_24_hours: 0,
  scheduled_follow_ups: 0,
};

function textValue(value: unknown, fallback = "—"): string {
  if (value === null || value === undefined || value === "") return fallback;
  if (Array.isArray(value)) return value.map((item) => String(item)).join(", ");
  if (typeof value === "object") return JSON.stringify(value);
  return String(value);
}

function getName(item: Inquiry): string {
  return textValue(
    item.payload.fullName ??
      item.payload.contactPerson ??
      item.payload.institutionName,
    "Unknown contact"
  );
}

function getEmail(item: Inquiry): string {
  return textValue(item.payload.email, "");
}

function getOrganization(item: Inquiry): string {
  return textValue(item.payload.institutionName, "");
}

function getMessage(item: Inquiry): string {
  return textValue(
    item.payload.message ?? item.payload.additionalRequirements,
    "No message provided"
  );
}

export function AdminDashboard() {
  const router = useRouter();
  const [language, setLanguage] = useState<"ar" | "en">("ar");
  const isArabic = language === "ar";

  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = isArabic ? "rtl" : "ltr";
  }, [language, isArabic]);
  const [user, setUser] = useState<AdminUser | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [items, setItems] = useState<Inquiry[]>([]);
  const [summary, setSummary] = useState<Summary>(emptySummary);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState<InquiryStatus | "all">("all");
  const [kind, setKind] = useState<InquiryKind | "all">("all");
  const [searchDraft, setSearchDraft] = useState("");
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [editStatus, setEditStatus] = useState<InquiryStatus>("new");
  const [editPriority, setEditPriority] = useState<InquiryPriority>("normal");
  const [internalNote, setInternalNote] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [activity, setActivity] = useState<ActivityEvent[]>([]);
  const [activityLoading, setActivityLoading] = useState(false);
  const [activityError, setActivityError] = useState("");
  const activityRequestRef = useRef(0);

  const copy = useMemo(
    () =>
      isArabic
        ? {
            workspace: "مساحة إدارة الطلبات",
            title: "صندوق الوارد",
            subtitle: "تابع استفسارات العملاء وطلبات الشراكة من مكان واحد.",
            total: "كل الطلبات",
            new: "جديد",
            inProgress: "قيد المتابعة",
            responded: "تم الرد",
            urgent: "عاجل",
            institutions: "طلبات المؤسسات",
            overdueFollowUps: "متابعات متأخرة",
            dueNext24Hours: "مستحقة خلال 24 ساعة",
            scheduledFollowUps: "متابعات مجدولة",
            search: "ابحث بالاسم أو البريد أو الرقم المرجعي...",
            allStatuses: "كل الحالات",
            allTypes: "كل الأنواع",
            contact: "تواصل",
            institution: "مؤسسة",
            reference: "الرقم المرجعي",
            name: "الاسم",
            organization: "المؤسسة",
            email: "البريد الإلكتروني",
            type: "نوع الطلب",
            status: "الحالة",
            priority: "الأولوية",
            date: "تاريخ الاستلام",
            message: "تفاصيل الطلب",
            internalNote: "ملاحظة داخلية",
            noteHint: "هذه الملاحظة تظهر لفريق الإدارة فقط.",
            save: "حفظ التغييرات",
            saving: "جارٍ الحفظ...",
            noSelection: "اختر طلباً لعرض التفاصيل ومتابعته.",
            empty: "لا توجد طلبات مطابقة لبحثك.",
            refresh: "تحديث",
            export: "تصدير CSV",
            logout: "تسجيل الخروج",
            page: "صفحة",
            of: "من",
            previous: "السابق",
            next: "التالي",
            normal: "عادي",
            high: "مرتفع",
            urgentLabel: "عاجل",
            all: "الكل",
            in_progress: "قيد المتابعة",
            archived: "مؤرشف",
            newLabel: "جديد",
            respondedLabel: "تم الرد",
            emailSent: "تم إرسال إشعار البريد",
            emailNotSent: "لم يُرسل إشعار البريد",
            preferredDate: "التاريخ المقترح",
            delivery: "طريقة التنفيذ",
            participants: "عدد المشاركين",
            trainingInterests: "مجالات التدريب",
            saved: "تم حفظ تحديثات الطلب.",
            loadError: "تعذّر تحميل الطلبات. تحقق من إعداد قاعدة البيانات.",
            updateError: "تعذّر حفظ التغييرات. حاول مرة أخرى.",
            sessionError: "انتهت الجلسة أو لا تملك صلاحية الوصول.",
            signOutError: "تعذّر تسجيل الخروج.",
            noEmail: "لا يوجد بريد مسجل",
            close: "إغلاق التفاصيل",
            activity: "سجل التعديلات",
            activityLoading: "جارٍ تحميل السجل...",
            activityEmpty: "لا توجد تعديلات مسجلة حتى الآن.",
            activityError: "تعذّر تحميل سجل التعديلات.",
            statusChanged: "تغيير الحالة",
            priorityChanged: "تغيير الأولوية",
            noteChanged: "تحديث الملاحظة الداخلية",
            by: "بواسطة",
            overview: "نظرة عامة",
            authorized: "دخول مصرح",
            loading: "جارٍ تحميل مساحة الإدارة...",
          }
        : {
            workspace: "Inquiry management workspace",
            title: "Inbox",
            subtitle: "Review client inquiries and institutional partnership requests in one place.",
            total: "All inquiries",
            new: "New",
            inProgress: "In progress",
            responded: "Responded",
            urgent: "Urgent",
            institutions: "Institutional requests",
            overdueFollowUps: "Overdue follow-ups",
            dueNext24Hours: "Due in the next 24 hours",
            scheduledFollowUps: "Scheduled follow-ups",
            search: "Search name, email, or reference...",
            allStatuses: "All statuses",
            allTypes: "All types",
            contact: "Contact",
            institution: "Institution",
            reference: "Reference",
            name: "Name",
            organization: "Organization",
            email: "Email",
            type: "Request type",
            status: "Status",
            priority: "Priority",
            date: "Received",
            message: "Request details",
            internalNote: "Internal note",
            noteHint: "Only workspace administrators can see this note.",
            save: "Save changes",
            saving: "Saving...",
            noSelection: "Select an inquiry to review its details and follow up.",
            empty: "No inquiries match your filters.",
            refresh: "Refresh",
            export: "Export CSV",
            logout: "Sign out",
            page: "Page",
            of: "of",
            previous: "Previous",
            next: "Next",
            normal: "Normal",
            high: "High",
            urgentLabel: "Urgent",
            all: "All",
            in_progress: "In progress",
            archived: "Archived",
            newLabel: "New",
            respondedLabel: "Responded",
            emailSent: "Email notification sent",
            emailNotSent: "Email notification not sent",
            preferredDate: "Preferred date",
            delivery: "Delivery",
            participants: "Participants",
            trainingInterests: "Training interests",
            saved: "Inquiry updates saved.",
            loadError: "Could not load inquiries. Check the database configuration.",
            updateError: "Could not save the changes. Please try again.",
            sessionError: "Your session has expired or you are not authorized.",
            signOutError: "Could not sign out.",
            noEmail: "No email supplied",
            close: "Close details",
            activity: "Activity history",
            activityLoading: "Loading activity...",
            activityEmpty: "No changes have been recorded yet.",
            activityError: "Could not load activity history.",
            statusChanged: "Status changed",
            priorityChanged: "Priority changed",
            noteChanged: "Internal note updated",
            by: "by",
            overview: "Overview",
            authorized: "Authorized access",
            loading: "Loading your admin workspace...",
          },
    [isArabic]
  );

  const formatDate = (value: string) =>
    new Intl.DateTimeFormat(isArabic ? "ar-EG" : "en-US", {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date(value));

  useEffect(() => {
    let active = true;

    const verifySession = async () => {
      try {
        const response = await fetch("/api/admin/auth/session", {
          cache: "no-store",
        });

        if (!response.ok) {
          if (active && response.status !== 503) {
            router.replace("/admin/login");
          } else if (active) {
            setError(copy.sessionError);
            setLoading(false);
          }
          return;
        }

        const data = (await response.json()) as {
          ok?: boolean;
          user?: AdminUser;
        };

        if (active && data.ok && data.user) {
          setUser(data.user);
          setAuthReady(true);
        } else if (active) {
          router.replace("/admin/login");
        }
      } catch {
        if (active) {
          setError(copy.sessionError);
          setLoading(false);
        }
      }
    };

    void verifySession();

    return () => {
      active = false;
    };
  }, [router, copy.sessionError]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setPage(1);
      setQuery(searchDraft.trim().slice(0, 120));
    }, 300);

    return () => window.clearTimeout(timer);
  }, [searchDraft]);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");

    const params = new URLSearchParams({
      page: String(page),
      limit: "25",
      status,
      kind,
      q: query,
    });

    try {
      const response = await fetch(`/api/admin/inquiries?${params.toString()}`, {
        cache: "no-store",
      });

      if (response.status === 401 || response.status === 403) {
        router.replace("/admin/login");
        return;
      }

      const data = (await response.json()) as {
        ok?: boolean;
        error?: string;
        items?: Inquiry[];
        total?: number;
        summary?: Summary;
        user?: AdminUser;
      };

      if (!response.ok || !data.ok) {
        throw new Error(data.error ?? "load_failed");
      }

      setItems(data.items ?? []);
      setTotal(data.total ?? 0);
      setSummary(data.summary ?? emptySummary);
      if (data.user) setUser(data.user);
      setSelectedId((current) =>
        current && (data.items ?? []).some((item) => item.id === current)
          ? current
          : null
      );
    } catch {
      setError(copy.loadError);
    } finally {
      setLoading(false);
    }
  }, [copy.loadError, kind, page, query, router, status]);

  useEffect(() => {
    if (!authReady) return;

    const timer = window.setTimeout(() => {
      void loadData();
    }, 0);

    return () => window.clearTimeout(timer);
  }, [authReady, loadData]);

  const selected = items.find((item) => item.id === selectedId) ?? null;
  const pageCount = Math.max(1, Math.ceil(total / 25));

  const loadActivity = async (inquiryId: string) => {
    const requestId = ++activityRequestRef.current;
    setActivity([]);
    setActivityError("");
    setActivityLoading(true);

    try {
      const response = await fetch(
        `/api/admin/inquiries/${encodeURIComponent(inquiryId)}/events`,
        { cache: "no-store" }
      );

      if (response.status === 401 || response.status === 403) {
        router.replace("/admin/login");
        return;
      }

      const data = (await response.json()) as {
        ok?: boolean;
        events?: ActivityEvent[];
      };

      if (!response.ok || !data.ok) {
        throw new Error("activity_failed");
      }

      if (requestId === activityRequestRef.current) {
        setActivity(data.events ?? []);
      }
    } catch {
      if (requestId === activityRequestRef.current) {
        setActivityError(copy.activityError);
      }
    } finally {
      if (requestId === activityRequestRef.current) {
        setActivityLoading(false);
      }
    }
  };

  const selectInquiry = (item: Inquiry) => {
    setSelectedId(item.id);
    setEditStatus(item.status);
    setEditPriority(item.priority);
    setInternalNote(item.internal_note ?? "");
    setNotice("");
    setError("");
    void loadActivity(item.id);
  };

  const saveInquiry = async () => {
    if (!selected) return;

    setSaving(true);
    setError("");
    setNotice("");

    try {
      const response = await fetch("/api/admin/inquiries", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: selected.id,
          status: editStatus,
          priority: editPriority,
          internalNote,
        }),
      });

      if (response.status === 401 || response.status === 403) {
        router.replace("/admin/login");
        return;
      }

      const data = (await response.json()) as { ok?: boolean };
      if (!response.ok || !data.ok) throw new Error("update_failed");

      setNotice(copy.saved);
      await loadData();
      await loadActivity(selected.id);
    } catch {
      setError(copy.updateError);
    } finally {
      setSaving(false);
    }
  };

  const exportCsv = async () => {
    setError("");
    try {
      const params = new URLSearchParams({
        format: "csv",
        status,
        kind,
        q: query,
      });
      const response = await fetch(`/api/admin/inquiries?${params.toString()}`, {
        cache: "no-store",
      });

      if (response.status === 401 || response.status === 403) {
        router.replace("/admin/login");
        return;
      }

      if (!response.ok) throw new Error("export_failed");

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = "yehia-inquiries.csv";
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(url);
    } catch {
      setError(copy.loadError);
    }
  };

  const signOut = async () => {
    setLoggingOut(true);
    setError("");

    try {
      await fetch("/api/admin/auth/logout", { method: "POST" });
      router.replace("/admin/login");
      router.refresh();
    } catch {
      setError(copy.signOutError);
    } finally {
      setLoggingOut(false);
    }
  };

  const statusLabel = (value: InquiryStatus) =>
    value === "new"
      ? copy.newLabel
      : value === "in_progress"
        ? copy.in_progress
        : value === "responded"
          ? copy.respondedLabel
          : copy.archived;

  const priorityLabel = (value: InquiryPriority) =>
    value === "normal" ? copy.normal : value === "high" ? copy.high : copy.urgentLabel;

  const statCard = (
    label: string,
    value: number,
    icon: ReactNode,
    accent: string
  ) => (
    <div className="rounded-[22px] border border-[#E7DFF4] bg-white p-4 shadow-[0_8px_24px_rgba(34,18,69,.035)] sm:p-5">
      <div className="flex items-center justify-between gap-3">
        <span className="text-xs font-bold text-[#75668D] sm:text-sm">{label}</span>
        <span className={`flex h-9 w-9 items-center justify-center rounded-xl ${accent}`}>
          {icon}
        </span>
      </div>
      <p className="mt-4 text-3xl font-black tracking-tight text-[#1A0B33] sm:text-[34px]">
        {value.toLocaleString(isArabic ? "ar-EG" : "en-US")}
      </p>
    </div>
  );

  const detailField = (label: string, value: unknown) => {
    const display = textValue(value, "");
    if (!display) return null;

    return (
      <div className="min-w-0">
        <p className="text-[11px] font-bold text-[#8A7BA2]">{label}</p>
        <p className="mt-1 break-words text-sm font-semibold leading-6 text-[#30204B]">
          {display}
        </p>
      </div>
    );
  };

  const typeLabel = (value: string) =>
    value === "institution" ? copy.institution : copy.contact;

  if (!authReady) {
    return (
      <main
        dir={isArabic ? "rtl" : "ltr"}
        className="flex min-h-screen items-center justify-center bg-[#F7F3FC] px-6 text-[#30204B]"
      >
        <div className="flex items-center gap-3 text-sm font-bold">
          <Loader2 className="animate-spin text-violet-600" size={20} />
          {error || copy.loading}
        </div>
      </main>
    );
  }

  return (
    <main dir={isArabic ? "rtl" : "ltr"} className="min-h-screen bg-[#F7F3FC] text-[#1A0B33]">
      <header className="border-b border-[#E7DFF4] bg-white">
        <div className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-7 lg:px-10">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#1A0B33] text-sm font-black text-white">
              YH.
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-black sm:text-base">Yehia Mohammed</p>
              <p className="mt-0.5 text-[11px] font-semibold text-[#8A7BA2]">
                {copy.workspace}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="hidden items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-2 text-[11px] font-bold text-emerald-700 sm:inline-flex">
              <ShieldCheck size={14} />
              {copy.authorized}
            </span>
            <span className="hidden max-w-[220px] truncate text-xs font-semibold text-[#6D5C87] md:block">
              {user?.email}
            </span>
            <button
              type="button"
              onClick={() => setLanguage(isArabic ? "en" : "ar")}
              className="rounded-xl border border-[#E7DFF4] bg-white px-3 py-2.5 text-xs font-black text-[#55416F] transition hover:bg-[#F7F3FC]"
            >
              {isArabic ? "English" : "العربية"}
            </button>
            <button
              type="button"
              onClick={() => void loadData()}
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-xl border border-[#E7DFF4] bg-white px-3 py-2.5 text-xs font-bold text-[#55416F] transition hover:bg-[#F7F3FC] disabled:opacity-50"
            >
              <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
              <span className="hidden sm:inline">{copy.refresh}</span>
            </button>
            <button
              type="button"
              onClick={() => void exportCsv()}
              className="inline-flex items-center gap-2 rounded-xl bg-[#7C3AED] px-3 py-2.5 text-xs font-black text-white transition hover:bg-[#6D28D9]"
            >
              <ArrowDownToLine size={14} />
              <span className="hidden sm:inline">{copy.export}</span>
            </button>
            <button
              type="button"
              onClick={() => void signOut()}
              disabled={loggingOut}
              aria-label={copy.logout}
              title={copy.logout}
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-rose-100 bg-rose-50 text-rose-700 transition hover:bg-rose-100 disabled:opacity-50"
            >
              {loggingOut ? <Loader2 size={16} className="animate-spin" /> : <LogOut size={16} />}
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-[1600px] px-4 py-7 sm:px-7 sm:py-9 lg:px-10">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="inline-flex items-center gap-2 text-[11px] font-black uppercase tracking-[.18em] text-[#8A64C9]">
              <Sparkles size={14} />
              {copy.overview}
            </p>
            <h1 className="mt-2 text-3xl font-black tracking-tight sm:text-4xl">
              {copy.title}
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-[#75668D]">
              {copy.subtitle}
            </p>
          </div>
          <div className="rounded-2xl border border-[#E7DFF4] bg-white px-4 py-3 text-xs font-bold text-[#75668D]">
            {total.toLocaleString(isArabic ? "ar-EG" : "en-US")} {copy.total}
          </div>
        </div>

        <div className="mb-6 grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
          {statCard(copy.total, summary.total, <Inbox size={17} />, "bg-violet-50 text-violet-700")}
          {statCard(copy.new, summary.new, <Sparkles size={17} />, "bg-sky-50 text-sky-700")}
          {statCard(copy.inProgress, summary.in_progress, <Activity size={17} />, "bg-amber-50 text-amber-700")}
          {statCard(copy.responded, summary.responded, <CheckCircle2 size={17} />, "bg-emerald-50 text-emerald-700")}
          {statCard(copy.urgent, summary.urgent, <AlertCircle size={17} />, "bg-rose-50 text-rose-700")}
          {statCard(copy.institutions, summary.institution, <Building2 size={17} />, "bg-fuchsia-50 text-fuchsia-700")}
          {statCard(copy.overdueFollowUps, summary.overdue_follow_ups, <AlertCircle size={17} />, "bg-rose-50 text-rose-700")}
          {statCard(copy.dueNext24Hours, summary.due_next_24_hours, <Clock3 size={17} />, "bg-amber-50 text-amber-700")}
          {statCard(copy.scheduledFollowUps, summary.scheduled_follow_ups, <CalendarDays size={17} />, "bg-indigo-50 text-indigo-700")}
        </div>

        {(error || notice) && (
          <div
            role={error ? "alert" : "status"}
            className={`mb-5 flex items-start gap-2 rounded-2xl border px-4 py-3 text-sm leading-6 ${error ? "border-rose-200 bg-rose-50 text-rose-800" : "border-emerald-200 bg-emerald-50 text-emerald-800"}`}
          >
            {error ? <AlertCircle size={17} className="mt-1 shrink-0" /> : <Check size={17} className="mt-1 shrink-0" />}
            <span>{error || notice}</span>
            <button type="button" onClick={() => { setError(""); setNotice(""); }} className="ms-auto rounded-lg p-1 opacity-70 hover:opacity-100" aria-label={copy.close}>
              <X size={15} />
            </button>
          </div>
        )}

        <section className="mb-5 rounded-[24px] border border-[#E7DFF4] bg-white p-3 shadow-[0_8px_24px_rgba(34,18,69,.035)] sm:p-4">
          <div className="grid grid-cols-1 gap-3 md:grid-cols-[minmax(0,1fr)_190px_190px]">
            <label className="relative block">
              <Search size={17} className="pointer-events-none absolute start-4 top-1/2 -translate-y-1/2 text-[#A392BF]" />
              <input
                type="search"
                value={searchDraft}
                onChange={(event) => setSearchDraft(event.target.value)}
                placeholder={copy.search}
                aria-label={copy.search}
                className="w-full rounded-xl border border-[#E7DFF4] bg-[#FCFBFE] py-3 ps-11 pe-4 text-sm font-medium text-[#30204B] outline-none transition placeholder:text-[#A392BF] focus:border-violet-400 focus:ring-4 focus:ring-violet-100"
              />
            </label>

            <label className="relative block">
              <span className="sr-only">{copy.allStatuses}</span>
              <select
                value={status}
                onChange={(event) => { setStatus(event.target.value as InquiryStatus | "all"); setPage(1); }}
                className="w-full appearance-none rounded-xl border border-[#E7DFF4] bg-[#FCFBFE] px-4 py-3 text-sm font-bold text-[#55416F] outline-none focus:border-violet-400"
              >
                <option value="all">{copy.allStatuses}</option>
                <option value="new">{copy.newLabel}</option>
                <option value="in_progress">{copy.in_progress}</option>
                <option value="responded">{copy.respondedLabel}</option>
                <option value="archived">{copy.archived}</option>
              </select>
              <ChevronDown size={15} className="pointer-events-none absolute end-3 top-1/2 -translate-y-1/2 text-[#9C8BB5]" />
            </label>

            <label className="relative block">
              <span className="sr-only">{copy.allTypes}</span>
              <select
                value={kind}
                onChange={(event) => { setKind(event.target.value as InquiryKind | "all"); setPage(1); }}
                className="w-full appearance-none rounded-xl border border-[#E7DFF4] bg-[#FCFBFE] px-4 py-3 text-sm font-bold text-[#55416F] outline-none focus:border-violet-400"
              >
                <option value="all">{copy.allTypes}</option>
                <option value="contact">{copy.contact}</option>
                <option value="institution">{copy.institution}</option>
              </select>
              <ChevronDown size={15} className="pointer-events-none absolute end-3 top-1/2 -translate-y-1/2 text-[#9C8BB5]" />
            </label>
          </div>
        </section>

        <div className="grid min-w-0 grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1fr)_390px]">
          <section className="min-w-0 overflow-hidden rounded-[24px] border border-[#E7DFF4] bg-white shadow-[0_8px_24px_rgba(34,18,69,.035)]">
            <div className="flex items-center justify-between border-b border-[#F0EAF7] px-4 py-4 sm:px-5">
              <div>
                <h2 className="text-sm font-black">{copy.total}</h2>
                <p className="mt-1 text-[11px] font-semibold text-[#9A8CAF]">
                  {total.toLocaleString(isArabic ? "ar-EG" : "en-US")} {copy.total}
                </p>
              </div>
              {loading && <Loader2 size={17} className="animate-spin text-violet-600" />}
            </div>

            <div className="divide-y divide-[#F2EDF8]">
              {!loading && items.length === 0 && (
                <div className="flex min-h-64 flex-col items-center justify-center px-6 text-center">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-50 text-violet-500">
                    <Inbox size={24} />
                  </div>
                  <p className="mt-4 text-sm font-bold text-[#665681]">{copy.empty}</p>
                </div>
              )}

              {items.map((item) => {
                const active = item.id === selectedId;
                const email = getEmail(item);

                return (
                  <button
                    type="button"
                    key={item.id}
                    onClick={() => selectInquiry(item)}
                    aria-pressed={active}
                    className={`block w-full px-4 py-4 text-start transition sm:px-5 ${active ? "bg-violet-50/80" : "bg-white hover:bg-[#FCFAFE]"}`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex min-w-0 items-start gap-3">
                        <span className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${item.kind === "institution" ? "bg-fuchsia-50 text-fuchsia-700" : "bg-sky-50 text-sky-700"}`}>
                          {item.kind === "institution" ? <Building2 size={17} /> : <UserRound size={17} />}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-black text-[#30204B]">{getName(item)}</p>
                          <p className="mt-1 truncate text-xs font-medium text-[#8A7BA2]">
                            {email || getOrganization(item) || item.reference_code}
                          </p>
                        </div>
                      </div>

                      <div className="flex shrink-0 flex-col items-end gap-2">
                        <span className={`rounded-full px-2.5 py-1 text-[10px] font-black ${item.status === "new" ? "bg-sky-50 text-sky-700" : item.status === "in_progress" ? "bg-amber-50 text-amber-700" : item.status === "responded" ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-600"}`}>
                          {statusLabel(item.status)}
                        </span>
                        {item.priority === "urgent" && (
                          <span className="inline-flex items-center gap-1 text-[10px] font-black text-rose-600">
                            <AlertCircle size={12} />
                            {copy.urgentLabel}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[10px] font-semibold text-[#9A8CAF]">
                      <span>{item.reference_code}</span>
                      <span>{formatDate(item.created_at)}</span>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#F0EAF7] px-4 py-4 sm:px-5">
              <p className="text-xs font-semibold text-[#8A7BA2]">
                {copy.page} {page.toLocaleString(isArabic ? "ar-EG" : "en-US")} {copy.of} {pageCount.toLocaleString(isArabic ? "ar-EG" : "en-US")}
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setPage((value) => Math.max(1, value - 1))}
                  disabled={page <= 1 || loading}
                  className="inline-flex items-center gap-1 rounded-xl border border-[#E7DFF4] px-3 py-2 text-xs font-bold text-[#665681] hover:bg-[#F7F3FC] disabled:opacity-40"
                >
                  {isArabic ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
                  {copy.previous}
                </button>
                <button
                  type="button"
                  onClick={() => setPage((value) => Math.min(pageCount, value + 1))}
                  disabled={page >= pageCount || loading}
                  className="inline-flex items-center gap-1 rounded-xl border border-[#E7DFF4] px-3 py-2 text-xs font-bold text-[#665681] hover:bg-[#F7F3FC] disabled:opacity-40"
                >
                  {copy.next}
                  {isArabic ? <ChevronLeft size={14} /> : <ChevronRight size={14} />}
                </button>
              </div>
            </div>
          </section>

          <aside className="min-w-0">
            {selected ? (
              <section className="overflow-hidden rounded-[24px] border border-[#E7DFF4] bg-white shadow-[0_8px_24px_rgba(34,18,69,.035)]">
                <div className="border-b border-[#F0EAF7] bg-[#FCFAFE] px-5 py-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-[10px] font-black uppercase tracking-[.16em] text-violet-600">
                        {selected.reference_code}
                      </p>
                      <h2 className="mt-1 truncate text-lg font-black">{getName(selected)}</h2>
                      <p className="mt-1 text-xs font-medium text-[#8A7BA2]">
                        {typeLabel(selected.kind)} · {formatDate(selected.created_at)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedId(null);
                        activityRequestRef.current += 1;
                        setActivity([]);
                        setActivityError("");
                        setActivityLoading(false);
                      }}
                      aria-label={copy.close}
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[#8A7BA2] hover:bg-white hover:text-[#30204B]"
                    >
                      <X size={16} />
                    </button>
                  </div>
                </div>

                <div className="space-y-5 p-5">
                  <div className="grid grid-cols-2 gap-4">
                    {detailField(copy.email, getEmail(selected))}
                    {detailField(copy.organization, getOrganization(selected))}
                    {detailField(copy.type, textValue(selected.payload.inquiryType ?? selected.payload.institutionType))}
                    {detailField(copy.participants, selected.payload.estimatedParticipants)}
                    {detailField(copy.delivery, selected.payload.preferredDelivery)}
                    {detailField(copy.preferredDate, selected.payload.preferredDate)}
                  </div>

                  {getEmail(selected) && (
                    <a
                      href={`mailto:${getEmail(selected)}?subject=${encodeURIComponent(`Re: ${selected.reference_code}`)}`}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-violet-200 bg-violet-50 px-4 py-3 text-xs font-black text-violet-800 transition hover:bg-violet-100"
                    >
                      <Mail size={15} />
                      {getEmail(selected)}
                    </a>
                  )}

                  {Array.isArray(selected.payload.trainingInterests) && selected.payload.trainingInterests.length > 0 && (
                    <div>
                      <p className="text-[11px] font-bold text-[#8A7BA2]">{copy.trainingInterests}</p>
                      <p className="mt-1 text-sm font-semibold leading-6 text-[#30204B]">
                        {textValue(selected.payload.trainingInterests)}
                      </p>
                    </div>
                  )}

                  <section className="rounded-2xl border border-[#E7DFF4] bg-[#FCFAFE] p-4">
                    <div className="flex items-center justify-between gap-3">
                      <h3 className="text-xs font-black text-[#55416F]">
                        {copy.activity}
                      </h3>
                      {activityLoading && (
                        <Loader2 size={14} className="animate-spin text-violet-600" />
                      )}
                    </div>

                    {activityError && (
                      <p role="alert" className="mt-3 text-xs leading-5 text-rose-700">
                        {activityError}
                      </p>
                    )}

                    {!activityLoading && !activityError && activity.length === 0 && (
                      <p className="mt-3 text-xs leading-5 text-[#9A8CAF]">
                        {copy.activityEmpty}
                      </p>
                    )}

                    {activity.length > 0 && (
                      <ol className="mt-4 space-y-4 border-s border-[#E7DFF4] ps-4">
                        {activity.map((event) => {
                          const statusChange = event.changes.status as
                            | { from?: unknown; to?: unknown }
                            | undefined;
                          const priorityChange = event.changes.priority as
                            | { from?: unknown; to?: unknown }
                            | undefined;
                          const descriptions: string[] = [];

                          if (statusChange) {
                            descriptions.push(
                              `${copy.statusChanged}: ${statusLabel(String(statusChange.from ?? "") as InquiryStatus)} → ${statusLabel(String(statusChange.to ?? "") as InquiryStatus)}`
                            );
                          }

                          if (priorityChange) {
                            descriptions.push(
                              `${copy.priorityChanged}: ${priorityLabel(String(priorityChange.from ?? "normal") as InquiryPriority)} → ${priorityLabel(String(priorityChange.to ?? "normal") as InquiryPriority)}`
                            );
                          }

                          if (event.changes.internal_note_changed === true) {
                            descriptions.push(copy.noteChanged);
                          }

                          return (
                            <li key={event.id} className="relative">
                              <span className="absolute -start-[21px] top-1.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-violet-500 shadow-[0_0_0_1px_#C4B5FD]" />
                              <p className="text-xs font-bold leading-5 text-[#55416F]">
                                {descriptions.join(" · ") || event.action}
                              </p>
                              <p className="mt-1 text-[10px] font-medium text-[#9A8CAF]">
                                {event.actor_email} · {formatDate(event.created_at)}
                              </p>
                            </li>
                          );
                        })}
                      </ol>
                    )}
                  </section>

                  <div>
                    <p className="text-[11px] font-bold text-[#8A7BA2]">{copy.message}</p>
                    <p className="mt-2 whitespace-pre-wrap break-words rounded-xl bg-[#F8F6FC] p-3 text-sm leading-7 text-[#4C3D63]">
                      {getMessage(selected)}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 rounded-xl border border-[#E7DFF4] px-3 py-3 text-xs font-bold text-[#665681]">
                    {selected.email_dispatched ? (
                      <CheckCircle2 size={15} className="text-emerald-600" />
                    ) : (
                      <AlertCircle size={15} className="text-amber-600" />
                    )}
                    {selected.email_dispatched ? copy.emailSent : copy.emailNotSent}
                  </div>

                  <InquiryReplyPanel
                    key={selected.id}
                    inquiryId={selected.id}
                    referenceCode={selected.reference_code}
                    recipient={getEmail(selected)}
                    recipientName={getName(selected)}
                    locale={selected.locale}
                    isArabic={isArabic}
                  />

                  <InquiryFollowUpPanel
                    key={selected.id + "-follow-ups"}
                    inquiryId={selected.id}
                    isArabic={isArabic}
                    onChanged={() => { void loadData(); }}
                  />

                  <div className="border-t border-[#F0EAF7] pt-5">
                    <div className="grid grid-cols-2 gap-3">
                      <label className="block min-w-0">
                        <span className="mb-2 block text-[11px] font-black text-[#75668D]">{copy.status}</span>
                        <select
                          value={editStatus}
                          onChange={(event) => setEditStatus(event.target.value as InquiryStatus)}
                          className="w-full rounded-xl border border-[#E7DFF4] bg-white px-3 py-3 text-xs font-bold text-[#55416F] outline-none focus:border-violet-400"
                        >
                          <option value="new">{copy.newLabel}</option>
                          <option value="in_progress">{copy.in_progress}</option>
                          <option value="responded">{copy.respondedLabel}</option>
                          <option value="archived">{copy.archived}</option>
                        </select>
                      </label>
                      <label className="block min-w-0">
                        <span className="mb-2 block text-[11px] font-black text-[#75668D]">{copy.priority}</span>
                        <select
                          value={editPriority}
                          onChange={(event) => setEditPriority(event.target.value as InquiryPriority)}
                          className="w-full rounded-xl border border-[#E7DFF4] bg-white px-3 py-3 text-xs font-bold text-[#55416F] outline-none focus:border-violet-400"
                        >
                          <option value="normal">{copy.normal}</option>
                          <option value="high">{copy.high}</option>
                          <option value="urgent">{copy.urgentLabel}</option>
                        </select>
                      </label>
                    </div>

                    <label className="mt-4 block">
                      <span className="mb-2 flex items-center gap-2 text-[11px] font-black text-[#75668D]">
                        <MessageSquare size={13} />
                        {copy.internalNote}
                      </span>
                      <textarea
                        rows={4}
                        maxLength={2000}
                        value={internalNote}
                        onChange={(event) => setInternalNote(event.target.value)}
                        placeholder={copy.noteHint}
                        className="w-full resize-y rounded-xl border border-[#E7DFF4] bg-[#FCFBFE] px-3 py-3 text-sm leading-6 text-[#30204B] outline-none placeholder:text-[#A392BF] focus:border-violet-400"
                      />
                      <span className="mt-1 block text-end text-[10px] font-semibold text-[#A392BF]">
                        {internalNote.length}/2000
                      </span>
                    </label>

                    <button
                      type="button"
                      onClick={() => void saveInquiry()}
                      disabled={saving || internalNote.length > 2000}
                      className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#1A0B33] px-4 py-3.5 text-xs font-black text-white transition hover:bg-violet-900 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {saving ? <Loader2 size={15} className="animate-spin" /> : <Check size={15} />}
                      {saving ? copy.saving : copy.save}
                    </button>
                  </div>
                </div>
              </section>
            ) : (
              <div className="flex min-h-[360px] flex-col items-center justify-center rounded-[24px] border border-dashed border-[#DCCFEF] bg-white/70 px-7 text-center">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-50 text-violet-600">
                  <FileText size={24} />
                </div>
                <p className="mt-4 max-w-xs text-sm font-bold leading-7 text-[#75668D]">
                  {copy.noSelection}
                </p>
              </div>
            )}
          </aside>
        </div>

        <footer className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-[#E7DFF4] pt-5 text-[10px] font-semibold text-[#A392BF]">
          <span>YH. · Private CRM workspace</span>
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck size={13} />
            Supabase Auth protected · Server-side data access
          </span>
        </footer>
      </div>
    </main>
  );
}
