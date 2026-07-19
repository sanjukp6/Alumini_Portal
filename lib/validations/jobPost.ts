import { z } from "zod";

export const opportunityTypes = [
  "full_time",
  "internship",
  "freelance",
  "hackathon",
  "workshop",
] as const;

export const jobPostSchema = z.object({
  title: z.string().trim().min(1, "Title is required").max(160),
  company: z.string().trim().min(1, "Company is required").max(160),
  opportunity_type: z.enum(opportunityTypes),
  description: z.string().trim().min(1, "Description is required").max(4000),
  required_skills: z.string().trim().max(500).optional().or(z.literal("")),
  location: z.string().trim().max(160).optional().or(z.literal("")),
  is_remote: z.coerce.boolean().default(false),
  salary_min: z.coerce.number().nonnegative().optional().or(z.nan()),
  salary_max: z.coerce.number().nonnegative().optional().or(z.nan()),
  salary_currency: z.string().trim().max(10).default("USD"),
  is_unpaid: z.coerce.boolean().default(false),
  application_deadline: z.string().trim().optional().or(z.literal("")),
  apply_link: z.string().trim().url("Must be a valid URL").optional().or(z.literal("")),
  target_departments: z.array(z.string().uuid()).default([]),
  target_batch_year_min: z.coerce.number().int().optional().or(z.nan()),
  target_batch_year_max: z.coerce.number().int().optional().or(z.nan()),
});

export const jobFiltersSchema = z.object({
  q: z.string().trim().optional(),
  opportunity_type: z.enum(opportunityTypes).optional(),
  location: z.string().trim().optional(),
  department: z.string().uuid().optional(),
});
