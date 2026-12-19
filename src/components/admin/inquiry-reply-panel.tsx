"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  CheckCircle2,
  Clock3,
  Loader2,
  Mail,
  Send,
} from "lucide-react";

type MessageStatus = "pending" | "sent" | "failed" | "unknown";

type InquiryMessage = {
  id: string;
  request_key: string;
  actor_email: string;
  recipient_email: string;
  subject: string;
  body: string;
  status: MessageStatus;
  failure_code: string | null;
  created_at: string;
  sent_at: string | null;
};

type Template = {
  id: string;
  label: string;
  subject: string;
  body: string;
};

type Props = {
  inquiryId: string;
  referenceCode: string;
  recipient: string;
  recipientName: string;
  locale: "ar" | "en";
  isArabic: boolean;
};

export function InquiryReplyPanel({
  inquiryId,
  referenceCode,
  recipient,
  recipientName,
  locale,
  isArabic,
}: Props) {
  const router = useRouter();
  const [messages, setMessages] = useState<InquiryMessage[]>([]);
  const [configured, setConfigured] = useState<boolean | null>(null);
  const [historyLoading, setHistoryLoading] = useState(true);
  const [historyError, setHistoryError] = useState("");
  const [templateId, setTemplateId] = useState("");
  const [subject, setSubject] = useState("Re: " + referenceCode);
  const [body, setBody] = useState("");
  const [sending, setSending] = useState(false);
  const [feedback, setFeedback] = useState<{ kind: "success" | "error" | "info"; text: string } | null>(null);
  const requestKeyRef = useRef<string | null>(null);

  const templates = useMemo<Template[]>(() => {
    if (locale === "ar") {
      const greeting = recipientName ? "مرحباً " + recipientName + "،" : "مرحباً،";
      return [
        {
          id: "received",
          label: "تأكيد استلام الطلب",
          subject: "تم استلام طلبك",
          body:
            greeting +
            "\n\nشكراً لتواصلك. وصلنا طلبك ورقم المتابعة الخاص به " +
            referenceCode +
            ". سنراجع التفاصيل ونتواصل معك بالخطوات التالية.\n\nتحياتي،\nيحيى محمد",
        },
        {
          id: "clarification",
          label: "طلب تفاصيل إضافية",
          subject: "نحتاج بعض التفاصيل لاستكمال طلبك",
          body:
            greeting +
            "\n\nشكراً لاهتمامك. حتى أقدر أجهز لك اقتراحاً مناسباً، محتاج توضيح بعض النقاط الإضافية. يمكنك الرد على هذه الرسالة بالتفاصيل أو الأسئلة التي تود التركيز عليها.\n\nتحياتي،\nيحيى محمد",
        },
        {
          id: "meeting",
          label: "تنسيق اجتماع",
          subject: "تنسيق موعد لمناقشة طلبك",
          body:
            greeting +
            "\n\nيسعدني مناقشة التفاصيل معك في مكالمة قصيرة. أرسل لي الموعد المناسب لك والمنطقة الزمنية، وسأؤكد لك الموعد.\n\nتحياتي،\nيحيى محمد",
        },
        {
          id: "proposal",
          label: "إرسال تصور مبدئي",
          subject: "التصور المبدئي للبرنامج التدريبي",
          body:
            greeting +
            "\n\nبناءً على التفاصيل التي شاركتها، أشارك معك التصور المبدئي للنقاط المقترحة. يسعدني معرفة ملاحظاتك حتى نضبط المحتوى والمدة وطريقة التنفيذ بما يناسب احتياجكم.\n\nتحياتي،\nيحيى محمد",
        },
      ];
    }

    const greeting = recipientName ? "Hello " + recipientName + "," : "Hello,";
    return [
      {
        id: "received",
        label: "Acknowledge request",
        subject: "We have received your inquiry",
        body:
          greeting +
          "\n\nThank you for reaching out. Your request is safely recorded under reference " +
          referenceCode +
          ". I will review the details and follow up with the next steps.\n\nBest regards,\nYehia Mohammed",
      },
      {
        id: "clarification",
        label: "Request more details",
        subject: "A few details to help us move forward",
        body:
          greeting +
          "\n\nThank you for your interest. To prepare a useful proposal, could you share a little more context about your goals and the audience? You can reply to this email with any details or questions you would like us to consider.\n\nBest regards,\nYehia Mohammed",
      },
      {
        id: "meeting",
        label: "Arrange a meeting",
        subject: "Let's arrange a short discussion",
        body:
          greeting +
          "\n\nI would be happy to discuss your request in a short call. Please send a suitable time and your time zone, and I will confirm the meeting.\n\nBest regards,\nYehia Mohammed",
      },
      {
        id: "proposal",
        label: "Share an initial proposal",
        subject: "Initial training proposal",
        body:
          greeting +
          "\n\nBased on the details you shared, I have outlined an initial direction for the programme. I would appreciate your feedback so we can align the content, duration, and delivery format with your needs.\n\nBest regards,\nYehia Mohammed",
      },
    ];
  }, [locale, recipientName, referenceCode]);

  const copy = isArabic
    ? {
        title: "الرد على العميل",
        subtitle: "إرسال بريد من مساحة الإدارة مع حفظ نسخة في سجل الطلب.",
        to: "إلى",
        template: "قالب جاهز",
        choose: "اختر قالباً أو اكتب رداً جديداً",
        subject: "عنوان الرسالة",
        message: "نص الرسالة",
        placeholder: "اكتب ردك هنا...",
        send: "إرسال الرد",
        sending: "جارٍ الإرسال...",
        history: "سجل الرسائل",
        empty: "لم يتم إرسال رسائل لهذا الطلب بعد.",
        loading: "جارٍ تحميل سجل الرسائل...",
        unavailable: "تعذّر تحميل سجل الرسائل.",
        notConfigured: "إرسال الردود غير مفعّل. أضف RESEND_API_KEY وRESEND_FROM_EMAIL بعد التحقق من نطاق الإرسال.",
        recipientMissing: "لا يوجد بريد إلكتروني صالح مرتبط بهذا الطلب؛ لا يمكن إرسال رد.",
        missing: "أدخل عنواناً ونصاً للرسالة.",
        success: "قبل مزود البريد الرسالة. هذا لا يؤكد وصولها إلى صندوق الوارد.",
        pending: "نتيجة الإرسال غير مؤكدة. أعد المحاولة بنفس المحتوى لتجنب رسالة مكررة.",
        failed: "لم يقبل مزود البريد الرسالة. راجع الإعدادات وحاول مرة أخرى.",
        networkError: "تعذّر تأكيد النتيجة. أعد المحاولة بنفس المحتوى.",
        idempotencyExpired: "مرّت نافذة منع التكرار. راجع سجل Resend أولاً قبل إنشاء رسالة جديدة حتى لا يتكرر الإرسال.",
        sent: "قبلها مزود البريد",
        failedLabel: "فشل الإرسال",
        pendingLabel: "قيد التأكيد",
        unknown: "نتيجة غير مؤكدة",
        sentNote: "قبول مزود البريد لا يعني بالضرورة وصول الرسالة أو ظهورها في صندوق الوارد.",
      }
    : {
        title: "Reply to this inquiry",
        subtitle: "Send an email from the workspace and keep it in the inquiry history.",
        to: "To",
        template: "Quick reply",
        choose: "Choose a template or write a new reply",
        subject: "Subject",
        message: "Message",
        placeholder: "Write your reply...",
        send: "Send reply",
        sending: "Sending...",
        history: "Message history",
        empty: "No replies have been sent for this inquiry yet.",
        loading: "Loading message history...",
        unavailable: "Could not load message history.",
        notConfigured: "Reply sending is disabled. Configure RESEND_API_KEY and RESEND_FROM_EMAIL with a verified sending domain.",
        recipientMissing: "This inquiry does not have a valid email address, so a reply cannot be sent.",
        missing: "Add a subject and message before sending.",
        success: "The email provider accepted the message. This does not confirm inbox delivery.",
        pending: "The send result is uncertain. Retry with the same content to avoid a duplicate email.",
        failed: "The email provider rejected the message. Check configuration and try again.",
        networkError: "The result could not be confirmed. Retry with the same content.",
        idempotencyExpired: "The safe retry window has passed. Check Resend's email logs before creating a new message to avoid a duplicate.",
        sent: "Accepted by provider",
        failedLabel: "Send failed",
        pendingLabel: "Awaiting confirmation",
        unknown: "Result unknown",
        sentNote: "Provider acceptance does not guarantee delivery or inbox placement.",
      };

  const loadHistory = useCallback(async () => {
    setHistoryLoading(true);
    setHistoryError("");

    try {
      const response = await fetch(
        "/api/admin/inquiries/" + encodeURIComponent(inquiryId) + "/messages",
        { cache: "no-store" }
      );

      if (response.status === 401 || response.status === 403) {
        router.replace("/admin/login");
        return;
      }

      const data = (await response.json()) as {
        ok?: boolean;
        configured?: boolean;
        messages?: InquiryMessage[];
      };

      if (!response.ok || !data.ok) throw new Error("history_unavailable");
      const loadedMessages = data.messages ?? [];
      const unresolvedMessage = loadedMessages.find(
        (message) => message.status === "pending" || message.status === "unknown"
      );

      setConfigured(Boolean(data.configured));
      setMessages(loadedMessages);

      if (unresolvedMessage) {
        requestKeyRef.current = unresolvedMessage.request_key;
        setSubject(unresolvedMessage.subject);
        setBody(unresolvedMessage.body);
        setTemplateId("");
      } else {
        requestKeyRef.current = null;
      }
    } catch {
      setHistoryError(copy.unavailable);
    } finally {
      setHistoryLoading(false);
    }
  }, [copy.unavailable, inquiryId, router]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadHistory();
    }, 0);

    return () => window.clearTimeout(timer);
  }, [loadHistory]);

  const selectTemplate = (id: string) => {
    const selected = templates.find((item) => item.id === id);
    setTemplateId(id);
    requestKeyRef.current = null;
    setFeedback(null);
    if (selected) {
      setSubject(selected.subject);
      setBody(selected.body);
    }
  };

  const send = async () => {
    if (!configured || sending) return;
    if (!subject.trim() || !body.trim()) {
      setFeedback({ kind: "error", text: copy.missing });
      return;
    }

    const requestKey = requestKeyRef.current ?? crypto.randomUUID();
    requestKeyRef.current = requestKey;
    setSending(true);
    setFeedback(null);

    try {
      const response = await fetch(
        "/api/admin/inquiries/" + encodeURIComponent(inquiryId) + "/messages",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            requestKey,
            subject: subject.trim(),
            body: body.trim(),
          }),
        }
      );

      if (response.status === 401 || response.status === 403) {
        router.replace("/admin/login");
        return;
      }

      const data = (await response.json()) as {
        ok?: boolean;
        retryable?: boolean;
        alreadySent?: boolean;
        error?: string;
        message?: InquiryMessage;
      };

      await loadHistory();

      if (response.ok && data.message?.status === "sent") {
        requestKeyRef.current = null;
        setFeedback({ kind: "success", text: copy.success });
        setBody("");
        setTemplateId("");
        setSubject("Re: " + referenceCode);
        return;
      }

      if (data.error === "email_result_unknown" || data.error === "message_history_pending") {
        setFeedback({ kind: "info", text: copy.pending });
        return;
      }

      if (data.error === "idempotency_window_expired") {
        setFeedback({ kind: "info", text: copy.idempotencyExpired });
        return;
      }

      if (data.message?.status === "failed" || data.error === "previous_send_failed") {
        requestKeyRef.current = null;
        setFeedback({ kind: "error", text: copy.failed });
        return;
      }

      if (!response.ok || !data.ok) {
        throw new Error(data.error ?? "send_failed");
      }

      setFeedback({ kind: "success", text: copy.success });
      requestKeyRef.current = null;
    } catch {
      setFeedback({ kind: "info", text: copy.networkError });
    } finally {
      setSending(false);
    }
  };

  const statusLabel = (status: MessageStatus) =>
    status === "sent"
      ? copy.sent
      : status === "failed"
        ? copy.failedLabel
        : status === "unknown"
          ? copy.unknown
          : copy.pendingLabel;

  const formatDate = (value: string) =>
    new Intl.DateTimeFormat(isArabic ? "ar-EG" : "en-US", {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date(value));

  return (
    <section className="rounded-2xl border border-violet-200 bg-white p-4">
      <div className="flex items-start gap-3">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-violet-100 text-violet-700">
          <Mail size={17} />
        </span>
        <div className="min-w-0">
          <h3 className="text-sm font-black text-[#30204B]">{copy.title}</h3>
          <p className="mt-1 text-[11px] leading-5 text-[#8A7BA2]">{copy.subtitle}</p>
        </div>
      </div>

      <div className="mt-4 rounded-xl bg-[#F8F6FC] px-3 py-2.5">
        <p className="text-[10px] font-bold text-[#8A7BA2]">{copy.to}</p>
        <p className="mt-1 break-all text-xs font-bold text-[#4C3D63]">{recipient || "—"}</p>
      </div>

      {configured === null ? (
        <div role="status" className="mt-3 rounded-xl bg-[#F8F6FC] p-3 text-[11px] leading-5 text-[#75668D]">
          {historyLoading ? copy.loading : copy.unavailable}
        </div>
      ) : !configured ? (
        <div className="mt-3 flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-[11px] leading-5 text-amber-900">
          <AlertCircle size={15} className="mt-0.5 shrink-0" />
          <span>{copy.notConfigured}</span>
        </div>
      ) : !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(recipient) ? (
        <div className="mt-3 flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-[11px] leading-5 text-amber-900">
          <AlertCircle size={15} className="mt-0.5 shrink-0" />
          <span>{copy.recipientMissing}</span>
        </div>
      ) : (
        <>
          <label className="mt-4 block">
            <span className="mb-2 block text-[11px] font-black text-[#75668D]">{copy.template}</span>
            <select
              value={templateId}
              onChange={(event) => selectTemplate(event.target.value)}
              className="w-full rounded-xl border border-[#E7DFF4] bg-[#FCFBFE] px-3 py-2.5 text-xs font-bold text-[#55416F] outline-none focus:border-violet-400"
            >
              <option value="">{copy.choose}</option>
              {templates.map((item) => (
                <option key={item.id} value={item.id}>{item.label}</option>
              ))}
            </select>
          </label>

          <label className="mt-3 block">
            <span className="mb-2 block text-[11px] font-black text-[#75668D]">{copy.subject}</span>
            <input
              value={subject}
              maxLength={180}
              onChange={(event) => {
                setSubject(event.target.value);
                requestKeyRef.current = null;
              }}
              className="w-full rounded-xl border border-[#E7DFF4] bg-white px-3 py-2.5 text-xs font-semibold text-[#30204B] outline-none focus:border-violet-400"
            />
          </label>

          <label className="mt-3 block">
            <span className="mb-2 block text-[11px] font-black text-[#75668D]">{copy.message}</span>
            <textarea
              rows={7}
              maxLength={12000}
              value={body}
              onChange={(event) => {
                setBody(event.target.value);
                requestKeyRef.current = null;
              }}
              placeholder={copy.placeholder}
              className="w-full resize-y rounded-xl border border-[#E7DFF4] bg-[#FCFBFE] px-3 py-3 text-xs leading-6 text-[#30204B] outline-none placeholder:text-[#A392BF] focus:border-violet-400"
            />
            <span className="mt-1 block text-end text-[10px] font-semibold text-[#A392BF]">
              {body.length.toLocaleString(isArabic ? "ar-EG" : "en-US")}/12,000
            </span>
          </label>

          {feedback && (
            <div
              role={feedback.kind === "error" ? "alert" : "status"}
              className={
                "mt-3 flex items-start gap-2 rounded-xl border p-3 text-[11px] leading-5 " +
                (feedback.kind === "success"
                  ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                  : feedback.kind === "error"
                    ? "border-rose-200 bg-rose-50 text-rose-800"
                    : "border-amber-200 bg-amber-50 text-amber-900")
              }
            >
              {feedback.kind === "success" ? (
                <CheckCircle2 size={15} className="mt-0.5 shrink-0" />
              ) : (
                <AlertCircle size={15} className="mt-0.5 shrink-0" />
              )}
              <span>{feedback.text}</span>
            </div>
          )}

          <button
            type="button"
            onClick={() => void send()}
            disabled={sending || !subject.trim() || !body.trim()}
            className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#1A0B33] px-4 py-3 text-xs font-black text-white transition hover:bg-violet-900 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {sending ? <Loader2 size={15} className="animate-spin" /> : <Send size={15} />}
            {sending ? copy.sending : copy.send}
          </button>
        </>
      )}

      <div className="mt-5 border-t border-[#F0EAF7] pt-4">
        <h4 className="text-xs font-black text-[#55416F]">{copy.history}</h4>
        {historyLoading && (
          <div className="mt-3 flex items-center gap-2 text-[11px] text-[#8A7BA2]">
            <Loader2 size={13} className="animate-spin" />
            {copy.loading}
          </div>
        )}
        {historyError && (
          <p role="alert" className="mt-3 text-[11px] leading-5 text-rose-700">{historyError}</p>
        )}
        {!historyLoading && !historyError && messages.length === 0 && (
          <p className="mt-3 text-[11px] leading-5 text-[#9A8CAF]">{copy.empty}</p>
        )}
        {messages.length > 0 && (
          <ol className="mt-3 space-y-3">
            {messages.map((message) => (
              <li key={message.id} className="rounded-xl border border-[#EEE8F5] bg-[#FCFBFE] p-3">
                <div className="flex items-start justify-between gap-2">
                  <p className="min-w-0 break-words text-[11px] font-black leading-5 text-[#4C3D63]">
                    {message.subject}
                  </p>
                  <span
                    className={
                      "shrink-0 rounded-full px-2 py-1 text-[9px] font-black " +
                      (message.status === "sent"
                        ? "bg-emerald-50 text-emerald-700"
                        : message.status === "failed"
                          ? "bg-rose-50 text-rose-700"
                          : "bg-amber-50 text-amber-800")
                    }
                  >
                    {statusLabel(message.status)}
                  </span>
                </div>
                <p className="mt-2 whitespace-pre-wrap break-words text-[11px] leading-5 text-[#75668D]">
                  {message.body}
                </p>
                <p className="mt-2 flex items-center gap-1.5 text-[9px] font-semibold text-[#A392BF]">
                  <Clock3 size={11} />
                  {message.actor_email} · {formatDate(message.created_at)}
                </p>
              </li>
            ))}
          </ol>
        )}
        <p className="mt-3 text-[10px] leading-5 text-[#9A8CAF]">{copy.sentNote}</p>
      </div>
    </section>
  );
}
