import { z } from "zod";

const applicationStatus = z.enum([
  "WISHLIST",
  "APPLIED",
  "ASSESSMENT",
  "INTERVIEW",
  "OFFER",
  "REJECTED",
  "WITHDRAWN",
]);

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
    .nullable()
    .optional(),

  jobUrl: z.url()
    .nullable()
    .optional(),

  location: z.string()
    .trim()
    .max(120)
    .nullable()
    .optional(),

  status: applicationStatus.optional(),

  appliedAt: z.preprocess(
    (value) => value === "" ? undefined : value,
    z.coerce.date().nullable().optional()
  ),

  notes: z.string()
    .trim()
    .max(5000)
    .nullable()
    .optional(),
};

const applicationSchema = z.object(applicationFields);

export const createApplicationSchema = applicationSchema;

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
