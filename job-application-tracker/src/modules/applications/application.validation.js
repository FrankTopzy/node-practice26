import { z } from "zod";

const applicationStatus = z.enum([
  "WISHLIST",
  "APPLIED",
  "ASSESSMENT",
  "INTERVIEW",
  "OFFER",
  "REJECTED",
  "WITHDRAWN",
])

export const createApplicationSchema = z.object({
  company: z.string().trim().min(2, {error: "Company name must be at least 2 characters."}).max(120),

  jobTitle: z.string().trim().min(2, { error: "Job title must be at least 2 characters"}).max(120),

  jobDescription: z.string().trim().max(10000).optional(),

  jobUrl: z.url().optional(),

  location: z.string().trim().max(120).optional(),

  status: applicationStatus.optional(),

  appliedAt: z.preprocess(
    (value) => value === "" ? undefined : value,
    z.coerce.date().nullable().optional()
  ),

  notes: z.string().trim().max(5000).optional(),
})

export const updateApplicationSchema = createApplicationSchema.partial().refine(
  (data) => Object.keys(data).length > 0,
  {
    error: "At least one field must be provided.",
  }
)