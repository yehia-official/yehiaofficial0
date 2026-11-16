import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Cpu, Users } from "lucide-react";
import { PortraitFrame } from "@/components/ui/portrait-frame";
import { Reveal } from "@/components/ui/reveal";
import {
  StaggerGrid,
  StaggerItem,
  TiltCard,
} from "@/components/ui/motion-primitives";
import { FinalCtaSection } from "@/components/home/final-cta-section";
import { aboutPageContent } from "@/content/audience/pages-data";
import { siteConfig } from "@/content/profile/site-config";
import {
  communityInitiatives,
  selectedProjects,
} from "@/content/profile/impact";
import {
  buildLocalizedMetadata,
  buildPersonJsonLd,
} from "@/lib/seo/metadata";
import type { SupportedLocale } from "@/types";

type AboutPageProps = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({
  params,
}: AboutPageProps): Promise<Metadata> {
  const { locale } = await params;
  const typedLocale = locale as SupportedLocale;
  const t = await getTranslations({
    locale: typedLocale,
    namespace: "metadata",
  });

  return buildLocalizedMetadata({
    locale: typedLocale,
    pathname: "/about",
    title: t("aboutTitle"),
    description: t("aboutDescription"),
  });
}

export default async function AboutPage({ params }: AboutPageProps) {
  const { locale } = await params;
  const typedLocale = locale as SupportedLocale;
  setRequestLocale(typedLocale);

  const tAboutPage = await getTranslations("aboutPage");
  const copy = aboutPageContent[typedLocale];
  const personJsonLd = buildPersonJsonLd(typedLocale);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }}
      />

      {/* 1. Studio Grid Hero & Who I Am */}
      <section className="bg-grid-paper border-b-2 border-[#1A0B33] py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <Reveal>
                <span className="eyebrow-tag">ABOUT YEHIA</span>
                <h1 className="mt-4 text-4xl leading-[1.35] font-black tracking-tight text-[#1A0B33] sm:text-5xl">
                  {copy.title}
                </h1>
                <p className="mt-5 text-base leading-relaxed font-bold text-[#7C3AED] sm:text-lg">
                  {copy.lead}
                </p>

                <div className="mt-7 space-y-4 rounded-[24px] border-2 border-[#1A0B33] bg-white p-6 shadow-[6px_6px_0_#1A0B33] sm:p-8">
                  <h2 className="text-xl font-black text-[#1A0B33]">
                    {copy.whoIAm.title}
                  </h2>
                  {copy.whoIAm.paragraphs.map((p) => (
                    <p
                      key={p}
                      className="text-sm leading-[1.95] font-semibold text-[#5A4B7C] sm:text-base"
                    >
                      {p}
                    </p>
                  ))}
                </div>
              </Reveal>
            </div>

            <div className="lg:col-span-5">
              <PortraitFrame
                imagePath={siteConfig.portraits.aboutPortraitPath}
                alt={siteConfig.personName[typedLocale]}
                locale={typedLocale}
                mode="about"
                priority
              />
            </div>
          </div>
        </div>
      </section>

      {/* 2 & 3. My Journey + Why AI in Education */}
      <section className="bg-white py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
            <div className="neo-card p-7 sm:p-9">
              <span
                dir="ltr"
                className="inline-block rounded-full bg-violet-50 px-3 py-1 text-xs font-black text-[#7C3AED]"
              >
                • 01 / JOURNEY
              </span>
              <h2 className="mt-4 text-2xl font-black tracking-tight text-[#1A0B33]">
                {copy.myJourney.title}
              </h2>
              <div className="mt-4 space-y-4 text-sm leading-[1.95] font-semibold text-[#5A4B7C] sm:text-base">
                {copy.myJourney.paragraphs.map((p) => (
                  <p key={p}>{p}</p>
                ))}
              </div>
            </div>

            <div className="rounded-[22px] border-2 border-[#1A0B33] bg-[#1A0B33] p-7 text-white shadow-[6px_6px_0_#7C3AED] sm:p-9">
              <span
                dir="ltr"
                className="inline-block rounded-full bg-white/10 px-3 py-1 text-xs font-black text-[#C4B5FD]"
              >
                • 02 / MISSION
              </span>
              <h2 className="mt-4 text-2xl font-black tracking-tight text-white">
                {copy.whyAiInEducation.title}
              </h2>
              <div className="mt-4 space-y-4 text-sm leading-[1.95] font-medium text-slate-300 sm:text-base">
                {copy.whyAiInEducation.paragraphs.map((p) => (
                  <p key={p}>{p}</p>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. What I Do */}
      <section className="bg-grid-paper-soft border-y border-[#E7DFF4] py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <span className="eyebrow-tag">EXPERTISE</span>
            <h2 className="mt-3 text-3xl font-black tracking-tight text-[#1A0B33] sm:text-4xl">
              {copy.whatIDo.title}
            </h2>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {copy.whatIDo.pillars.map((pillar, idx) => (
              <div key={pillar.title} className="neo-card p-6">
                <span
                  dir="ltr"
                  className="text-3xl font-black text-[#7C3AED]"
                >
                  0{idx + 1}
                </span>
                <h3 className="mt-3 text-lg font-black text-[#1A0B33]">
                  {pillar.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed font-semibold text-[#7A6A96]">
                  {pillar.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Selected Projects */}
      <section className="bg-white py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <span className="eyebrow-tag">SELECTED BUILDS</span>
            <h2 className="mt-3 text-3xl font-black tracking-tight text-[#1A0B33] sm:text-4xl">
              {tAboutPage("projectsTitle")}
            </h2>
            <p className="mt-3 text-base font-semibold text-[#7A6A96]">
              {tAboutPage("projectsSubtitle")}
            </p>
          </div>

          <StaggerGrid className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2">
            {selectedProjects.map((project, idx) => (
              <StaggerItem key={project.id} className="h-full">
                <TiltCard maxTilt={5} className="h-full rounded-[24px]">
                  <div className="group flex h-full flex-col justify-between rounded-[24px] border-2 border-[#E7DFF4] bg-white p-7 transition-all duration-300 hover:border-[#1A0B33] hover:shadow-[6px_6px_0_#1A0B33]">
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="rounded-full bg-violet-50 px-3 py-1 text-xs font-extrabold text-[#7C3AED]">
                      {project.category[typedLocale]}
                    </span>
                    <span
                      dir="ltr"
                      className="inline-flex items-center gap-1.5 text-xs font-black text-slate-400"
                    >
                      <Cpu className="h-4 w-4 text-[#7C3AED]" aria-hidden="true" />
                      0{idx + 1}
                    </span>
                  </div>
                  <h3
                    dir="ltr"
                    className="mt-4 text-2xl font-black tracking-tight text-[#1A0B33] rtl:text-right"
                  >
                    {project.name}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed font-semibold text-[#7A6A96]">
                    {project.summary[typedLocale]}
                  </p>
                </div>

                <div className="mt-6 flex flex-wrap gap-2 border-t border-dashed border-[#E7DFF4] pt-4">
                  {project.focusAreas[typedLocale].map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full border border-[#1A0B33] bg-[#F7F3FC] px-3 py-1 text-xs font-extrabold text-[#1A0B33]"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
                  </div>
                </TiltCard>
              </StaggerItem>
            ))}
          </StaggerGrid>
        </div>
      </section>

      {/* 6 & 7. Communities & Teaching Philosophy */}
      <section className="bg-editorial-dark-grid border-y-2 border-[#1A0B33] py-20 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <span className="eyebrow-tag-light">COMMUNITY</span>
              <h2 className="mt-3 text-2xl font-black tracking-tight text-white sm:text-3xl">
                {tAboutPage("communitiesTitle")}
              </h2>

              <div className="mt-6 space-y-4">
                {communityInitiatives.map((community) => (
                  <div
                    key={community.id}
                    className="rounded-[24px] border-2 border-slate-800 bg-[#221245] p-6"
                  >
                    <div className="flex items-center gap-2.5 text-[#C4B5FD]">
                      <Users className="h-4 w-4" aria-hidden="true" />
                      <span className="text-xs font-extrabold">
                        {community.roleContext[typedLocale]}
                      </span>
                    </div>
                    <h3 className="mt-2.5 text-xl font-black text-white">
                      {community.name[typedLocale]}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed font-medium text-slate-300">
                      {community.summary[typedLocale]}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-7">
              <span className="eyebrow-tag-light">PHILOSOPHY</span>
              <h2 className="mt-3 text-2xl font-black tracking-tight text-white sm:text-3xl">
                {copy.philosophy.title}
              </h2>
              <div className="mt-6 space-y-4">
                {copy.philosophy.principles.map((item, idx) => (
                  <div
                    key={item.title}
                    className="rounded-[24px] border-2 border-slate-800 bg-[#221245] p-6 transition-colors hover:border-[#7C3AED]"
                  >
                    <span
                      dir="ltr"
                      className="text-sm font-black text-[#C4B5FD]"
                    >
                      0{idx + 1}
                    </span>
                    <h3 className="mt-1.5 text-lg font-black text-white">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed font-medium text-slate-300">
                      {item.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <FinalCtaSection />
    </>
  );
}
