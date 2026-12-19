"use client";

import { motion, useReducedMotion } from "framer-motion";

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
  const prefersReducedMotion = useReducedMotion();

  return (
    <section className="bg-white py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-40px" }}
          transition={{ duration: 0.45, ease: "easeOut" }}
          className="grid grid-cols-1 items-end gap-5 border-b border-[#E4DBED] pb-8 md:grid-cols-[0.8fr_1.2fr]"
        >
          <span className="eyebrow-tag">{eyebrow}</span>
          <h2 className="max-w-[15ch] text-3xl leading-[1.15] font-semibold tracking-tight text-[#1A0B33] sm:text-5xl">
            {isAr ? (
              <>
                ليه التدريب هنا <span className="word-box">مختلف فعلاً؟</span>
              </>
            ) : (
              <>
                Why this approach <span className="word-box">works.</span>
              </>
            )}
          </h2>
        </motion.div>

        <div className="mt-4">
          {steps.map((step, index) => (
            <motion.article
              key={step.num}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.28 }}
              transition={{
                duration: 0.4,
                delay: Math.min(index * 0.045, 0.14),
                ease: "easeOut",
              }}
              className="grid grid-cols-[54px_1fr] gap-x-4 gap-y-2 border-b border-[#E4DBED] py-7 sm:grid-cols-[72px_1fr] sm:gap-x-7 sm:py-8 lg:grid-cols-[100px_1fr_1fr] lg:items-start lg:gap-x-10"
            >
              <span
                dir="ltr"
                className="font-display pt-0.5 text-3xl font-medium tracking-tight text-[#B8A7CC] sm:text-4xl"
              >
                {step.num}
              </span>
              <div>
                {step.badge && (
                  <span className="mb-2 inline-block text-[10px] font-extrabold tracking-[0.14em] text-[#7C3AED] uppercase">
                    {step.badge}
                  </span>
                )}
                <h3 className="max-w-[24ch] text-xl leading-snug font-bold text-[#1A0B33] sm:text-2xl">
                  {step.title}
                </h3>
              </div>
              <p className="col-start-2 max-w-[54ch] text-sm leading-[1.9] font-medium text-[#746A80] lg:col-start-auto lg:pt-1">
                {step.desc}
              </p>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
