"use client";

import { useMemo, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { Search, X } from "lucide-react";
import { ResourceCard } from "./resource-card";
import { resourceCategoryLabels } from "@/content/resources/articles";
import { cn } from "@/lib/utils";
import type {
  Resource,
  ResourceCategoryKey,
  SupportedLocale,
} from "@/types";

type ResourcesExplorerProps = {
  resources: Resource[];
  initialCategory?: ResourceCategoryKey | "all";
};

const RESOURCE_CATEGORIES: Array<ResourceCategoryKey | "all"> = [
  "all",
  "ai-tools",
  "prompt-engineering",
  "ai-for-students",
  "ai-for-educators",
  "ai-productivity",
  "tutorials-guides",
];

export function ResourcesExplorer({
  resources,
  initialCategory = "all",
}: ResourcesExplorerProps) {
  const locale = useLocale() as SupportedLocale;
  const t = useTranslations("resources");
  const prefersReducedMotion = useReducedMotion();
  const [query, setQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState<
    ResourceCategoryKey | "all"
  >(initialCategory);

  const filteredResources = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return resources.filter((item) => {
      const matchesCategory =
        activeCategory === "all" || item.categoryKey === activeCategory;
      if (!matchesCategory) return false;
      if (!normalizedQuery) return true;

      const searchableText = [
        item.title,
        item.excerpt,
        item.content,
        item.category,
        ...item.keyTakeaways,
      ]
        .join(" ")
        .toLowerCase();

      return searchableText.includes(normalizedQuery);
    });
  }, [resources, query, activeCategory]);

  const handleReset = () => {
    setQuery("");
    setActiveCategory("all");
  };

  return (
    <div>
      {/* Tactile Search & Sliding Category Filter Header */}
      <div className="mx-auto mb-10 max-w-3xl space-y-5">
        <div className="relative">
          <label htmlFor="resource-search-input" className="sr-only">
            {t("searchLabel")}
          </label>
          <Search
            className="pointer-events-none absolute start-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[#7C3AED]"
            aria-hidden="true"
          />
          <input
            id="resource-search-input"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t("searchPlaceholder")}
            className="w-full rounded-2xl border-2 border-[#1A0B33] bg-white py-3.5 ps-12 pe-10 text-sm font-bold text-[#1A0B33] shadow-[4px_4px_0_#1A0B33] transition-shadow placeholder:font-medium placeholder:text-[#7A6A96] focus:border-[#7C3AED] focus:shadow-[6px_6px_0_#7C3AED] focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label={t("resetFilters")}
              className="absolute end-3.5 top-1/2 -translate-y-1/2 rounded-lg p-1 text-[#7A6A96] hover:bg-slate-100 hover:text-[#1A0B33]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap justify-center gap-2">
          {RESOURCE_CATEGORIES.map((category) => {
            const active = activeCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => setActiveCategory(category)}
                aria-pressed={active}
                className={cn(
                  "relative rounded-full px-4 py-2 text-xs font-extrabold transition-colors sm:text-sm",
                  active
                    ? "text-white"
                    : "border-[1.5px] border-[#E7DFF4] bg-white text-[#1A0B33] hover:border-[#1A0B33]"
                )}
              >
                {active && (
                  <motion.span
                    layoutId="resource-filter-pill"
                    transition={{ type: "spring", stiffness: 360, damping: 28 }}
                    className="absolute inset-0 rounded-full border-[1.5px] border-[#1A0B33] bg-[#1A0B33] shadow-[3px_3px_0_#7C3AED]"
                  />
                )}
                <span className="relative z-10">
                  {resourceCategoryLabels[category][locale]}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Results with Animated Layout Transitions */}
      {filteredResources.length > 0 ? (
        <motion.div
          layout={!prefersReducedMotion}
          className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3"
        >
          <AnimatePresence mode="popLayout">
            {filteredResources.map((resource) => (
              <motion.div
                key={resource.slug}
                layout={!prefersReducedMotion}
                initial={
                  prefersReducedMotion
                    ? false
                    : { opacity: 0, scale: 0.92, y: 16 }
                }
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={
                  prefersReducedMotion
                    ? undefined
                    : { opacity: 0, scale: 0.92, y: 10 }
                }
                transition={{ type: "spring", stiffness: 260, damping: 24 }}
              >
                <ResourceCard resource={resource} />
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      ) : (
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="mx-auto max-w-xl rounded-[28px] border-2 border-dashed border-[#1A0B33] bg-white px-6 py-14 text-center"
        >
          <p className="text-xl font-black text-[#1A0B33]">
            {t("noResultsTitle")}
          </p>
          <p className="mx-auto mt-2 max-w-md text-sm font-medium text-[#7A6A96]">
            {t("noResultsDescription")}
          </p>
          <button
            type="button"
            onClick={handleReset}
            className="neo-btn-blue mt-6 inline-flex items-center rounded-xl px-5 py-2.5 text-sm font-extrabold"
          >
            {t("resetFilters")}
          </button>
        </motion.div>
      )}
    </div>
  );
}
