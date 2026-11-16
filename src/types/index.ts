export type SupportedLocale = "ar" | "en";

export type AudienceSegment = "students" | "educators" | "institutions";

export type TrainingCategory =
  | "foundations"
  | "prompting"
  | "students"
  | "productivity"
  | "educators"
  | "pedagogy";

export type TrainingProgram = {
  slug: string;
  title: string;
  description: string;
  longDescription: string;
  audience: string[];
  audienceKeys: AudienceSegment[];
  category: TrainingCategory;
  level: string;
  duration?: string;
  deliveryFormat: string;
  learningOutcomes: string[];
  topics: string[];
  idealFor: string[];
  coverImage?: string;
  locale: SupportedLocale;
  status: "published" | "draft";
  isConceptProposal: boolean;
};

export type ResourceCategoryKey =
  | "ai-tools"
  | "prompt-engineering"
  | "ai-for-students"
  | "ai-for-educators"
  | "ai-productivity"
  | "tutorials-guides";

export type ResourceSection = {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
  callout?: {
    title: string;
    body: string;
  };
  promptExample?: {
    label: string;
    prompt: string;
  };
};

export type Resource = {
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  sections: ResourceSection[];
  keyTakeaways: string[];
  category: string;
  categoryKey: ResourceCategoryKey;
  audienceKeys: AudienceSegment[];
  coverImage?: string;
  readingTime?: number;
  publishedAt?: string;
  locale: SupportedLocale;
  status: "published" | "draft";
};

export type MetricConfigItem = {
  id: string;
  value: string;
  verified: boolean;
  status: "verified" | "draft";
  label: Record<SupportedLocale, string>;
  note: Record<SupportedLocale, string>;
};

export type SocialLinkItem = {
  id: "linkedin" | "github" | "x" | "youtube";
  label: string;
  url: string | null;
  status: "verified" | "placeholder";
  placeholderNote: Record<SupportedLocale, string>;
};

export type ImpactGalleryItem = {
  id: string;
  imagePath: string | null;
  isPlaceholder: boolean;
  category: Record<SupportedLocale, string>;
  title: Record<SupportedLocale, string>;
  description: Record<SupportedLocale, string>;
  assetHint: string;
};

export type VerifiedTestimonial = {
  id: string;
  verified: boolean;
  quote: Record<SupportedLocale, string>;
  authorName: Record<SupportedLocale, string>;
  authorRole: Record<SupportedLocale, string>;
  organization?: Record<SupportedLocale, string>;
  imagePath?: string;
  badge?: Record<SupportedLocale, string>;
  source?: "linkedin" | "chat" | "workshop";
  tag?: "bootcamp" | "university" | "school" | "general";
};

export type SelectedProject = {
  id: string;
  name: string;
  category: Record<SupportedLocale, string>;
  summary: Record<SupportedLocale, string>;
  focusAreas: Record<SupportedLocale, string[]>;
  url?: string | null;
};

export type CommunityInitiative = {
  id: string;
  name: Record<SupportedLocale, string>;
  roleContext: Record<SupportedLocale, string>;
  summary: Record<SupportedLocale, string>;
};
