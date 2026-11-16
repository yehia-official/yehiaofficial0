"use client";

import { useState } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import {
  Star,
  CheckCircle2,
  MessageSquareQuote,
  Camera,
  X,
  Sparkles,
  ExternalLink,
} from "lucide-react";
import type { SupportedLocale, VerifiedTestimonial } from "@/types";
import { TiltCard } from "@/components/ui/motion-primitives";
import { cn } from "@/lib/utils";

type StudentFeedbackSectionProps = {
  locale: SupportedLocale;
  testimonials: VerifiedTestimonial[];
};

export function StudentFeedbackSection({
  locale,
  testimonials,
}: StudentFeedbackSectionProps) {
  const isAr = locale === "ar";
  const [activeTag, setActiveTag] = useState<string>("all");
  const [modalImage, setModalImage] = useState<{
    path: string;
    title: string;
  } | null>(null);

  const filterTabs = [
    { id: "all", label: isAr ? "جميع الآراء" : "All Reviews" },
    { id: "bootcamp", label: isAr ? "معسكر الذكاء الاصطناعي (Bootcamp)" : "GenAI Bootcamp" },
    { id: "university", label: isAr ? "طلاب الجامعات" : "University Students" },
    { id: "school", label: isAr ? "المدارس والشباب" : "Schools & Youth" },
  ];

  const filtered =
    activeTag === "all"
      ? testimonials
      : testimonials.filter((t) => t.tag === activeTag || (activeTag === "university" && !t.tag));

  return (
    <section className="relative overflow-hidden border-t-2 border-[#1A0B33] bg-[#FAF8FE] py-20 sm:py-28">
      {/* Decorative Background Elements */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(#7C3AED_0.75px,transparent_0.75px)] [background-size:24px_24px] opacity-15"
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Heading */}
        <div className="mx-auto max-w-2xl text-center">
          <span className="eyebrow-tag">
            <Sparkles className="inline h-3.5 w-3.5 text-[#7C3AED]" aria-hidden="true" />
            <span className="mx-1.5">
              {isAr ? "آراء وتجارب حقيقية" : "REAL FEEDBACK & IMPACT"}
            </span>
          </span>

          <h2 className="mt-3 text-3xl leading-[1.38] font-black tracking-tight text-[#1A0B33] sm:text-5xl">
            {isAr ? (
              <>
                أصوات حقيقية من{" "}
                <span className="word-box -rotate-1">المشاركين والطلاب</span>
              </>
            ) : (
              <>
                Authentic Voices from{" "}
                <span className="word-box -rotate-1">Our Students</span>
              </>
            )}
          </h2>

          <p className="mt-4 text-base font-semibold text-[#5A4B7C] sm:text-lg">
            {isAr
              ? "انطباعات وتجارب واقعية موثّقة من ورش العمل التفاعلية ومعسكرات الذكاء الاصطناعي وجلسات التطبيق العملي."
              : "Authentic takeaways and impressions documented from interactive workshops, GenAI bootcamps, and hands-on sessions."}
          </p>

          {/* Filter Pills */}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-2">
            {filterTabs.map((tab) => {
              const active = activeTag === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTag(tab.id)}
                  type="button"
                  className={cn(
                    "rounded-full px-4 py-2 text-xs font-black transition-all",
                    active
                      ? "border-2 border-[#1A0B33] bg-[#7C3AED] text-white shadow-[3px_3px_0_#1A0B33]"
                      : "border border-[#1A0B33]/20 bg-white text-[#1A0B33] hover:border-[#1A0B33] hover:bg-violet-50"
                  )}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Feedback Cards Grid */}
        <div className="mt-14 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item) => (
            <TiltCard key={item.id} maxTilt={4} className="h-full">
              <div className="group relative flex h-full flex-col justify-between rounded-[24px] border-2 border-[#1A0B33] bg-white p-6 shadow-[6px_6px_0_#1A0B33] transition-all duration-300 hover:shadow-[10px_10px_0_#7C3AED] sm:p-7">
                {/* Card Top: Rating Stars + Verified Badge */}
                <div>
                  <div className="flex items-center justify-between gap-2 border-b border-[#F0EAF8] pb-4">
                    <div className="flex items-center gap-1 text-amber-400">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          className="h-4 w-4 fill-amber-400 text-amber-400"
                          aria-hidden="true"
                        />
                      ))}
                    </div>

                    <span className="inline-flex items-center gap-1 rounded-full border border-emerald-300 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800">
                      <CheckCircle2 className="h-3 w-3 shrink-0 text-emerald-600" />
                      <span>{isAr ? "موثّق" : "Verified"}</span>
                    </span>
                  </div>

                  {/* Context Badge if provided */}
                  {item.badge && (
                    <div className="mt-4">
                      <span className="inline-block rounded-lg bg-violet-100/80 px-2.5 py-1 text-[11px] font-black text-[#6B21A8]">
                        {item.badge[locale]}
                      </span>
                    </div>
                  )}

                  {/* Quote Body */}
                  <div className="relative mt-4">
                    <MessageSquareQuote
                      className="absolute -top-2 -start-1 h-8 w-8 text-violet-200/50"
                      aria-hidden="true"
                    />
                    <p className="relative z-10 text-sm leading-[1.8] font-semibold text-[#2D1B4E]">
                      &ldquo;{item.quote[locale]}&rdquo;
                    </p>
                  </div>
                </div>

                {/* Card Bottom: Author Info & Screenshot Trigger */}
                <div className="mt-6 border-t border-[#F0EAF8] pt-4">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      {/* Avatar initial or icon */}
                      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border-2 border-[#1A0B33] bg-gradient-to-tr from-[#7C3AED] to-[#B02C8F] font-black text-white shadow-sm">
                        {item.authorName[locale].trim()[0]}
                      </span>
                      <div>
                        <h3 className="text-sm font-black text-[#1A0B33]">
                          {item.authorName[locale]}
                        </h3>
                        <p className="text-xs font-semibold text-[#7A6A96]">
                          {item.authorRole[locale]}
                        </p>
                      </div>
                    </div>

                    {/* Screenshot Preview Button */}
                    {item.imagePath && (
                      <button
                        type="button"
                        onClick={() =>
                          setModalImage({
                            path: item.imagePath!,
                            title: `${item.authorName[locale]} — ${item.authorRole[locale]}`,
                          })
                        }
                        title={isAr ? "عرض لقطة الشاشة الأصلية" : "View Original Screenshot"}
                        className="group/btn inline-flex items-center gap-1 rounded-xl border border-[#1A0B33]/20 bg-[#F7F3FC] px-2.5 py-1.5 text-[11px] font-black text-[#7C3AED] transition-colors hover:border-[#7C3AED] hover:bg-[#7C3AED] hover:text-white"
                      >
                        <Camera className="h-3.5 w-3.5 shrink-0" />
                        <span className="hidden sm:inline">
                          {isAr ? "الأصلية" : "Proof"}
                        </span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </TiltCard>
          ))}
        </div>

        {/* Authenticity Footer Note */}
        <div className="mt-14 flex items-center justify-center gap-2 rounded-2xl border border-dashed border-[#1A0B33]/25 bg-white/70 p-4 text-center text-xs font-bold text-[#6D5D8A]">
          <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          <span>
            {isAr
              ? "جميع التقييمات المعروضة حقيقية ومأخوذة مباشرة من رسائل وانطباعات المشاركين بعد ورش العمل والفعاليات التدريبية."
              : "All displayed testimonials are authentic feedback captured directly from participants following training sessions and workshops."}
          </span>
        </div>
      </div>

      {/* Screenshot Lightbox / Modal */}
      <AnimatePresence>
        {modalImage && (
          <div
            role="dialog"
            aria-modal="true"
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
          >
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setModalImage(null)}
              className="absolute inset-0 bg-black/75 backdrop-blur-sm"
            />

            {/* Modal Dialog Card */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              transition={{ type: "spring", stiffness: 300, damping: 25 }}
              className="relative z-10 w-full max-w-lg overflow-hidden rounded-[26px] border-[3px] border-[#1A0B33] bg-white p-5 shadow-[12px_12px_0_#7C3AED] sm:p-6"
            >
              <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                <div className="flex items-center gap-2">
                  <Camera className="h-4 w-4 text-[#7C3AED]" />
                  <span className="text-xs font-black text-[#1A0B33]">
                    {modalImage.title}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setModalImage(null)}
                  className="rounded-full p-1 text-slate-500 hover:bg-slate-100 hover:text-black"
                  aria-label={isAr ? "إغلاق" : "Close"}
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Original Screenshot Image */}
              <div className="relative mt-4 aspect-auto max-h-[70vh] w-full overflow-hidden rounded-xl bg-slate-900 p-2">
                <Image
                  src={modalImage.path}
                  alt={modalImage.title}
                  width={600}
                  height={500}
                  className="mx-auto h-auto max-h-[65vh] w-auto rounded-lg object-contain shadow-lg"
                  unoptimized
                />
              </div>

              <div className="mt-3 flex items-center justify-between text-[11px] font-bold text-slate-500">
                <span>{isAr ? "لقطة شاشة موثقة من الفعالية" : "Verified session screenshot"}</span>
                <button
                  type="button"
                  onClick={() => setModalImage(null)}
                  className="text-xs font-black text-[#7C3AED] hover:underline"
                >
                  {isAr ? "إغلاق النافذة" : "Close window"}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
}
