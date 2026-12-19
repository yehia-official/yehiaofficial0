"use client";

import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Sparkles } from "lucide-react";
import { Link } from "@/i18n/routing";
import { StaggerGrid, StaggerItem } from "@/components/ui/motion-primitives";
import { cn } from "@/lib/utils";

type HeroKineticCopyProps = {
  isAr: boolean;
  tone?: "dark" | "light";
  description: string;
  primaryCta: string;
  secondaryCta: string;
};

export function HeroKineticCopy({
  isAr,
  tone = "dark",
  description,
  primaryCta,
  secondaryCta,
}: HeroKineticCopyProps) {
  const prefersReducedMotion = useReducedMotion();
  const isDark = tone === "dark";
  const disciplines = isAr
    ? ["الذكاء الاصطناعي في التعليم", "Generative AI", "Prompt Engineering"]
    : ["AI in Education", "Generative AI", "Prompt Engineering"];

  return (
    <div className="hero-copy">
      <div className="mb-8 flex flex-wrap items-center gap-x-3 gap-y-2">
        <span dir="ltr" className={cn("hero-kicker", isDark && "text-violet-200")}>
          {isAr ? "يحيى محمد / الذكاء الاصطناعي في التعليم" : "YEHIA MOHAMMED / AI IN EDUCATION"}
        </span>
        <span aria-hidden="true" className={cn("h-px w-8", isDark ? "bg-white/30" : "bg-[#CFC3DD]")} />
        <span className={cn("text-xs font-medium", isDark ? "text-violet-100/75" : "text-[#7A6A87]")}>
          {isAr ? "تدريب عملي وبناء منتجات" : "Practical training & product building"}
        </span>
      </div>

      <h1 className={cn("hero-display", isDark ? "text-white" : "text-[#1A0B33]")}>
        <motion.span
          initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.42, ease: "easeOut" }}
          className="block"
        >
          {isAr ? "نجعل " : "Making "}
          <span className={isDark ? "text-[#C4B5FD]" : "hero-emphasis"}>
            {isAr ? "الذكاء الاصطناعي" : "AI Useful"}
          </span>
        </motion.span>
        <motion.span
          initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.42, delay: 0.08, ease: "easeOut" }}
          className="block"
        >
          {isAr ? "أداة عملية للتعلّم" : "for Learning and"}
        </motion.span>
        <motion.span
          initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.42, delay: 0.16, ease: "easeOut" }}
          className={cn("block", isDark ? "text-[#E9D5FF]" : "text-[#7C3AED]")}
        >
          {isAr ? "والتدريس الحقيقي" : "Practical Teaching."}
        </motion.span>
      </h1>

      <motion.p
        initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.42, delay: 0.2, ease: "easeOut" }}
        className={cn(
          "mt-7 max-w-[34rem] text-base leading-[1.9] font-medium sm:text-lg",
          isDark ? "text-violet-100/85" : "text-[#655B72]"
        )}
      >
        {description}
      </motion.p>

      <motion.div
        initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.42, delay: 0.27, ease: "easeOut" }}
        className="mt-8 flex flex-wrap items-center gap-3"
      >
        <Link
          href="/training"
          className="neo-btn-blue inline-flex min-h-12 items-center justify-center gap-2 rounded-xl px-6 py-3.5 text-sm font-bold"
        >
          <span>{primaryCta}</span>
          <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
        </Link>
        <Link
          href="/about"
          className={cn(
            "inline-flex min-h-12 items-center justify-center rounded-xl px-6 py-3.5 text-sm font-bold",
            isDark ? "neo-btn-ghost-dark" : "neo-btn-ghost"
          )}
        >
          <span>{secondaryCta}</span>
        </Link>
      </motion.div>

      <div className={cn("mt-9 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[11px] font-semibold tracking-wide", isDark ? "text-violet-100/65" : "text-[#83778F]")}>
        {disciplines.map((discipline, index) => (
          <span key={discipline} className="inline-flex items-center gap-3">
            {index > 0 && <span aria-hidden="true" className="h-1 w-1 rounded-full bg-[#B02C8F]" />}
            <span dir={index === 0 ? undefined : "ltr"}>{discipline}</span>
          </span>
        ))}
      </div>
    </div>
  );
}

export function HeroPillarCards({
  pillars,
}: {
  pillars: Array<{ code: string; title: string; desc: string }>;
}) {
  return (
    <StaggerGrid className="mt-8 grid grid-cols-2 gap-x-7 gap-y-0 sm:grid-cols-4">
      {pillars.map((pillar) => (
        <StaggerItem key={pillar.code} className="h-full">
          <div className="h-full border-t border-[#D9CDE6] py-4 text-start">
            <div className="flex items-baseline justify-between gap-2">
              <span dir="ltr" className="font-display text-2xl font-semibold tracking-tight text-[#7C3AED]">
                {pillar.code}
              </span>
              <Sparkles className="h-3.5 w-3.5 text-[#B02C8F]" aria-hidden="true" />
            </div>
            <p className="mt-2 text-sm font-bold text-[#1A0B33]">{pillar.title}</p>
            <p className="mt-1 text-xs leading-relaxed font-medium text-[#786D83]">
              {pillar.desc}
            </p>
          </div>
        </StaggerItem>
      ))}
    </StaggerGrid>
  );
}
