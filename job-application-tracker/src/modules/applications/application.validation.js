import { z } from "zod";


// 1. Reusable enum
const applicationStatus = z.enum([
  "WISHLIST",
  "APPLIED",
  "ASSESSMENT",
  "INTERVIEW",
  "OFFER",
  "REJECTED",
  "WITHDRAWN",
]);

// 2. Reusable field definitions
const applicationFields = {
  company: z.string()
    .trim()
    .min(2, { error: "Company name must be at least 2 characters." })
    .max(120),

  jobTitle: z.string()
    .trim()
    .min(2, { error: "Job title must be at least 2 characters." })
    .max(120),

  jobDescription: z.string()
    .trim()
    .max(10000)
    .optional(),

  jobUrl: z.url().optional(),

  location: z.string()
    .trim()
    .max(120)
    .optional(),

  status: applicationStatus.optional(),

  appliedAt: z.preprocess(
    (value) => value === "" ? undefined : value,
    z.coerce.date().nullable().optional()
  ),

  notes: z.string()
    .trim()
    .max(5000)
    .optional(),
};

// 3. Base application schema
const applicationSchema = z.object(applicationFields);

// 4. Create schema
export const createApplicationSchema = applicationSchema;

// 5. Update schema
export const updateApplicationSchema = applicationSchema
  .partial()
  .refine(
    (data) => Object.values(data).some(
      (value) => value !== undefined
    ),
    {
      error: "At least one field must be provided.",
    }
  );


/*export const applicationSummarySchema = applicationSchema.pick({
  company: true,
  jobTitle: true,
  status: true,
});

export const applicationWithoutNotesSchema = applicationSchema.omit({
  notes: true
});

export const applicationWithSourceSchema = applicationSchema.extend({
  source: z.string().trim().max(5000).optional(),
});*/