import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import {
  ArrowRight,
  Building2,
  Handshake,
  MessageSquare,
  Mic,
  Presentation,
} from "lucide-react";
import { Link } from "@/i18n/routing";
import { ContactForm } from "@/components/forms/contact-form";
import { getTrainingProgramBySlug } from "@/content/training/programs";
import { isEmailDispatchConfigured } from "@/lib/email/send-inquiry";
import { isInquiryStorageConfigured } from "@/lib/persistence/supabase";
import { buildLocalizedMetadata } from "@/lib/seo/metadata";
import type { SupportedLocale } from "@/types";

export const dynamic = "force-dynamic";

type ContactPageProps = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ type?: string; program?: string }>;
};

const VALID_TYPES = [
  "training",
  "partnership",
  "speaking",
  "collaboration",
  "general",
] as const;

export async function generateMetadata({
  params,
}: ContactPageProps): Promise<Metadata> {
  const { locale } = await params;
  const typedLocale = locale as SupportedLocale;
  const t = await getTranslations({
    locale: typedLocale,
    namespace: "metadata",
  });

  return buildLocalizedMetadata({
    locale: typedLocale,
    pathname: "/contact",
    title: t("contactTitle"),
    description: t("contactDescription"),
  });
}

export default async function ContactPage({
  params,
  searchParams,
}: ContactPageProps) {
  const { locale } = await params;
  const { type, program } = await searchParams;
  const typedLocale = locale as SupportedLocale;
  setRequestLocale(typedLocale);

  const t = await getTranslations("contact");
  const emailConfigured = isEmailDispatchConfigured();
  const storageConfigured = isInquiryStorageConfigured();

  const initialType =
    type && (VALID_TYPES as readonly string[]).includes(type)
      ? (type as (typeof VALID_TYPES)[number])
      : "training";

  const matchedProgram = program
    ? getTrainingProgramBySlug(typedLocale, program)
    : undefined;

  const collaborationChannels = [
    {
      icon: Presentation,
      title: t("channels.training.title"),
      desc: t("channels.training.desc"),
    },
    {
      icon: Building2,
      title: t("channels.partnership.title"),
      desc: t("channels.partnership.desc"),
    },
    {
      icon: Mic,
      title: t("channels.speaking.title"),
      desc: t("channels.speaking.desc"),
    },
    {
      icon: Handshake,
      title: t("channels.collaboration.title"),
      desc: t("channels.collaboration.desc"),
    },
    {
      icon: MessageSquare,
      title: t("channels.general.title"),
      desc: t("channels.general.desc"),
    },
  ];

  return (
    <>
      <section className="bg-grid-paper border-b-2 border-[#1A0B33] py-16 sm:py-22">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
          <span className="eyebrow-tag">{t("eyebrow")}</span>
          <h1 className="mt-4 text-4xl leading-[1.35] font-black tracking-tight text-[#1A0B33] sm:text-5xl">
            {t("title")}
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed font-semibold text-[#5A4B7C] sm:text-lg">
            {t("subtitle")}
          </p>
        </div>
      </section>

      <section className="bg-grid-paper-soft py-16 sm:py-22">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-start">
            {/* Collaboration Pathways Column */}
            <div className="space-y-6 lg:col-span-5">
              <h2 className="text-xl font-black tracking-tight text-[#1A0B33]">
                {t("channelsTitle")}
              </h2>

              <div className="space-y-3.5">
                {collaborationChannels.map((channel) => {
                  const Icon = channel.icon;
                  return (
                    <div
                      key={channel.title}
                      className="flex items-start gap-3.5 rounded-[20px] border-2 border-[#E7DFF4] bg-white p-4 transition-colors hover:border-[#1A0B33]"
                    >
                      <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#7C3AED] text-white">
                        <Icon className="h-4 w-4" aria-hidden="true" />
                      </div>
                      <div>
                        <h3 className="text-sm font-black text-[#1A0B33]">
                          {channel.title}
                        </h3>
                        <p className="mt-1 text-xs leading-relaxed font-semibold text-[#7A6A96]">
                          {channel.desc}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Institutional Shortcut Card */}
              <div className="rounded-[24px] border-2 border-[#1A0B33] bg-[#1A0B33] p-6 text-white shadow-[6px_6px_0_#7C3AED]">
                <p className="text-sm font-extrabold text-white">
                  {t("institutionSwitchPrompt")}
                </p>
                <Link
                  href="/institutions#inquiry"
                  className="mt-3 inline-flex items-center gap-2 text-sm font-black text-[#C4B5FD] transition-colors hover:text-white"
                >
                  <span>{t("institutionSwitchCta")}</span>
                  <ArrowRight
                    className="h-4 w-4 rtl:rotate-180"
                    aria-hidden="true"
                  />
                </Link>
              </div>
            </div>

            {/* Contact Form Column */}
            <div className="lg:col-span-7">
              <ContactForm
                key={`${initialType}-${matchedProgram?.slug ?? "none"}`}
                initialType={initialType}
                initialProgramTitle={matchedProgram?.title}
                emailConfigured={emailConfigured}
                storageConfigured={storageConfigured}
              />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
