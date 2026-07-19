import { z } from "zod";

export const importRowSchema = z.object({
  email: z.string().trim().email(),
  full_name: z.string().trim().max(120).optional().or(z.literal("")),
  batch_year: z.coerce.number().int().min(1950).max(2100).optional(),
  department: z.string().trim().max(160).optional().or(z.literal("")),
  current_company: z.string().trim().max(160).optional().or(z.literal("")),
  job_title: z.string().trim().max(160).optional().or(z.literal("")),
  location_city: z.string().trim().max(120).optional().or(z.literal("")),
  location_country: z.string().trim().max(120).optional().or(z.literal("")),
});

export type ImportRow = z.infer<typeof importRowSchema>;
