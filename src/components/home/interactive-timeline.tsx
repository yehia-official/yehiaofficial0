"use client";

import { useRef } from "react";
import {
  motion,
  useScroll,
  useSpring,
  useReducedMotion,
} from "framer-motion";
import { TiltCard } from "@/components/ui/motion-primitives";

type TimelineStep = {
  num: string;
  badge?: string;
  title: string;
  desc: string;
};

type InteractiveTimelineProps = {
  eyebrow: string;
  isAr: boolean;
  steps: TimelineStep[];
};

export function InteractiveTimeline({
  eyebrow,
  isAr,
  steps,
}: InteractiveTimelineProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start 75%", "end 65%"],
  });

  const smoothScaleY = useSpring(scrollYProgress, {
    stiffness: 160,
    damping: 26,
    restDelta: 0.001,
  });

  return (
    <section className="bg-white py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-40px" }}
          transition={{ type: "spring", stiffness: 200, damping: 22 }}
          className="mx-auto max-w-2xl text-center"
        >
          <span className="eyebrow-tag">{eyebrow}</span>
          <h2 className="mt-3 text-3xl leading-[1.4] font-black tracking-tight text-[#1A0B33] sm:text-5xl">
            {isAr ? (
              <>
                ليه التدريب هنا{" "}
                <span className="word-box -rotate-1">مختلف فعلاً؟</span>
              </>
            ) : (
              <>
                Why This Approach{" "}
                <span className="word-box -rotate-1">Actually Works</span>
              </>
            )}
          </h2>
        </motion.div>

        <div ref={containerRef} className="relative mt-16">
          {/* Background Dashed Track (Desktop) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-4 bottom-4 left-1/2 hidden w-[2px] -translate-x-1/2 bg-[repeating-linear-gradient(#D9CDEE_0_8px,transparent_8px_15px)] md:block"
          />

          {/* Live Scroll-Filling Laser Line (Desktop) */}
          {!prefersReducedMotion && (
            <motion.div
              aria-hidden="true"
              style={{ scaleY: smoothScaleY }}
              className="pointer-events-none absolute top-4 bottom-4 left-1/2 z-10 hidden w-[4px] -translate-x-1/2 origin-top rounded-full bg-[#7C3AED] shadow-[0_0_18px_rgba(124,58,237,0.55)] md:block"
            />
          )}

          <div className="space-y-10 md:space-y-12">
            {steps.map((step, index) => {
              const isEven = index % 2 === 1;
              return (
                <TimelineRow
                  key={step.num}
                  step={step}
                  isEven={isEven}
                  isAr={isAr}
                  prefersReducedMotion={Boolean(prefersReducedMotion)}
                />
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

function TimelineRow({
  step,
  isEven,
  isAr,
  prefersReducedMotion,
}: {
  step: TimelineStep;
  isEven: boolean;
  isAr: boolean;
  prefersReducedMotion: boolean;
}) {
  const slideDir = isEven ? (isAr ? -32 : 32) : isAr ? 32 : -32;

  const cardElement = (
    <motion.div
      initial={prefersReducedMotion ? false : { opacity: 0, x: slideDir, y: 16 }}
      whileInView={{ opacity: 1, x: 0, y: 0 }}
      viewport={{ once: true, amount: 0.45 }}
      transition={{ type: "spring", stiffness: 210, damping: 22 }}
    >
      <TiltCard maxTilt={5}>
        <div className="relative rounded-[24px] border-2 border-[#1A0B33] bg-white p-7 shadow-[6px_6px_0_#1A0B33] transition-colors duration-300 group-hover:border-[#7C3AED]">
          {/* Mobile Number Badge */}
          <div className="mb-3 flex items-center justify-between md:hidden">
            <span
              dir="ltr"
              className="rounded-lg bg-[#7C3AED] px-2.5 py-1 text-xs font-black text-white"
            >
              {step.num}
            </span>
            {step.badge && (
              <span className="rounded-full bg-[#1A0B33] px-3 py-1 text-[11px] font-extrabold text-white">
                {step.badge}
              </span>
            )}
          </div>

          {step.badge && (
            <span className="mb-3 hidden rounded-full bg-[#1A0B33] px-3 py-1 text-[11px] font-extrabold text-white md:inline-block">
              {step.badge}
            </span>
          )}
          <h3 className="text-xl font-black text-[#1A0B33]">{step.title}</h3>
          <p className="mt-2.5 text-sm leading-relaxed font-semibold text-[#7A6A96]">
            {step.desc}
          </p>
        </div>
      </TiltCard>
    </motion.div>
  );

  const numberElement = (
    <motion.div
      dir="ltr"
      initial={prefersReducedMotion ? false : { opacity: 0.35, scale: 0.88 }}
      whileInView={{ opacity: 1, scale: 1 }}
      viewport={{ once: false, amount: 0.6 }}
      transition={{ type: "spring", stiffness: 220, damping: 20 }}
      className="stroke-num hidden text-center text-7xl leading-none font-black select-none md:block lg:text-[90px]"
    >
      {step.num}
    </motion.div>
  );

  return (
    <div className="group grid grid-cols-1 items-center gap-4 md:grid-cols-[1fr_80px_1fr] md:gap-0">
      {/* Slot 1 */}
      <div className={isEven ? "hidden md:block" : ""}>
        {!isEven ? cardElement : numberElement}
      </div>

      {/* Center Animated Node */}
      <div className="relative z-20 hidden justify-center md:flex">
        <motion.span
          initial={prefersReducedMotion ? false : { scale: 0.7 }}
          whileInView={{ scale: 1.15 }}
          viewport={{ once: false, amount: 0.6 }}
          transition={{ type: "spring", stiffness: 300, damping: 18 }}
          className="grid h-6 w-6 place-items-center rounded-full border-4 border-[#7C3AED] bg-white shadow-[0_0_0_6px_rgba(124,58,237,0.18)] group-hover:bg-[#7C3AED]"
        />
      </div>

      {/* Slot 2 */}
      <div>{isEven ? cardElement : numberElement}</div>
    </div>
  );
}
