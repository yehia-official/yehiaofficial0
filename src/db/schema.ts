import {
  pgTable,
  serial,
  text,
  boolean,
  timestamp,
  jsonb,
} from "drizzle-orm/pg-core";

export const inquiries = pgTable("inquiries", {
  id: serial("id").primaryKey(),
  referenceCode: text("reference_code").notNull().unique(),
  kind: text("kind").notNull(), // "contact" | "institution"
  locale: text("locale").notNull(), // "ar" | "en"
  fullName: text("full_name").notNull(),
  email: text("email").notNull(),
  inquiryType: text("inquiry_type").notNull(),
  message: text("message").notNull(),
  institutionName: text("institution_name"),
  institutionType: text("institution_type"),
  targetAudience: text("target_audience"),
  estimatedParticipants: text("estimated_participants"),
  trainingInterests: jsonb("training_interests").$type<string[]>(),
  preferredDelivery: text("preferred_delivery"),
  preferredDate: text("preferred_date"),
  emailDispatched: boolean("email_dispatched").default(false).notNull(),
  ipHash: text("ip_hash"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export type Inquiry = typeof inquiries.$inferSelect;
export type NewInquiry = typeof inquiries.$inferInsert;
