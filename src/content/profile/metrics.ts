import type { MetricConfigItem } from "@/types";

/**
 * Metrics Configuration
 * IMPORTANT: Only items with `verified: true` and `status: "verified"` are rendered
 * as live statistics on the public website. Draft figures (including the unconfirmed
 * 350 learners draft figure) remain hidden from live claim display until verified.
 */
export const metricsConfig: MetricConfigItem[] = [
  {
    id: "learners-reached",
    value: "350+",
    verified: false,
    status: "draft",
    label: {
      en: "Learners Reached",
      ar: "متعلّم ومشارك",
    },
    note: {
      en: "Draft figure prepared for review; awaiting final verification before live publication.",
      ar: "رقم مسودة قيد المراجعة والتوثيق قبل النشر كإحصائية رسمية.",
    },
  },
  {
    id: "training-sessions",
    value: "TBD",
    verified: false,
    status: "draft",
    label: {
      en: "Training Sessions",
      ar: "جلسات تدريبية",
    },
    note: {
      en: "Awaiting verified session count.",
      ar: "بانتظار توثيق العدد الرسمي للجلسات.",
    },
  },
  {
    id: "educational-initiatives",
    value: "TBD",
    verified: false,
    status: "draft",
    label: {
      en: "Educational Initiatives",
      ar: "مبادرات تعليمية",
    },
    note: {
      en: "Awaiting verified initiative count.",
      ar: "بانتظار توثيق عدد المبادرات التعليمية.",
    },
  },
  {
    id: "ai-workshops",
    value: "TBD",
    verified: false,
    status: "draft",
    label: {
      en: "AI Workshops",
      ar: "ورش عمل الذكاء الاصطناعي",
    },
    note: {
      en: "Awaiting verified workshop count.",
      ar: "بانتظار توثيق عدد الورش التدريبية.",
    },
  },
];

export function getVerifiedMetrics(): MetricConfigItem[] {
  return metricsConfig.filter(
    (metric) => metric.verified === true && metric.status === "verified"
  );
}
