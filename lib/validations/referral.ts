import { z } from "zod";

export const referralRequestSchema = z.object({
  job_post_id: z.string().uuid(),
  message: z.string().trim().max(1000).optional().or(z.literal("")),
  resume_url: z.string().trim().url("Must be a valid URL").optional().or(z.literal("")),
});

export const referralDecisionSchema = z.object({
  referral_id: z.string().uuid(),
  decision: z.enum(["approved", "rejected", "hired"]),
  decision_note: z.string().trim().max(500).optional().or(z.literal("")),
});
