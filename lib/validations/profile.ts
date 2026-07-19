import { z } from "zod";

const onboardingContactFields = {
  location_city: z.string().trim().max(120).optional().or(z.literal("")),
  location_country: z.string().trim().max(120).optional().or(z.literal("")),
  phone: z.string().trim().max(40).optional().or(z.literal("")),
  linkedin_url: z
    .string()
    .trim()
    .url("Must be a valid URL")
    .optional()
    .or(z.literal("")),
};

export const studentOnboardingSchema = z.object({
  full_name: z.string().trim().min(1, "Full name is required").max(120),
  batch_year: z.coerce.number().int().min(1950).max(2100),
  department_id: z.string().uuid("Select a department"),
  skills: z.string().trim().max(500).optional().or(z.literal("")),
  bio: z.string().trim().max(1000).optional().or(z.literal("")),
  ...onboardingContactFields,
  show_email: z.coerce.boolean().default(false),
  show_phone: z.coerce.boolean().default(false),
  show_location: z.coerce.boolean().default(true),
});

export const alumniOnboardingSchema = z.object({
  full_name: z.string().trim().min(1, "Full name is required").max(120),
  batch_year: z.coerce.number().int().min(1950).max(2100),
  department_id: z.string().uuid("Select a department"),
  current_company: z.string().trim().min(1, "Current company is required").max(160),
  job_title: z.string().trim().min(1, "Job title is required").max(160),
  industry_id: z.string().uuid().optional().or(z.literal("")),
  skills: z.string().trim().max(500).optional().or(z.literal("")),
  bio: z.string().trim().max(1000).optional().or(z.literal("")),
  ...onboardingContactFields,
  show_email: z.coerce.boolean().default(false),
  show_phone: z.coerce.boolean().default(false),
  show_location: z.coerce.boolean().default(true),
  show_company: z.coerce.boolean().default(true),
  show_job_title: z.coerce.boolean().default(true),
});

export const profileEditSchema = z.object({
  full_name: z.string().trim().min(1, "Full name is required").max(120),
  batch_year: z.coerce.number().int().min(1950).max(2100).optional(),
  department_id: z.string().uuid().optional().or(z.literal("")),
  industry_id: z.string().uuid().optional().or(z.literal("")),
  current_company: z.string().trim().max(160).optional().or(z.literal("")),
  job_title: z.string().trim().max(160).optional().or(z.literal("")),
  location_city: z.string().trim().max(120).optional().or(z.literal("")),
  location_country: z.string().trim().max(120).optional().or(z.literal("")),
  bio: z.string().trim().max(1000).optional().or(z.literal("")),
  skills: z.string().trim().max(500).optional().or(z.literal("")),
  phone: z.string().trim().max(40).optional().or(z.literal("")),
  linkedin_url: z
    .string()
    .trim()
    .url("Must be a valid URL")
    .optional()
    .or(z.literal("")),
  show_email: z.coerce.boolean().default(false),
  show_phone: z.coerce.boolean().default(false),
  show_location: z.coerce.boolean().default(true),
  show_company: z.coerce.boolean().default(true),
  show_job_title: z.coerce.boolean().default(true),
});

export const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email"),
  password: z.string().min(1, "Password is required"),
});

export const registerSchema = z
  .object({
    email: z.string().trim().email("Enter a valid email"),
    password: z.string().min(8, "Password must be at least 8 characters"),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });
