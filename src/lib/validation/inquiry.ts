import { z } from "zod";

export const contactInquirySchema = z.object({
  kind: z.literal("contact"),
  locale: z.enum(["ar", "en"]),
  fullName: z.string().trim().min(2, { message: "nameMin" }).max(120),
  email: z.string().trim().email({ message: "emailInvalid" }).max(180),
  inquiryType: z.enum(
    ["training", "partnership", "speaking", "collaboration", "general"],
    { message: "inquiryTypeRequired" }
  ),
  message: z.string().trim().min(20, { message: "messageMin" }).max(4000),
  privacyConsent: z.boolean().refine((accepted) => accepted, {
    message: "privacyConsentRequired",
  }),
  website: z.string().max(200).optional().default(""), // Honeypot field
  formStartedAt: z.number().optional(),
});

export const institutionalInquirySchema = z.object({
  kind: z.literal("institution"),
  locale: z.enum(["ar", "en"]),
  institutionName: z
    .string()
    .trim()
    .min(2, { message: "institutionMin" })
    .max(160),
  contactPerson: z
    .string()
    .trim()
    .min(2, { message: "contactPersonMin" })
    .max(120),
  email: z.string().trim().email({ message: "emailInvalid" }).max(180),
  institutionType: z.enum([
    "university",
    "school",
    "academy",
    "training_center",
    "student_org",
  ]),
  targetAudience: z.enum(["students", "faculty", "mixed", "staff"]),
  estimatedParticipants: z
    .string()
    .trim()
    .min(1, { message: "participantsMin" })
    .max(100),
  trainingInterests: z
    .array(z.string().trim().min(1))
    .min(1, { message: "interestsMin" })
    .max(10),
  preferredDelivery: z.enum(["in_person", "online", "hybrid", "flexible"]),
  preferredDate: z.string().trim().max(120).optional().default(""),
  additionalRequirements: z
    .string()
    .trim()
    .min(20, { message: "messageMin" })
    .max(4000),
  privacyConsent: z.boolean().refine((accepted) => accepted, {
    message: "privacyConsentRequired",
  }),
  website: z.string().max(200).optional().default(""), // Honeypot field
  formStartedAt: z.number().optional(),
});

export const unifiedInquirySchema = z.discriminatedUnion("kind", [
  contactInquirySchema,
  institutionalInquirySchema,
]);

export type ContactInquiryInput = z.infer<typeof contactInquirySchema>;
export type InstitutionalInquiryInput = z.infer<
  typeof institutionalInquirySchema
>;
export type UnifiedInquiryInput = z.infer<typeof unifiedInquirySchema>;
