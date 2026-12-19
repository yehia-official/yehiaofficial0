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
import { institutionalInquirySchema } from "@/lib/validation/inquiry";
import { Link } from "@/i18n/routing";
import { cn } from "@/lib/utils";
import type { SupportedLocale } from "@/types";

type InstitutionalInquiryFormProps = {
  availablePrograms: Array<{ slug: string; title: string }>;
  emailConfigured: boolean;
  storageConfigured: boolean;
};

type SubmissionResult = {
  referenceCode: string;
  emailDispatched: boolean;
};

export function InstitutionalInquiryForm({
  availablePrograms,
  emailConfigured,
  storageConfigured,
}: InstitutionalInquiryFormProps) {
  const locale = useLocale() as SupportedLocale;
  const t = useTranslations("institutionForm");
  const tContact = useTranslations("contact");
  const tVal = useTranslations("validation");

  const [institutionName, setInstitutionName] = useState("");
  const [contactPerson, setContactPerson] = useState("");
  const [email, setEmail] = useState("");
  const [institutionType, setInstitutionType] = useState<
    "university" | "school" | "academy" | "training_center" | "student_org"
  >("university");
  const [targetAudience, setTargetAudience] = useState<
    "students" | "faculty" | "mixed" | "staff"
  >("mixed");
  const [estimatedParticipants, setEstimatedParticipants] = useState("");
  const [trainingInterests, setTrainingInterests] = useState<string[]>([]);
  const [preferredDelivery, setPreferredDelivery] = useState<
    "in_person" | "online" | "hybrid" | "flexible"
  >("in_person");
  const [preferredDate, setPreferredDate] = useState("");
  const [additionalRequirements, setAdditionalRequirements] = useState("");
  const [privacyConsent, setPrivacyConsent] = useState(false);
  const [website, setWebsite] = useState("");
  const formStartedAtRef = useRef<number | undefined>(undefined);

  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [result, setResult] = useState<SubmissionResult | null>(null);

  useEffect(() => {
    formStartedAtRef.current = Date.now() - 1000;
  }, []);

  const toggleInterest = (title: string) => {
    setTrainingInterests((prev) =>
      prev.includes(title)
        ? prev.filter((item) => item !== title)
        : [...prev, title]
    );
  };

  const translateValidationCode = (code: string): string => {
    const knownCodes = [
      "institutionMin",
      "contactPersonMin",
      "emailInvalid",
      "participantsMin",
      "interestsMin",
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
      kind: "institution" as const,
      locale,
      institutionName,
      contactPerson,
      email,
      institutionType,
      targetAudience,
      estimatedParticipants,
      trainingInterests,
      preferredDelivery,
      preferredDate,
      additionalRequirements,
      privacyConsent,
      website,
      formStartedAt: formStartedAtRef.current,
    };

    const parsed = institutionalInquirySchema.safeParse(payload);
    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0];
      setErrorMessage(
        translateValidationCode(firstIssue?.message || "serverError")
      );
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

      if (
        !response.ok ||
        !data.ok ||
        !data.referenceCode
      ) {
        setErrorMessage(
          translateValidationCode(data.errorCode || "serverError")
        );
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
    setInstitutionName("");
    setContactPerson("");
    setEmail("");
    setEstimatedParticipants("");
    setTrainingInterests([]);
    setPreferredDate("");
    setAdditionalRequirements("");
    setPrivacyConsent(false);
    setErrorMessage(null);
    formStartedAtRef.current = Date.now() - 1000;
  };

  return (
    <div className="rounded-[28px] border-2 border-[#1A0B33] bg-white p-6 shadow-[8px_8px_0_#1A0B33] sm:p-10">
      <span className="eyebrow-tag">{t("eyebrow")}</span>
      <h2 className="mt-3 text-2xl font-black tracking-tight text-[#1A0B33] sm:text-3xl">
        {t("title")}
      </h2>
      <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#7A6A96]">
        {t("subtitle")}
      </p>

      {/* Transparent Email Dispatch Notice */}
      <div className="mt-5 flex items-start gap-3 rounded-xl border border-[#E7DFF4] bg-[#F7F3FC] p-3.5 text-xs leading-relaxed text-[#7A6A96]">
        <Info
          className="mt-0.5 h-4 w-4 shrink-0 text-[#7C3AED]"
          aria-hidden="true"
        />
        <div>
          <p className="font-semibold text-[#221245]">
            {tContact("emailConfigNoticeTitle")}
          </p>
          <p className="mt-0.5">
            {!storageConfigured
              ? tContact("storageConfigMissingBody")
              : emailConfigured
                ? tContact("emailConfigReadyBody")
                : tContact("emailConfigMissingBody")}
          </p>
        </div>
      </div>

      {result ? (
        <div
          role="status"
          aria-live="polite"
          className="mt-8 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-6 text-emerald-950"
        >
          <div className="flex items-center gap-2.5">
            <CheckCircle2
              className="h-5 w-5 shrink-0 text-emerald-600"
              aria-hidden="true"
            />
            <h3 className="text-base font-semibold">{t("successTitle")}</h3>
          </div>
          <p className="mt-2.5 text-sm leading-relaxed text-emerald-900">
            {result.emailDispatched
              ? t("successSavedWithEmail", { ref: result.referenceCode })
              : t("successSavedNoEmail", { ref: result.referenceCode })}
          </p>
          <button
            type="button"
            onClick={handleReset}
            className="mt-5 inline-flex items-center rounded-xl bg-[#221245] px-4 py-2.5 text-xs font-medium text-white transition-colors hover:bg-slate-800"
          >
            {t("resetButton")}
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="mt-8 space-y-6">
          <div className="hidden" aria-hidden="true">
            <label htmlFor="inst-website-hp">Website</label>
            <input
              id="inst-website-hp"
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

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label
                htmlFor="inst-name"
                className="block text-sm font-medium text-[#221245]"
              >
                {t("institutionName")} <span className="text-[#7C3AED]">*</span>
              </label>
              <input
                id="inst-name"
                type="text"
                required
                value={institutionName}
                onChange={(e) => setInstitutionName(e.target.value)}
                placeholder={t("institutionNamePlaceholder")}
                className="mt-1.5 w-full rounded-xl border border-[#E7DFF4] bg-white px-4 py-3 text-sm text-[#221245] placeholder:text-slate-400 focus:border-[#7C3AED] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="inst-contact-person"
                className="block text-sm font-medium text-[#221245]"
              >
                {t("contactPerson")} <span className="text-[#7C3AED]">*</span>
              </label>
              <input
                id="inst-contact-person"
                type="text"
                required
                value={contactPerson}
                onChange={(e) => setContactPerson(e.target.value)}
                placeholder={t("contactPersonPlaceholder")}
                className="mt-1.5 w-full rounded-xl border border-[#E7DFF4] bg-white px-4 py-3 text-sm text-[#221245] placeholder:text-slate-400 focus:border-[#7C3AED] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="inst-email"
                className="block text-sm font-medium text-[#221245]"
              >
                {t("email")} <span className="text-[#7C3AED]">*</span>
              </label>
              <input
                id="inst-email"
                type="email"
                required
                dir="ltr"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={t("emailPlaceholder")}
                className="mt-1.5 w-full rounded-xl border border-[#E7DFF4] bg-white px-4 py-3 text-sm text-[#221245] placeholder:text-slate-400 focus:border-[#7C3AED] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="inst-type"
                className="block text-sm font-medium text-[#221245]"
              >
                {t("institutionType")} <span className="text-[#7C3AED]">*</span>
              </label>
              <select
                id="inst-type"
                value={institutionType}
                onChange={(e) =>
                  setInstitutionType(
                    e.target.value as
                      | "university"
                      | "school"
                      | "academy"
                      | "training_center"
                      | "student_org"
                  )
                }
                className="mt-1.5 w-full rounded-xl border border-[#E7DFF4] bg-white px-4 py-3 text-sm text-[#221245] focus:border-[#7C3AED] focus:outline-none"
              >
                <option value="university">{t("types.university")}</option>
                <option value="school">{t("types.school")}</option>
                <option value="academy">{t("types.academy")}</option>
                <option value="training_center">
                  {t("types.training_center")}
                </option>
                <option value="student_org">{t("types.student_org")}</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="inst-audience"
                className="block text-sm font-medium text-[#221245]"
              >
                {t("targetAudience")} <span className="text-[#7C3AED]">*</span>
              </label>
              <select
                id="inst-audience"
                value={targetAudience}
                onChange={(e) =>
                  setTargetAudience(
                    e.target.value as "students" | "faculty" | "mixed" | "staff"
                  )
                }
                className="mt-1.5 w-full rounded-xl border border-[#E7DFF4] bg-white px-4 py-3 text-sm text-[#221245] focus:border-[#7C3AED] focus:outline-none"
              >
                <option value="students">{t("audiences.students")}</option>
                <option value="faculty">{t("audiences.faculty")}</option>
                <option value="mixed">{t("audiences.mixed")}</option>
                <option value="staff">{t("audiences.staff")}</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="inst-participants"
                className="block text-sm font-medium text-[#221245]"
              >
                {t("participants")} <span className="text-[#7C3AED]">*</span>
              </label>
              <input
                id="inst-participants"
                type="text"
                required
                value={estimatedParticipants}
                onChange={(e) => setEstimatedParticipants(e.target.value)}
                placeholder={t("participantsPlaceholder")}
                className="mt-1.5 w-full rounded-xl border border-[#E7DFF4] bg-white px-4 py-3 text-sm text-[#221245] placeholder:text-slate-400 focus:border-[#7C3AED] focus:outline-none"
              />
            </div>
          </div>

          {/* Training Interests Multi-Select */}
          <fieldset>
            <legend className="block text-sm font-medium text-[#221245]">
              {t("interests")} <span className="text-[#7C3AED]">*</span>
            </legend>
            <div className="mt-2.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {availablePrograms.map((prog) => {
                const selected = trainingInterests.includes(prog.title);
                return (
                  <label
                    key={prog.slug}
                    className={cn(
                      "flex cursor-pointer items-center gap-3 rounded-xl border px-3.5 py-3 text-sm transition-colors",
                      selected
                        ? "border-[#7C3AED] bg-violet-50/60 font-medium text-[#221245]"
                        : "border-[#E7DFF4] bg-[#F7F3FC]/60 text-slate-700 hover:border-slate-300"
                    )}
                  >
                    <input
                      type="checkbox"
                      checked={selected}
                      onChange={() => toggleInterest(prog.title)}
                      className="h-4 w-4 rounded border-slate-300 text-[#7C3AED] focus:ring-[#7C3AED]"
                    />
                    <span>{prog.title}</span>
                  </label>
                );
              })}
            </div>
          </fieldset>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label
                htmlFor="inst-delivery"
                className="block text-sm font-medium text-[#221245]"
              >
                {t("delivery")} <span className="text-[#7C3AED]">*</span>
              </label>
              <select
                id="inst-delivery"
                value={preferredDelivery}
                onChange={(e) =>
                  setPreferredDelivery(
                    e.target.value as
                      | "in_person"
                      | "online"
                      | "hybrid"
                      | "flexible"
                  )
                }
                className="mt-1.5 w-full rounded-xl border border-[#E7DFF4] bg-white px-4 py-3 text-sm text-[#221245] focus:border-[#7C3AED] focus:outline-none"
              >
                <option value="in_person">{t("deliveries.in_person")}</option>
                <option value="online">{t("deliveries.online")}</option>
                <option value="hybrid">{t("deliveries.hybrid")}</option>
                <option value="flexible">{t("deliveries.flexible")}</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="inst-preferred-date"
                className="block text-sm font-medium text-[#221245]"
              >
                {t("preferredDate")}
              </label>
              <input
                id="inst-preferred-date"
                type="text"
                value={preferredDate}
                onChange={(e) => setPreferredDate(e.target.value)}
                placeholder={t("preferredDatePlaceholder")}
                className="mt-1.5 w-full rounded-xl border border-[#E7DFF4] bg-white px-4 py-3 text-sm text-[#221245] placeholder:text-slate-400 focus:border-[#7C3AED] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="inst-requirements"
              className="block text-sm font-medium text-[#221245]"
            >
              {t("requirements")} <span className="text-[#7C3AED]">*</span>
            </label>
            <textarea
              id="inst-requirements"
              rows={4}
              required
              value={additionalRequirements}
              onChange={(e) => setAdditionalRequirements(e.target.value)}
              placeholder={t("requirementsPlaceholder")}
              className="mt-1.5 w-full rounded-xl border border-[#E7DFF4] bg-white px-4 py-3 text-sm leading-relaxed text-[#221245] placeholder:text-slate-400 focus:border-[#7C3AED] focus:outline-none"
            />
          </div>

          <div className="flex items-start gap-3 rounded-xl border border-[#E7DFF4] bg-[#F7F3FC] p-4">
            <input
              id="institution-privacy-consent"
              type="checkbox"
              checked={privacyConsent}
              onChange={(e) => setPrivacyConsent(e.target.checked)}
              aria-describedby="institution-privacy-consent-copy"
              className="mt-0.5 h-4 w-4 shrink-0 rounded border-slate-300 text-[#7C3AED] focus:ring-[#7C3AED]"
            />
            <label
              id="institution-privacy-consent-copy"
              htmlFor="institution-privacy-consent"
              className="text-xs leading-relaxed text-[#5A4B7C]"
            >
              {t("privacyConsentBefore")}{" "}
              <Link href="/privacy" className="font-extrabold text-[#7C3AED] underline underline-offset-2">
                {t("privacyConsentLink")}
              </Link>
              {" "}{t("privacyConsentAfter")}
            </label>
          </div>

          <button
            type="submit"
            disabled={submitting || !storageConfigured}
            className="neo-btn-blue inline-flex w-full items-center justify-center gap-2 rounded-2xl px-7 py-4 text-sm font-extrabold disabled:cursor-not-allowed disabled:opacity-65 sm:w-auto"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                <span>{t("submitting")}</span>
              </>
            ) : (
              <>
                <Send className="h-4 w-4 rtl:-scale-x-100" aria-hidden="true" />
                <span>{t("submit")}</span>
              </>
            )}
          </button>
        </form>
      )}
    </div>
  );
}
