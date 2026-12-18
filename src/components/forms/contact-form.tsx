"use client";

import { useEffect, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import {
  AlertCircle,
  CheckCircle2,
  Info,
  Loader2,
  Send,
} from "lucide-react";
import { contactInquirySchema } from "@/lib/validation/inquiry";
import { Link } from "@/i18n/routing";
import type { SupportedLocale } from "@/types";

type ContactFormProps = {
  initialType?:
    | "training"
    | "partnership"
    | "speaking"
    | "collaboration"
    | "general";
  initialProgramTitle?: string;
  emailConfigured: boolean;
  storageConfigured: boolean;
};

type SubmissionResult = {
  referenceCode: string;
  emailDispatched: boolean;
};

export function ContactForm({
  initialType = "training",
  initialProgramTitle,
  emailConfigured,
  storageConfigured,
}: ContactFormProps) {
  const locale = useLocale() as SupportedLocale;
  const t = useTranslations("contact");
  const tVal = useTranslations("validation");

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [inquiryType, setInquiryType] = useState<
    "training" | "partnership" | "speaking" | "collaboration" | "general"
  >(initialType);
  const [message, setMessage] = useState(
    initialProgramTitle
      ? locale === "ar"
        ? `أرغب في الاستفسار حول برنامج: ${initialProgramTitle}\n\n`
        : `I would like to inquire about the program: ${initialProgramTitle}\n\n`
      : ""
  );
  const [privacyConsent, setPrivacyConsent] = useState(false);
  const [website, setWebsite] = useState("");
  const formStartedAtRef = useRef<number | undefined>(undefined);

  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [result, setResult] = useState<SubmissionResult | null>(null);

  useEffect(() => {
    formStartedAtRef.current = Date.now() - 1000;
  }, []);

  const translateValidationCode = (code: string): string => {
    const knownCodes = [
      "nameMin",
      "emailInvalid",
      "inquiryTypeRequired",
      "messageMin",
      "rateLimited",
      "spamDetected",
      "serverError",
      "serviceUnavailable",
      "requestRejected",
      "invalidRequest",
      "requestTooLarge",
      "privacyConsentRequired",
    ] as const;
    if ((knownCodes as readonly string[]).includes(code)) {
      return tVal(code as (typeof knownCodes)[number]);
    }
    return tVal("serverError");
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMessage(null);

    const payload = {
      kind: "contact" as const,
      locale,
      fullName,
      email,
      inquiryType,
      message,
      privacyConsent,
      website,
      formStartedAt: formStartedAtRef.current,
    };

    const parsed = contactInquirySchema.safeParse(payload);
    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0];
      setErrorMessage(translateValidationCode(firstIssue?.message || "serverError"));
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });

      const data: {
        ok?: boolean;
        referenceCode?: string;
        savedToDatabase?: boolean;
        emailDispatched?: boolean;
        errorCode?: string;
      } = await response.json();

      if (!response.ok || !data.ok || !data.referenceCode) {
        setErrorMessage(translateValidationCode(data.errorCode || "serverError"));
        return;
      }

      setResult({
        referenceCode: data.referenceCode,
        emailDispatched: Boolean(data.emailDispatched),
      });
    } catch {
      setErrorMessage(tVal("serverError"));
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = () => {
    setResult(null);
    setFullName("");
    setEmail("");
    setMessage("");
    setPrivacyConsent(false);
    setErrorMessage(null);
    formStartedAtRef.current = Date.now() - 1000;
  };

  return (
    <div className="rounded-[26px] border-2 border-[#1A0B33] bg-white p-6 shadow-[8px_8px_0_#1A0B33] sm:p-8">
      <h2 className="text-2xl font-black tracking-tight text-[#1A0B33]">
        {t("form.title")}
      </h2>

      {/* Transparent Email Dispatch Notice */}
      <div className="mt-4 flex items-start gap-3 rounded-xl border border-[#E7DFF4] bg-[#F7F3FC] p-3.5 text-xs leading-relaxed text-[#7A6A96]">
        <Info
          className="mt-0.5 h-4 w-4 shrink-0 text-[#7C3AED]"
          aria-hidden="true"
        />
        <div>
          <p className="font-semibold text-[#221245]">
            {t("emailConfigNoticeTitle")}
          </p>
          <p className="mt-0.5">
            {!storageConfigured
              ? t("storageConfigMissingBody")
              : emailConfigured
                ? t("emailConfigReadyBody")
                : t("emailConfigMissingBody")}
          </p>
        </div>
      </div>

      {result ? (
        <div
          role="status"
          aria-live="polite"
          className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-6 text-emerald-950"
        >
          <div className="flex items-center gap-2.5">
            <CheckCircle2
              className="h-5 w-5 shrink-0 text-emerald-600"
              aria-hidden="true"
            />
            <h3 className="text-base font-semibold">
              {t("form.successTitle")}
            </h3>
          </div>
          <p className="mt-2.5 text-sm leading-relaxed text-emerald-900">
            {result.emailDispatched
              ? t("form.successSavedWithEmail", { ref: result.referenceCode })
              : t("form.successSavedNoEmail", { ref: result.referenceCode })}
          </p>
          <button
            type="button"
            onClick={handleReset}
            className="mt-5 inline-flex items-center rounded-xl bg-[#221245] px-4 py-2.5 text-xs font-medium text-white transition-colors hover:bg-slate-800"
          >
            {t("form.sendAnother")}
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
          {/* Honeypot field hidden from human users */}
          <div className="hidden" aria-hidden="true">
            <label htmlFor="contact-website-hp">Website</label>
            <input
              id="contact-website-hp"
              type="text"
              tabIndex={-1}
              autoComplete="off"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
            />
          </div>

          {errorMessage && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800"
            >
              <AlertCircle
                className="mt-0.5 h-4 w-4 shrink-0 text-red-600"
                aria-hidden="true"
              />
              <span>{errorMessage}</span>
            </div>
          )}

          <div>
            <label
              htmlFor="contact-full-name"
              className="block text-sm font-medium text-[#221245]"
            >
              {t("form.fullName")} <span className="text-[#7C3AED]">*</span>
            </label>
            <input
              id="contact-full-name"
              name="fullName"
              type="text"
              required
              autoComplete="name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder={t("form.fullNamePlaceholder")}
              className="mt-1.5 w-full rounded-xl border border-[#E7DFF4] bg-white px-4 py-3 text-sm text-[#221245] placeholder:text-slate-400 focus:border-[#7C3AED] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="contact-email"
              className="block text-sm font-medium text-[#221245]"
            >
              {t("form.email")} <span className="text-[#7C3AED]">*</span>
            </label>
            <input
              id="contact-email"
              name="email"
              type="email"
              required
              dir="ltr"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={t("form.emailPlaceholder")}
              className="mt-1.5 w-full rounded-xl border border-[#E7DFF4] bg-white px-4 py-3 text-sm text-[#221245] placeholder:text-slate-400 focus:border-[#7C3AED] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="contact-inquiry-type"
              className="block text-sm font-medium text-[#221245]"
            >
              {t("form.inquiryType")} <span className="text-[#7C3AED]">*</span>
            </label>
            <select
              id="contact-inquiry-type"
              name="inquiryType"
              value={inquiryType}
              onChange={(e) =>
                setInquiryType(
                  e.target.value as
                    | "training"
                    | "partnership"
                    | "speaking"
                    | "collaboration"
                    | "general"
                )
              }
              className="mt-1.5 w-full rounded-xl border border-[#E7DFF4] bg-white px-4 py-3 text-sm text-[#221245] focus:border-[#7C3AED] focus:outline-none"
            >
              <option value="training">{t("form.types.training")}</option>
              <option value="partnership">{t("form.types.partnership")}</option>
              <option value="speaking">{t("form.types.speaking")}</option>
              <option value="collaboration">
                {t("form.types.collaboration")}
              </option>
              <option value="general">{t("form.types.general")}</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="contact-message"
              className="block text-sm font-medium text-[#221245]"
            >
              {t("form.message")} <span className="text-[#7C3AED]">*</span>
            </label>
            <textarea
              id="contact-message"
              name="message"
              rows={5}
              required
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder={t("form.messagePlaceholder")}
              className="mt-1.5 w-full rounded-xl border border-[#E7DFF4] bg-white px-4 py-3 text-sm leading-relaxed text-[#221245] placeholder:text-slate-400 focus:border-[#7C3AED] focus:outline-none"
            />
          </div>

          <div className="flex items-start gap-3 rounded-xl border border-[#E7DFF4] bg-[#F7F3FC] p-4">
            <input
              id="contact-privacy-consent"
              type="checkbox"
              checked={privacyConsent}
              onChange={(e) => setPrivacyConsent(e.target.checked)}
              aria-describedby="contact-privacy-consent-copy"
              className="mt-0.5 h-4 w-4 shrink-0 rounded border-slate-300 text-[#7C3AED] focus:ring-[#7C3AED]"
            />
            <label
              id="contact-privacy-consent-copy"
              htmlFor="contact-privacy-consent"
              className="text-xs leading-relaxed text-[#5A4B7C]"
            >
              {t("form.privacyConsentBefore")}{" "}
              <Link href="/privacy" className="font-extrabold text-[#7C3AED] underline underline-offset-2">
                {t("form.privacyConsentLink")}
              </Link>
              {" "}{t("form.privacyConsentAfter")}
            </label>
          </div>

          <button
            type="submit"
            disabled={submitting || !storageConfigured}
            className="neo-btn-blue inline-flex w-full items-center justify-center gap-2 rounded-2xl px-6 py-4 text-sm font-extrabold disabled:cursor-not-allowed disabled:opacity-65"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                <span>{t("form.submitting")}</span>
              </>
            ) : (
              <>
                <Send className="h-4 w-4 rtl:-scale-x-100" aria-hidden="true" />
                <span>{t("form.submit")}</span>
              </>
            )}
          </button>
        </form>
      )}
    </div>
  );
}
