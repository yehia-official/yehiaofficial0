"use client";

import { useRef } from "react";
import {
  motion,
  useScroll,
  useVelocity,
  useSpring,
  useTransform,
  useMotionValue,
  useAnimationFrame,
  useReducedMotion,
} from "framer-motion";

const MARQUEE_ITEMS = [
  "AI IN EDUCATION",
  "GENERATIVE AI",
  "PROMPT ENGINEERING",
  "AI FOR STUDENTS",
  "AI FOR EDUCATORS",
  "WORKFLOW AUTOMATION",
  "GENAI PRODUCTS",
  "RESPONSIBLE AI",
];

function wrap(min: number, max: number, v: number) {
  const rangeSize = max - min;
  return ((((v - min) % rangeSize) + rangeSize) % rangeSize) + min;
}

export function MarqueeStrip() {
  const prefersReducedMotion = useReducedMotion();
  const baseX = useMotionValue(0);
  const { scrollY } = useScroll();
  const scrollVelocity = useVelocity(scrollY);
  const smoothVelocity = useSpring(scrollVelocity, {
    damping: 50,
    stiffness: 400,
  });
  const velocityFactor = useTransform(smoothVelocity, [0, 1000], [0, 3.8], {
    clamp: false,
  });

  const directionFactor = useRef<number>(1);

  useAnimationFrame((_, delta) => {
    if (prefersReducedMotion) return;
    let moveBy = directionFactor.current * -3.4 * (delta / 1000);

    const vf = velocityFactor.get();
    if (vf < 0) {
      directionFactor.current = -1;
    } else if (vf > 0) {
      directionFactor.current = 1;
    }

    moveBy += directionFactor.current * moveBy * Math.abs(vf);
    baseX.set(baseX.get() + moveBy);
  });

  const x = useTransform(baseX, (v) => `${wrap(-50, 0, v)}%`);

  const repeated = [
    ...MARQUEE_ITEMS,
    ...MARQUEE_ITEMS,
    ...MARQUEE_ITEMS,
    ...MARQUEE_ITEMS,
  ];

  return (
    <div
      aria-hidden="true"
      dir="ltr"
      className="relative z-20 mt-16 overflow-x-clip py-4 sm:mt-22"
    >
      {/* Counter-tilted dark accent ribbon behind */}
      <div className="pointer-events-none absolute inset-x-[-24px] top-1/2 h-13 -translate-y-1/2 rotate-[1.4deg] bg-[#1A0B33]" />

      {/* Main Velocity-Responsive Electric Blue Ribbon */}
      <div className="relative -mx-5 -rotate-[1.6deg] overflow-hidden border-y-[3px] border-[#1A0B33] bg-[#7C3AED] py-3.5 text-white shadow-[0_14px_30px_-12px_rgba(26,11,51,0.5)]">
        <motion.div
          style={prefersReducedMotion ? undefined : { x }}
          className="flex w-max items-center gap-9 text-lg font-black tracking-wider uppercase sm:text-xl"
        >
          {repeated.map((label, idx) => (
            <span
              key={`${label}-${idx}`}
              className="flex items-center gap-9 whitespace-nowrap"
            >
              <span>{label}</span>
              <span className="text-sm text-[#C4B5FD]">✦</span>
            </span>
          ))}
        </motion.div>
      </div>
    </div>
  );
}
