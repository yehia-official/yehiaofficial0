import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import {
  ArrowRight,
  CheckCircle2,
  Globe2,
  MapPin,
  ShieldCheck,
  Workflow,
} from "lucide-react";
import { Link } from "@/i18n/routing";
import { Reveal } from "@/components/ui/reveal";
import {
  StaggerGrid,
  StaggerItem,
  TiltCard,
} from "@/components/ui/motion-primitives";
import { InstitutionalInquiryForm } from "@/components/forms/institutional-inquiry-form";
import { FaqSection } from "@/components/audience/faq-section";
import { institutionsPageContent } from "@/content/audience/pages-data";
import { getTrainingPrograms } from "@/content/training/programs";
import { isEmailDispatchConfigured } from "@/lib/email/send-inquiry";
import { isInquiryStorageConfigured } from "@/lib/persistence/supabase";
import { buildLocalizedMetadata } from "@/lib/seo/metadata";
import type { SupportedLocale } from "@/types";

export const dynamic = "force-dynamic";

type InstitutionsPageProps = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({
  params,
}: InstitutionsPageProps): Promise<Metadata> {
  const { locale } = await params;
  const typedLocale = locale as SupportedLocale;
  const t = await getTranslations({
    locale: typedLocale,
    namespace: "metadata",
  });

  return buildLocalizedMetadata({
    locale: typedLocale,
    pathname: "/institutions",
    title: t("institutionsTitle"),
    description: t("institutionsDescription"),
  });
}

export default async function InstitutionsPage({
  params,
}: InstitutionsPageProps) {
  const { locale } = await params;
  const typedLocale = locale as SupportedLocale;
  setRequestLocale(typedLocale);

  const copy = institutionsPageContent[typedLocale];
  const allPrograms = getTrainingPrograms(typedLocale).map((p) => ({
    slug: p.slug,
    title: p.title,
  }));
  const emailConfigured = isEmailDispatchConfigured();
  const storageConfigured = isInquiryStorageConfigured();

  return (
    <>
      {/* 1. Studio Grid Hero */}
      <section className="bg-grid-paper border-b-2 border-[#1A0B33] py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="max-w-3xl">
              <span className="eyebrow-tag">{copy.eyebrow}</span>
              <h1 className="mt-4 text-4xl leading-[1.35] font-black tracking-tight text-[#1A0B33] sm:text-5xl">
                {copy.title}
              </h1>
              <p className="mt-5 text-base leading-[1.95] font-semibold text-[#5A4B7C] sm:text-lg">
                {copy.subtitle}
              </p>

              <div className="mt-8 flex flex-wrap gap-3.5">
                <a
                  href="#inquiry"
                  className="neo-btn-blue inline-flex items-center justify-center gap-2 rounded-2xl px-7 py-4 text-sm font-extrabold"
                >
                  <span>{copy.primaryCta}</span>
                  <ArrowRight
                    className="h-4 w-4 rtl:rotate-180"
                    aria-hidden="true"
                  />
                </a>
                <Link
                  href="/training"
                  className="neo-btn-ghost inline-flex items-center justify-center gap-2 rounded-2xl px-7 py-4 text-sm font-extrabold"
                >
                  <span>{copy.secondaryCta}</span>
                </Link>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 2 & 3. Why AI Training Matters + Target Organizations */}
      <section className="bg-white py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <span className="eyebrow-tag">WHY NOW</span>
              <h2 className="mt-3 text-3xl leading-[1.38] font-black tracking-tight text-[#1A0B33]">
                {copy.whyItMattersTitle}
              </h2>
              <div className="mt-5 space-y-4 text-base leading-[1.95] font-semibold text-[#5A4B7C]">
                {copy.whyItMattersParagraphs.map((p) => (
                  <p key={p}>{p}</p>
                ))}
              </div>
            </div>

            <div className="lg:col-span-7">
              <h3 className="text-xl font-black text-[#1A0B33]">
                {copy.targetOrgsTitle}
              </h3>
              <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2">
                {copy.targetOrgs.map((org, idx) => (
                  <div key={org.title} className="neo-card p-6">
                    <span
                      dir="ltr"
                      className="text-2xl font-black text-[#7C3AED]"
                    >
                      0{idx + 1}
                    </span>
                    <h4 className="mt-2 text-lg font-black text-[#1A0B33]">
                      {org.title}
                    </h4>
                    <p className="mt-1.5 text-sm leading-relaxed font-semibold text-[#7A6A96]">
                      {org.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4 & 5. Available Training Solutions + Delivery Options */}
      <section className="bg-grid-paper-soft border-y border-[#E7DFF4] py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <span className="eyebrow-tag">SOLUTIONS</span>
            <h2 className="mt-3 text-3xl font-black tracking-tight text-[#1A0B33] sm:text-4xl">
              {copy.solutionsTitle}
            </h2>
          </div>

          <StaggerGrid className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {copy.solutions.map((solution) => (
              <StaggerItem key={solution.title} className="h-full">
                <TiltCard maxTilt={5} className="h-full rounded-[22px]">
                  <div className="h-full rounded-[22px] border-2 border-[#E7DFF4] bg-white p-7 transition-all hover:border-[#1A0B33] hover:shadow-[6px_6px_0_#1A0B33]">
                    <CheckCircle2
                      className="h-5 w-5 text-[#7C3AED]"
                      aria-hidden="true"
                    />
                    <h3 className="mt-4 text-lg font-black text-[#1A0B33]">
                      {solution.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed font-semibold text-[#7A6A96]">
                      {solution.description}
                    </p>
                  </div>
                </TiltCard>
              </StaggerItem>
            ))}
          </StaggerGrid>

          {/* Delivery Options */}
          <div className="mt-16">
            <h3 className="text-center text-2xl font-black tracking-tight text-[#1A0B33]">
              {copy.deliveryTitle}
            </h3>
            <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
              {copy.deliveryOptions.map((opt, idx) => {
                const Icon =
                  idx === 0 ? MapPin : idx === 1 ? Globe2 : Workflow;
                return (
                  <div key={opt.title} className="neo-card p-6">
                    <div className="grid h-11 w-11 place-items-center rounded-xl bg-[#7C3AED] text-white">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <h4 className="mt-4 text-lg font-black text-[#1A0B33]">
                      {opt.title}
                    </h4>
                    <p className="mt-1.5 text-sm leading-relaxed font-semibold text-[#7A6A96]">
                      {opt.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 6 & 7. Partnership Process & Experience */}
      <section className="bg-editorial-dark-grid border-b-2 border-[#1A0B33] py-20 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <span className="eyebrow-tag-light">PARTNERSHIP PROCESS</span>
            <h2 className="mt-3 text-3xl font-black tracking-tight text-white sm:text-4xl">
              {copy.processTitle}
            </h2>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {copy.processSteps.map((s) => (
              <div
                key={s.step}
                className="rounded-[24px] border-2 border-slate-800 bg-[#221245] p-6 transition-colors hover:border-[#7C3AED]"
              >
                <span
                  dir="ltr"
                  className="text-3xl font-black text-[#C4B5FD]"
                >
                  {s.step}
                </span>
                <h3 className="mt-3 text-lg font-black text-white">
                  {s.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed font-medium text-slate-300">
                  {s.description}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-12 rounded-[24px] border-2 border-slate-800 bg-[#221245] p-6 sm:p-8">
            <div className="flex items-start gap-3">
              <ShieldCheck
                className="mt-0.5 h-5 w-5 shrink-0 text-[#C4B5FD]"
                aria-hidden="true"
              />
              <div>
                <h3 className="text-base font-black text-white">
                  {copy.experienceNote.title}
                </h3>
                <p className="mt-2 max-w-4xl text-sm leading-relaxed font-medium text-slate-300">
                  {copy.experienceNote.description}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 8. Institutional Inquiry Form */}
      <section id="inquiry" className="bg-white py-20 sm:py-24">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <InstitutionalInquiryForm
            availablePrograms={allPrograms}
            emailConfigured={emailConfigured}
            storageConfigured={storageConfigured}
          />
        </div>
      </section>

      {/* 9. FAQ */}
      <FaqSection items={copy.faqs} />
    </>
  );
}
