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
    <motion.figure
      initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.65, ease: "easeOut", delay: 0.08 }}
      className={cn("relative mx-auto w-full max-w-[470px] pb-8", className)}
    >
      <div
        aria-hidden="true"
        className="absolute inset-x-[7%] top-[7%] bottom-[8%] -rotate-[3deg] border border-[#D8CBE8] bg-[#EDE7F5]"
      />
      <div className="relative mx-auto aspect-[4/4.7] w-[84%] overflow-hidden rounded-[5px] bg-[#1A0B33] shadow-[0_24px_60px_-38px_rgba(26,11,51,0.5)] ring-1 ring-[#1A0B33]/10">
        {activeImage ? (
          <Image
            src={activeImage}
            alt={alt}
            fill
            priority={priority}
            sizes="(max-width: 768px) 82vw, 390px"
            className="object-cover object-[50%_30%]"
            onError={() => setImageFailed(true)}
          />
        ) : (
          <HeroPlaceholder copy={copy} />
        )}
      </div>
      <figcaption className="absolute end-0 bottom-0 z-20 w-[76%] border border-[#E5DDEC] bg-white px-4 py-3.5 shadow-[0_14px_30px_-24px_rgba(26,11,51,0.38)] sm:px-5">
        <span dir="ltr" className="block text-[9px] font-extrabold tracking-[0.18em] text-[#8B7D98] uppercase">
          Yehia Mohammed / AI in Education
        </span>
        <span className="mt-1 block text-sm font-bold text-[#1A0B33]">
          {copy.role}
        </span>
      </figcaption>
      <span
        aria-hidden="true"
        dir="ltr"
        className="absolute top-[2%] start-[1%] text-[10px] font-bold tracking-[0.18em] text-[#8A7B96]"
      >
        FIELD NOTE 01
      </span>
    </motion.figure>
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
