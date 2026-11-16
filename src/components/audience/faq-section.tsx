"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { Plus, ArrowRight } from "lucide-react";
import { Link } from "@/i18n/routing";
import { cn } from "@/lib/utils";
import type { SupportedLocale } from "@/types";

type FaqItem = {
  question: string;
  answer: string;
};

type FaqSectionProps = {
  items: FaqItem[];
};

export function FaqSection({ items }: FaqSectionProps) {
  const locale = useLocale() as SupportedLocale;
  const t = useTranslations("common");
  const prefersReducedMotion = useReducedMotion();
  const isAr = locale === "ar";

  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section className="bg-grid-paper-soft border-t border-[#E7DFF4] py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto mb-14 max-w-2xl text-center">
          <span className="eyebrow-tag">FAQ</span>
          <h2 className="mt-3 text-3xl font-black tracking-tight text-[#1A0B33] sm:text-5xl">
            {t("faqTitle")}
          </h2>
        </div>

        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
          {/* Sticky Dark Side Card with Pulsing Orb */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ type: "spring", stiffness: 220, damping: 22 }}
            className="rounded-[28px] border-2 border-[#1A0B33] bg-[#1A0B33] p-8 text-center text-white shadow-[8px_8px_0_#7C3AED] lg:sticky lg:top-28 lg:col-span-4"
          >
            <div className="relative mx-auto mb-6 grid h-24 w-24 place-items-center">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 animate-ping rounded-full bg-[#7C3AED]/30"
              />
              <motion.div
                whileHover={
                  prefersReducedMotion ? undefined : { rotate: 12, scale: 1.08 }
                }
                className="relative grid h-24 w-24 place-items-center rounded-full bg-[#7C3AED] text-5xl font-black text-white shadow-[0_0_0_10px_rgba(124,58,237,0.2)]"
              >
                ?
              </motion.div>
            </div>

            <h3 className="text-2xl leading-snug font-black sm:text-3xl">
              {isAr ? (
                <>
                  عندك <span className="text-[#C4B5FD]">سؤال تاني؟</span>
                </>
              ) : (
                <>
                  Still Have a{" "}
                  <span className="text-[#C4B5FD]">Question?</span>
                </>
              )}
            </h3>
            <p className="mt-3 text-sm leading-relaxed font-medium text-slate-300">
              {isAr
                ? "لو بتخطط لورشة تدريبية أو شراكة تعليمية أو عندك استفسار خاص، ابعتلي مباشرة."
                : "Planning a workshop, campus collaboration, or custom training? Send a direct note."}
            </p>
            <Link
              href="/contact"
              className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#7C3AED] px-5 py-3.5 text-sm font-extrabold text-white transition-transform hover:-translate-y-0.5 hover:bg-violet-500"
            >
              <span>{isAr ? "تواصل معي الآن" : "Ask Directly"}</span>
              <ArrowRight
                className="h-4 w-4 rtl:rotate-180"
                aria-hidden="true"
              />
            </Link>
          </motion.div>

          {/* Smooth Animated Accordion List */}
          <div className="space-y-4 lg:col-span-8">
            {items.map((item, idx) => {
              const isOpen = openIndex === idx;
              return (
                <div
                  key={item.question}
                  className={cn(
                    "overflow-hidden rounded-[22px] border-2 bg-white transition-all duration-200",
                    isOpen
                      ? "border-[#1A0B33] shadow-[6px_6px_0_#1A0B33]"
                      : "border-[#E7DFF4] hover:border-[#1A0B33]"
                  )}
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenIndex(isOpen ? null : idx)}
                    className="flex w-full items-center justify-between gap-4 px-6 py-5 text-start text-base font-black text-[#1A0B33] sm:text-lg"
                  >
                    <span>{item.question}</span>
                    <motion.span
                      animate={{ rotate: isOpen ? 45 : 0 }}
                      transition={{
                        type: "spring",
                        stiffness: 350,
                        damping: 22,
                      }}
                      className={cn(
                        "grid h-9 w-9 shrink-0 place-items-center rounded-full border-2 transition-colors",
                        isOpen
                          ? "border-[#7C3AED] bg-[#7C3AED] text-white"
                          : "border-[#1A0B33] bg-white text-[#1A0B33]"
                      )}
                    >
                      <Plus className="h-4 w-4" aria-hidden="true" />
                    </motion.span>
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        key="content"
                        initial={
                          prefersReducedMotion
                            ? false
                            : { height: 0, opacity: 0 }
                        }
                        animate={{ height: "auto", opacity: 1 }}
                        exit={
                          prefersReducedMotion
                            ? undefined
                            : { height: 0, opacity: 0 }
                        }
                        transition={{
                          height: {
                            type: "spring",
                            stiffness: 280,
                            damping: 28,
                          },
                          opacity: { duration: 0.2 },
                        }}
                      >
                        <div className="px-6 pb-6">
                          <p className="border-t border-dashed border-[#E7DFF4] pt-4 text-sm leading-relaxed font-medium text-[#7A6A96] sm:text-base">
                            {item.answer}
                          </p>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
