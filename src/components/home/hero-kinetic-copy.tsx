"use client";

import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Sparkles } from "lucide-react";
import { Link } from "@/i18n/routing";
import {
  MagneticWrap,
  StaggerGrid,
  StaggerItem,
  TiltCard,
} from "@/components/ui/motion-primitives";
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

  const pills = [
    {
      text: isAr ? "الذكاء الاصطناعي في التعليم" : "AI in Education",
      primary: true,
    },
    { text: "Generative AI", primary: false },
    { text: "Prompt Engineering", primary: false },
  ];

  return (
    <div>
      {/* Staggered Top Pill Row */}
      <div className="mb-7 flex flex-wrap items-center gap-2.5">
        {pills.map((pill, idx) => (
          <motion.span
            key={pill.text}
            dir={pill.primary ? undefined : "ltr"}
            initial={
              prefersReducedMotion ? false : { opacity: 0, y: -14, scale: 0.88 }
            }
            animate={{ opacity: 1, y: 0, scale: 1 }}
            whileHover={
              prefersReducedMotion ? undefined : { y: -3, scale: 1.04 }
            }
            transition={{
              type: "spring",
              stiffness: 300,
              damping: 20,
              delay: idx * 0.06,
            }}
            className={cn(
              "cursor-default rounded-full px-4 py-1.5 text-xs font-extrabold",
              pill.primary
                ? "border-2 border-white/35 bg-white/12 text-white shadow-[2px_2px_0_rgba(176,44,143,0.55)] backdrop-blur-sm"
                : isDark
                  ? "border-2 border-white/25 bg-white/8 text-violet-100"
                  : "border-2 border-[#1A0B33] bg-white px-4 py-1.5 text-[#1A0B33]"
            )}
          >
            {pill.text}
          </motion.span>
        ))}
      </div>

      {/* Kinetic Poster Headline */}
      <h1
        className={cn(
          "text-[clamp(36px,5.1vw,64px)] leading-[1.34] font-black tracking-tight",
          isDark ? "text-white" : "text-[#1A0B33]"
        )}
      >
        <motion.span
          initial={prefersReducedMotion ? false : { opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: "spring", stiffness: 220, damping: 22, delay: 0.08 }}
          className="block"
        >
          {isAr ? (
            <>
              نجعل{" "}
              <span
                className={
                  isDark
                    ? "bg-gradient-to-r from-[#C4B5FD] to-[#F9A8D4] bg-clip-text text-transparent"
                    : "text-[#7C3AED]"
                }
              >
                الذكاء الاصطناعي
              </span>
            </>
          ) : (
            <>
              Making{" "}
              <span
                className={
                  isDark
                    ? "bg-gradient-to-r from-[#C4B5FD] to-[#F9A8D4] bg-clip-text text-transparent"
                    : "text-[#7C3AED]"
                }
              >
                AI Useful
              </span>
            </>
          )}
        </motion.span>

        <motion.span
          initial={prefersReducedMotion ? false : { opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: "spring", stiffness: 220, damping: 22, delay: 0.16 }}
          className="block"
        >
          {isAr ? "أداة عملية للتعلّم" : "for Learning and"}
        </motion.span>

        <motion.span
          initial={
            prefersReducedMotion
              ? false
              : { opacity: 0, scale: 0.84, rotate: -4, y: 18 }
          }
          animate={{ opacity: 1, scale: 1, rotate: -1, y: 0 }}
          whileHover={
            prefersReducedMotion ? undefined : { rotate: 0.8, scale: 1.03 }
          }
          transition={{
            type: "spring",
            stiffness: 280,
            damping: 16,
            delay: 0.25,
          }}
          className={cn(
            "word-box mt-2 shadow-[5px_5px_0_rgba(176,44,143,0.7)]",
            isDark ? "border-2 border-white/30" : "border-2 border-[#1A0B33]"
          )}
        >
          {isAr ? "والتدريس الحقيقي" : "Practical Teaching."}
        </motion.span>
      </h1>

      <motion.p
        initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, delay: 0.32 }}
        className={cn(
          "mt-7 max-w-xl text-base leading-[1.95] font-semibold sm:text-lg",
          isDark ? "text-violet-100/85" : "text-[#463A6B]"
        )}
      >
        {description}
      </motion.p>

      {/* Magnetic Tactile CTA Buttons */}
      <motion.div
        initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, delay: 0.4 }}
        className="mt-9 flex flex-wrap items-center gap-3.5"
      >
        <MagneticWrap>
          <Link
            href="/training"
            className="neo-btn-blue inline-flex items-center justify-center gap-2.5 rounded-2xl px-7 py-4 text-base font-extrabold"
          >
            <span>{primaryCta}</span>
            <ArrowRight
              className="h-4 w-4 rtl:rotate-180"
              aria-hidden="true"
            />
          </Link>
        </MagneticWrap>

        <MagneticWrap>
          <Link
            href="/about"
            className={cn(
              "inline-flex items-center justify-center gap-2 rounded-2xl px-7 py-4 text-base font-extrabold",
              isDark ? "neo-btn-ghost-dark" : "neo-btn-ghost"
            )}
          >
            <span>{secondaryCta}</span>
          </Link>
        </MagneticWrap>
      </motion.div>
    </div>
  );
}

export function HeroPillarCards({
  pillars,
}: {
  pillars: Array<{ code: string; title: string; desc: string }>;
}) {
  return (
    <StaggerGrid className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
      {pillars.map((pillar) => (
        <StaggerItem key={pillar.code} className="h-full">
          <TiltCard maxTilt={6} className="h-full rounded-[22px]">
            <div className="neo-card group h-full p-6 text-start">
              <div className="flex items-center justify-between">
                <b
                  dir="ltr"
                  className="text-3xl font-black text-[#B02C8F] transition-transform duration-200 group-hover:scale-110"
                >
                  {pillar.code}
                </b>
                <Sparkles
                  className="h-4 w-4 text-[#1A0B33] transition-transform duration-300 group-hover:rotate-45 group-hover:text-[#B02C8F]"
                  aria-hidden="true"
                />
              </div>
              <p className="mt-3 text-base font-black text-[#1A0B33]">
                {pillar.title}
              </p>
              <p className="mt-1 text-xs leading-relaxed font-semibold text-[#7A6A96]">
                {pillar.desc}
              </p>
            </div>
          </TiltCard>
        </StaggerItem>
      ))}
    </StaggerGrid>
  );
}
