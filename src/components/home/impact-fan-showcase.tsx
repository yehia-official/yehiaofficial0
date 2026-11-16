"use client";

import { useState } from "react";
import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, ShieldCheck, Sparkles, Cpu } from "lucide-react";
import { Link } from "@/i18n/routing";
import { TiltCard } from "@/components/ui/motion-primitives";
import type {
  ImpactGalleryItem,
  SelectedProject,
  SupportedLocale,
  VerifiedTestimonial,
} from "@/types";

type ImpactFanShowcaseProps = {
  locale: SupportedLocale;
  title: string;
  description: string;
  noTestimonialsTitle: string;
  noTestimonialsBody: string;
  shareFeedbackCta: string;
  galleryItems: ImpactGalleryItem[];
  projects: SelectedProject[];
  testimonials: VerifiedTestimonial[];
};

const FAN_ANGLES = [-4.5, -1.5, 1.5, 4.5];
const PROJECT_THEMES = [
  "bg-[#7C3AED] text-white border-white",
  "bg-white text-[#1A0B33] border-[#7C3AED]",
  "bg-[#221245] text-white border-[#C4B5FD]",
  "bg-white text-[#1A0B33] border-[#1A0B33]",
];

export function ImpactFanShowcase({
  locale,
  title,
  description,
  noTestimonialsTitle,
  noTestimonialsBody,
  shareFeedbackCta,
  galleryItems,
  projects,
  testimonials,
}: ImpactFanShowcaseProps) {
  const isAr = locale === "ar";
  const prefersReducedMotion = useReducedMotion();
  const [focusedProject, setFocusedProject] = useState<string | null>(null);

  const liveTestimonials = testimonials.filter((t) => t.verified);

  return (
    <section className="bg-editorial-dark-grid overflow-hidden border-y-[3px] border-[#1A0B33] py-20 text-white sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Heading */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ type: "spring", stiffness: 200, damping: 22 }}
          className="mx-auto max-w-2xl text-center"
        >
          <span className="eyebrow-tag-light">EXPERIENCE & IMPACT</span>
          <h2 className="mt-3 text-3xl leading-[1.4] font-black tracking-tight text-white sm:text-5xl">
            {title}
          </h2>
          <p className="mt-4 text-base font-medium text-slate-300 sm:text-lg">
            {description}
          </p>
        </motion.div>

        {/* 3D Fanned GenAI & EdTech Projects Deck */}
        <div className="mt-14">
          <div className="mb-6 flex items-center justify-between">
            <span
              dir="ltr"
              className="inline-flex items-center gap-2 text-xs font-black tracking-widest text-[#C4B5FD] uppercase"
            >
              <Cpu className="h-4 w-4" aria-hidden="true" />
              BUILT GENAI & EDTECH PROJECTS
            </span>
            <Link
              href="/about"
              className="inline-flex items-center gap-1.5 text-xs font-extrabold text-slate-300 transition-colors hover:text-white"
            >
              <span>{isAr ? "تفاصيل المشاريع" : "Explore All Builds"}</span>
              <ArrowRight
                className="h-3.5 w-3.5 rtl:rotate-180"
                aria-hidden="true"
              />
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {projects.map((proj, idx) => {
              const isFocused = focusedProject === proj.id;
              const defaultRotate = prefersReducedMotion
                ? 0
                : FAN_ANGLES[idx % FAN_ANGLES.length];
              const themeClass = PROJECT_THEMES[idx % PROJECT_THEMES.length];
              const isLightCard = idx === 1 || idx === 3;

              return (
                <motion.div
                  key={proj.id}
                  onMouseEnter={() => setFocusedProject(proj.id)}
                  onMouseLeave={() => setFocusedProject(null)}
                  initial={
                    prefersReducedMotion ? false : { opacity: 0, y: 30, rotate: 0 }
                  }
                  whileInView={{
                    opacity: 1,
                    y: 0,
                    rotate: isFocused ? 0 : defaultRotate,
                  }}
                  whileHover={
                    prefersReducedMotion
                      ? undefined
                      : {
                          y: -14,
                          rotate: 0,
                          scale: 1.04,
                          zIndex: 30,
                        }
                  }
                  viewport={{ once: true }}
                  transition={{ type: "spring", stiffness: 260, damping: 20 }}
                  className={`relative flex min-h-[270px] flex-col justify-between overflow-hidden rounded-[26px] border-[3px] p-6 shadow-[0_24px_48px_-18px_rgba(0,0,0,0.65)] ${themeClass}`}
                >
                  <span
                    aria-hidden="true"
                    dir="ltr"
                    className={`pointer-events-none absolute -right-4 -bottom-6 text-[120px] leading-none font-black select-none ${
                      isLightCard ? "text-[#7C3AED]/10" : "text-white/12"
                    }`}
                  >
                    0{idx + 1}
                  </span>

                  <div className="relative z-10">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`rounded-full px-3 py-1 text-[11px] font-extrabold ${
                          isLightCard
                            ? "bg-violet-50 text-[#7C3AED]"
                            : "bg-white/15 text-white"
                        }`}
                      >
                        {proj.category[locale]}
                      </span>
                      <Sparkles className="h-4 w-4 shrink-0 opacity-75" />
                    </div>

                    <h3
                      dir="ltr"
                      className="mt-4 text-2xl font-black tracking-tight rtl:text-right"
                    >
                      {proj.name}
                    </h3>
                    <p
                      className={`mt-2.5 text-xs leading-relaxed font-semibold ${
                        isLightCard ? "text-slate-600" : "text-white/85"
                      }`}
                    >
                      {proj.summary[locale]}
                    </p>
                  </div>

                  <div className="relative z-10 mt-5 flex flex-wrap gap-1.5">
                    {proj.focusAreas[locale].map((tag) => (
                      <span
                        key={tag}
                        className={`rounded-lg px-2.5 py-1 text-[10.5px] font-extrabold ${
                          isLightCard
                            ? "border border-slate-200 bg-slate-100 text-[#1A0B33]"
                            : "bg-black/25 text-white"
                        }`}
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* Field Workshop & Activity Slots */}
        <div className="mt-16 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {galleryItems.map((item, idx) => (
            <TiltCard key={item.id} maxTilt={6} className="h-full rounded-[24px]">
              <div className="group flex h-full flex-col justify-between overflow-hidden rounded-[24px] border-2 border-slate-800 bg-[#221245] p-6 transition-colors duration-300 hover:border-[#7C3AED]">
                {item.imagePath && !item.isPlaceholder ? (
                  <div className="relative mb-5 aspect-[4/3] w-full overflow-hidden rounded-2xl">
                    <Image
                      src={item.imagePath}
                      alt={item.title[locale]}
                      fill
                      sizes="(max-width: 768px) 100vw, 280px"
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                ) : (
                  <div
                    dir="ltr"
                    className="relative mb-5 flex aspect-[4/3] w-full flex-col justify-between overflow-hidden rounded-2xl border border-slate-700/80 bg-[#1A0B33] p-4"
                  >
                    <div
                      aria-hidden="true"
                      className="halftone-white pointer-events-none absolute -right-4 -bottom-4 h-20 w-20 rounded-full opacity-35 transition-transform duration-300 group-hover:scale-125"
                    />
                    <span className="text-[10px] font-black tracking-widest text-[#C4B5FD] uppercase">
                      • FIELD ACTIVITY 0{idx + 1}
                    </span>
                    <span className="text-4xl font-black tracking-tight text-white/90 transition-colors group-hover:text-[#C4B5FD]">
                      0{idx + 1}
                    </span>
                  </div>
                )}

                <div>
                  <span className="inline-block rounded-full bg-violet-500/15 px-3 py-1 text-xs font-extrabold text-[#C4B5FD]">
                    {item.category[locale]}
                  </span>
                  <h3 className="mt-3 text-lg leading-snug font-black text-white">
                    {item.title[locale]}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed font-medium text-slate-400">
                    {item.description[locale]}
                  </p>
                </div>
              </div>
            </TiltCard>
          ))}
        </div>

        {/* Verified Testimonials Policy / Quotes */}
        {liveTestimonials.length > 0 ? (
          <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2">
            {liveTestimonials.map((testimonial) => (
              <blockquote
                key={testimonial.id}
                className="rounded-2xl border border-slate-800 bg-[#1A0B33] p-6"
              >
                <p className="text-sm leading-relaxed text-slate-200">
                  &ldquo;{testimonial.quote[locale]}&rdquo;
                </p>
                <footer className="mt-4 text-xs text-slate-400">
                  <strong className="text-white">
                    {testimonial.authorName[locale]}
                  </strong>{" "}
                  — {testimonial.authorRole[locale]}
                </footer>
              </blockquote>
            ))}
          </div>
        ) : (
          <div className="mt-12 flex flex-col items-start justify-between gap-4 rounded-[24px] border border-slate-800 bg-[#221245]/90 p-6 sm:flex-row sm:items-center">
            <div className="flex items-start gap-3">
              <ShieldCheck
                className="mt-0.5 h-5 w-5 shrink-0 text-[#C4B5FD]"
                aria-hidden="true"
              />
              <div>
                <p className="text-sm font-black text-white">
                  {noTestimonialsTitle}
                </p>
                <p className="mt-1 max-w-2xl text-xs leading-relaxed text-slate-400">
                  {noTestimonialsBody}
                </p>
              </div>
            </div>
            <Link
              href="/contact?type=general"
              className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-[#7C3AED] px-4 py-2.5 text-xs font-extrabold text-white transition-transform hover:-translate-y-0.5 hover:bg-violet-500"
            >
              <span>{shareFeedbackCta}</span>
              <ArrowRight
                className="h-3.5 w-3.5 rtl:rotate-180"
                aria-hidden="true"
              />
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
