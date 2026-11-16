"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  useReducedMotion,
} from "framer-motion";
import { Sparkles, Star, ArrowDownRight, Camera } from "lucide-react";
import { Link } from "@/i18n/routing";
import { cn } from "@/lib/utils";
import type { SupportedLocale } from "@/types";

type PortraitFrameProps = {
  imagePath: string | null;
  alt: string;
  locale: SupportedLocale;
  mode?: "hero" | "about";
  priority?: boolean;
  className?: string;
};

const COPY = {
  ar: {
    slotLabel: "مساحة الصورة الشخصية",
    title: "يحيى محمد",
    role: "مدرب الذكاء الاصطناعي في التعليم",
    hint: "ضع صورتك الاحترافية هنا",
    fallback: "أنت شغال صح — الصورة بتظهر هنا تلقائياً فور إضافتها",
  },
  en: {
    slotLabel: "PERSONAL PORTRAIT SLOT",
    title: "Yehia Mohammed",
    role: "AI in Education Trainer",
    hint: "Drop your professional photo here",
    fallback: "Add the file and your photo appears here automatically",
  },
} satisfies Record<SupportedLocale, Record<string, string>>;

export function PortraitFrame({
  imagePath,
  alt,
  locale,
  mode = "hero",
  priority = false,
  className,
}: PortraitFrameProps) {
  const isAr = locale === "ar";
  const copy = COPY[locale];
  const stageRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();
  const [imageFailed, setImageFailed] = useState(false);

  const activeImage =
    imagePath && !imageFailed ? imagePath : null;

  const mx = useMotionValue(0);
  const my = useMotionValue(0);

  const smoothConfig = { stiffness: 180, damping: 22, mass: 0.6 };
  const rotateX = useSpring(
    useTransform(my, [-0.5, 0.5], [10, -10]),
    smoothConfig
  );
  const rotateY = useSpring(
    useTransform(mx, [-0.5, 0.5], [-12, 12]),
    smoothConfig
  );

  // Multi-depth parallax layers
  const badgeFastX = useSpring(
    useTransform(mx, [-0.5, 0.5], [-18, 18]),
    smoothConfig
  );
  const badgeFastY = useSpring(
    useTransform(my, [-0.5, 0.5], [-16, 16]),
    smoothConfig
  );
  const badgeSlowX = useSpring(
    useTransform(mx, [-0.5, 0.5], [14, -14]),
    smoothConfig
  );
  const badgeSlowY = useSpring(
    useTransform(my, [-0.5, 0.5], [12, -12]),
    smoothConfig
  );
  const arcsX = useSpring(
    useTransform(mx, [-0.5, 0.5], [10, -10]),
    smoothConfig
  );
  const arcsY = useSpring(
    useTransform(my, [-0.5, 0.5], [8, -8]),
    smoothConfig
  );
  const pillFastX = useSpring(
    useTransform(mx, [-0.5, 0.5], [-12, 12]),
    smoothConfig
  );
  const pillFastY = useSpring(
    useTransform(my, [-0.5, 0.5], [-10, 10]),
    smoothConfig
  );

  const handleStageMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (prefersReducedMotion || !stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    mx.set((e.clientX - rect.left) / rect.width - 0.5);
    my.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const handleStageLeave = () => {
    mx.set(0);
    my.set(0);
  };

  /* ---------------- ABOUT MODE ---------------- */
  if (mode === "about") {
    return (
      <motion.div
        ref={stageRef}
        onMouseMove={handleStageMove}
        onMouseLeave={handleStageLeave}
        initial={
          prefersReducedMotion ? false : { opacity: 0, scale: 0.94, y: 24 }
        }
        whileInView={{ opacity: 1, scale: 1, y: 0 }}
        viewport={{ once: true, margin: "-40px" }}
        transition={{ type: "spring", stiffness: 200, damping: 22 }}
        className={cn("relative mx-auto w-full max-w-[440px]", className)}
      >
        <motion.div
          aria-hidden="true"
          style={prefersReducedMotion ? undefined : { x: arcsX, y: arcsY }}
          className="halftone-blue absolute -inset-3 -rotate-3 rounded-[30px] border-2 border-[#1A0B33] bg-violet-50"
        />

        <motion.div
          style={
            prefersReducedMotion
              ? undefined
              : { rotateX, rotateY, transformPerspective: 1100 }
          }
          className="relative overflow-hidden rounded-[26px] border-[4px] border-[#1A0B33] bg-[#1A0B33] shadow-[8px_8px_0_#B02C8F]"
        >
          {activeImage ? (
            <div className="relative aspect-[4/4.7] w-full">
              <Image
                src={activeImage}
                alt={alt}
                fill
                priority={priority}
                sizes="(max-width: 768px) 100vw, 440px"
                className="object-cover"
                onError={() => setImageFailed(true)}
              />
            </div>
          ) : (
            <AboutPlaceholder copy={copy} />
          )}
        </motion.div>
      </motion.div>
    );
  }

  /* ---------------- HERO MODE ---------------- */
  return (
    <motion.div
      ref={stageRef}
      onMouseMove={handleStageMove}
      onMouseLeave={handleStageLeave}
      initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.92 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ type: "spring", stiffness: 190, damping: 20, delay: 0.12 }}
      className={cn(
        "relative mx-auto aspect-[1/1.06] w-full max-w-[500px]",
        className
      )}
    >
      {/* Counter-Parallax Poster Halftone Dot Arcs */}
      <motion.svg
        style={prefersReducedMotion ? undefined : { x: arcsX, y: arcsY }}
        className="pointer-events-none absolute -top-[6%] -left-[18%] z-0 h-[112%] w-[136%]"
        viewBox="0 0 600 640"
        fill="none"
        aria-hidden="true"
      >
        <defs>
          <pattern
            id="yh-halftone-dots"
            width="7"
            height="7"
            patternUnits="userSpaceOnUse"
          >
            <circle cx="3.5" cy="3.5" r="1.55" fill="#E0559B" />
          </pattern>
        </defs>
        <g opacity="0.72">
          <path
            d="M175 620 C 148 420, 168 230, 250 58 C 204 240, 198 420, 215 620 Z"
            fill="url(#yh-halftone-dots)"
          />
          <path
            d="M118 620 C 78 450, 78 300, 140 148 C 114 300, 124 450, 160 620 Z"
            fill="url(#yh-halftone-dots)"
            opacity="0.55"
          />
          <path
            d="M425 620 C 452 420, 432 230, 350 58 C 396 240, 402 420, 385 620 Z"
            fill="url(#yh-halftone-dots)"
          />
          <path
            d="M482 620 C 522 450, 522 300, 460 148 C 486 300, 476 450, 440 620 Z"
            fill="url(#yh-halftone-dots)"
            opacity="0.55"
          />
        </g>
      </motion.svg>

      {/* Main 3D Tilted Portrait Stage */}
      <motion.div
        style={
          prefersReducedMotion
            ? undefined
            : { rotateX, rotateY, rotateZ: 2, transformPerspective: 1100 }
        }
        whileHover={
          prefersReducedMotion ? undefined : { rotateZ: 0, scale: 1.02 }
        }
        transition={{ type: "spring", stiffness: 260, damping: 20 }}
        className="absolute inset-[10%_11%_7%] z-10 overflow-hidden rounded-[28px] border-[6px] border-white/85 bg-[#1A0B33] ring-2 ring-[#1A0B33] shadow-[0_32px_70px_-22px_rgba(176,44,143,0.55)] will-change-transform"
      >
        {activeImage ? (
          <Image
            src={activeImage}
            alt={alt}
            fill
            priority={priority}
            sizes="(max-width: 768px) 90vw, 440px"
            className="object-cover"
            onError={() => setImageFailed(true)}
          />
        ) : (
          <HeroPlaceholder copy={copy} />
        )}
      </motion.div>

      {/* Floating Badge 1 — Deep Foreground Parallax */}
      <motion.div
        suppressHydrationWarning
        style={
          prefersReducedMotion ? undefined : { x: badgeFastX, y: badgeFastY }
        }
        initial={
          prefersReducedMotion ? false : { opacity: 0, scale: 0.75 }
        }
        animate={{ opacity: 1, scale: 1 }}
        transition={{ type: "spring", stiffness: 260, damping: 18, delay: 0.28 }}
        className="animate-float-slow absolute top-[14%] -right-[2%] z-20 flex items-center gap-3 rounded-2xl border-2 border-[#1A0B33] bg-white px-3.5 py-2.5 shadow-[4px_4px_0_#B02C8F] sm:-right-[4%] sm:px-4 sm:py-3"
      >
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[#7C3AED] text-white">
          <Sparkles className="h-4 w-4" aria-hidden="true" />
        </span>
        <div className="text-start">
          <p className="text-xs font-black text-[#1A0B33] sm:text-[13px]">
            {isAr ? "تطبيق عملي ١٠٠٪" : "100% Hands-On"}
          </p>
          <small className="block text-[11px] font-bold text-[#7A6A96]">
            {isAr ? "ورش وتجارب حقيقية" : "Real tools & workflows"}
          </small>
        </div>
      </motion.div>

      {/* Floating Badge 2 — Inverse Parallax */}
      <motion.div
        suppressHydrationWarning
        style={
          prefersReducedMotion ? undefined : { x: badgeSlowX, y: badgeSlowY }
        }
        initial={
          prefersReducedMotion ? false : { opacity: 0, scale: 0.75 }
        }
        animate={{ opacity: 1, scale: 1 }}
        transition={{ type: "spring", stiffness: 260, damping: 18, delay: 0.38 }}
        className="animate-float-delayed absolute bottom-[13%] -left-[2%] z-20 flex items-center gap-3 rounded-2xl border-2 border-[#1A0B33] bg-white px-3.5 py-2.5 shadow-[4px_4px_0_#B02C8F] sm:-left-[5%] sm:px-4 sm:py-3"
      >
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[#B02C8F] text-white">
          <Star className="h-4 w-4 fill-current" aria-hidden="true" />
        </span>
        <div className="text-start">
          <p className="text-xs font-black text-[#1A0B33] sm:text-[13px]">
            {isAr ? "٣ مسارات مخصصة" : "3 Dedicated Tracks"}
          </p>
          <small className="block text-[11px] font-bold text-[#7A6A96]">
            {isAr ? "طلاب · معلمون · مؤسسات" : "Students · Educators · Orgs"}
          </small>
        </div>
      </motion.div>

      {/* Floating Pill 3 — Top Left */}
      <motion.div
        dir="ltr"
        suppressHydrationWarning
        style={
          prefersReducedMotion ? undefined : { x: pillFastX, y: pillFastY }
        }
        initial={
          prefersReducedMotion ? false : { opacity: 0, scale: 0.8 }
        }
        animate={{ opacity: 1, scale: 1 }}
        transition={{ type: "spring", stiffness: 260, damping: 18, delay: 0.22 }}
        className="animate-float-slow absolute top-[3%] left-[7%] z-20 rounded-full border-2 border-white/25 bg-white/10 px-3.5 py-1.5 text-xs font-black tracking-wider text-white shadow-md backdrop-blur-sm"
      >
        • AI EDUCATION
      </motion.div>

      {/* Pulsing Circular Action Button */}
      <motion.div
        whileHover={prefersReducedMotion ? undefined : { scale: 1.12, rotate: -6 }}
        whileTap={prefersReducedMotion ? undefined : { scale: 0.92 }}
        className="absolute right-[10%] -bottom-[1%] z-30"
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 animate-ping rounded-full bg-[#B02C8F]/40"
        />
        <Link
          href="/training"
          aria-label={isAr ? "استكشف البرامج التدريبية" : "Explore Training"}
          className="relative grid h-15 w-15 place-items-center rounded-full border-2 border-white/40 bg-[#B02C8F] text-white shadow-[0_0_0_8px_rgba(176,44,143,0.22)]"
        >
          <ArrowDownRight
            className="h-6 w-6 rtl:-scale-x-100"
            aria-hidden="true"
          />
        </Link>
      </motion.div>
    </motion.div>
  );
}

/* ================= PLACEHOLDERS ================= */

function HeroPlaceholder({
  copy,
}: {
  copy: { slotLabel: string; title: string; role: string; hint: string; fallback: string };
}) {
  return (
    <div className="bg-brand-aurora-soft relative flex h-full w-full flex-col justify-between overflow-hidden p-6 text-white sm:p-8">
      <span
        aria-hidden="true"
        dir="ltr"
        className="pointer-events-none absolute -right-6 -bottom-8 select-none text-[190px] leading-none font-black text-[#E0559B]/22"
      >
        YH
      </span>

      <div className="relative z-10 flex items-center justify-between">
        <span
          dir="ltr"
          className="grid h-12 w-12 -rotate-6 place-items-center rounded-2xl border-2 border-white/25 bg-[#7C3AED] text-lg font-black text-white shadow-lg"
        >
          YH.
        </span>
        <span
          dir="ltr"
          className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[10px] font-black tracking-[0.16em] text-white uppercase"
        >
          <span className="h-1.5 w-1.5 animate-ping rounded-full bg-[#F9A8D4]" />
          PRACTICAL AI
        </span>
      </div>

      {/* Explicit personal-photo slot */}
      <div className="relative z-10 my-auto">
        <div className="rounded-2xl border-2 border-dashed border-white/35 bg-white/8 p-5 text-center backdrop-blur-sm">
          <span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-white/12 text-white">
            <Camera className="h-5 w-5" aria-hidden="true" />
          </span>
          <p className="mt-3 text-sm font-black text-white">{copy.hint}</p>
          <p
            dir="ltr"
            className="mx-auto mt-2 w-fit rounded-lg bg-black/35 px-2.5 py-1 font-mono text-[10.5px] text-[#C4B5FD]"
          >
            public/images/profile/yehia-hero.jpg
          </p>
          <p className="mt-2 text-[11px] leading-relaxed font-medium text-white/70">
            {copy.fallback}
          </p>
        </div>
      </div>

      <div className="relative z-10">
        <div className="h-1 w-14 rounded-full bg-gradient-to-r from-[#7C3AED] to-[#E0559B]" />
        <p className="mt-3 text-base font-extrabold text-white">{copy.title}</p>
        <p className="text-xs font-bold text-[#C4B5FD]">{copy.role}</p>
      </div>
    </div>
  );
}

function AboutPlaceholder({
  copy,
}: {
  copy: { slotLabel: string; title: string; role: string; hint: string; fallback: string };
}) {
  return (
    <div className="bg-brand-aurora-soft relative flex aspect-[4/4.7] w-full flex-col justify-between overflow-hidden p-7 text-white sm:p-9">
      <span
        aria-hidden="true"
        dir="ltr"
        className="pointer-events-none absolute -end-6 -top-8 select-none text-[180px] leading-none font-black text-[#E0559B]/22"
      >
        YH
      </span>

      <div className="relative z-10 flex items-center justify-between">
        <span
          dir="ltr"
          className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[11px] font-black tracking-wider text-white uppercase"
        >
          • TECH × EDUCATION
        </span>
        <span
          dir="ltr"
          className="grid h-10 w-10 -rotate-6 place-items-center rounded-xl bg-[#7C3AED] text-sm font-black text-white"
        >
          YH.
        </span>
      </div>

      <div className="relative z-10 rounded-2xl border-2 border-dashed border-white/35 bg-white/8 p-5 text-center">
        <span className="mx-auto grid h-11 w-11 place-items-center rounded-full bg-white/12 text-white">
          <Camera className="h-5 w-5" aria-hidden="true" />
        </span>
        <p className="mt-3 text-sm font-black text-white">{copy.hint}</p>
        <p
          dir="ltr"
          className="mx-auto mt-2 w-fit rounded-lg bg-black/35 px-2.5 py-1 font-mono text-[10px] text-[#C4B5FD]"
        >
          public/images/profile/yehia-about.jpg
        </p>
      </div>

      <div className="relative z-10">
        <p
          dir="ltr"
          className="text-3xl leading-[1.05] font-black tracking-tight text-white"
        >
          BUILD.
          <br />
          TEACH.
          <br />
          <span className="mt-1 inline-block bg-[#B02C8F] px-2.5 py-0.5 text-white">
            IMPACT.
          </span>
        </p>
        <p className="mt-3 text-sm font-bold text-[#C4B5FD]">{copy.role}</p>
      </div>
    </div>
  );
}
