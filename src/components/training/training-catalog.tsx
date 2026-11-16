"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { ProgramCard } from "./program-card";
import { trainingCategoryLabels } from "@/content/training/programs";
import { cn } from "@/lib/utils";
import type {
  SupportedLocale,
  TrainingCategory,
  TrainingProgram,
} from "@/types";

type TrainingCatalogProps = {
  programs: TrainingProgram[];
};

const CATEGORIES: Array<TrainingCategory | "all"> = [
  "all",
  "foundations",
  "prompting",
  "students",
  "productivity",
  "educators",
  "pedagogy",
];

export function TrainingCatalog({ programs }: TrainingCatalogProps) {
  const locale = useLocale() as SupportedLocale;
  const t = useTranslations("training");
  const prefersReducedMotion = useReducedMotion();
  const [selectedCategory, setSelectedCategory] = useState<
    TrainingCategory | "all"
  >("all");

  const filtered =
    selectedCategory === "all"
      ? programs
      : programs.filter((program) => program.category === selectedCategory);

  return (
    <div>
      {/* Sliding Pill Filters */}
      <div
        role="group"
        aria-label={t("filterByCategory")}
        className="mb-10 flex flex-wrap justify-center gap-2.5"
      >
        {CATEGORIES.map((cat) => {
          const active = selectedCategory === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              aria-pressed={active}
              className={cn(
                "relative rounded-full px-5 py-2.5 text-sm font-extrabold transition-colors",
                active
                  ? "text-white"
                  : "border-[1.5px] border-[#E7DFF4] bg-white text-[#1A0B33] hover:border-[#1A0B33]"
              )}
            >
              {active && (
                <motion.span
                  layoutId="training-filter-pill"
                  transition={{ type: "spring", stiffness: 360, damping: 28 }}
                  className="absolute inset-0 rounded-full border-[1.5px] border-[#1A0B33] bg-[#1A0B33] shadow-[3px_3px_0_#7C3AED]"
                />
              )}
              <span className="relative z-10">
                {trainingCategoryLabels[cat][locale]}
              </span>
            </button>
          );
        })}
      </div>

      {/* Animated Layout Grid */}
      <motion.div
        layout={!prefersReducedMotion}
        className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3"
      >
        <AnimatePresence mode="popLayout">
          {filtered.map((program) => (
            <motion.div
              key={program.slug}
              layout={!prefersReducedMotion}
              initial={
                prefersReducedMotion ? false : { opacity: 0, scale: 0.92, y: 16 }
              }
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={
                prefersReducedMotion
                  ? undefined
                  : { opacity: 0, scale: 0.92, y: 10 }
              }
              transition={{ type: "spring", stiffness: 260, damping: 24 }}
            >
              <ProgramCard program={program} />
            </motion.div>
          ))}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
