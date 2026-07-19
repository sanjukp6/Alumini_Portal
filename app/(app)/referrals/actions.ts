"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUserAndProfile } from "@/lib/data/profile";
import {
  referralRequestSchema,
  referralDecisionSchema,
} from "@/lib/validations/referral";

export type ReferralActionState =
  | { error?: string; success?: boolean }
  | undefined;

export async function requestReferral(
  _prevState: ReferralActionState,
  formData: FormData,
): Promise<ReferralActionState> {
  const parsed = referralRequestSchema.safeParse({
    job_post_id: formData.get("job_post_id"),
    message: formData.get("message") ?? "",
    resume_url: formData.get("resume_url") ?? "",
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  const { profile } = await getCurrentUserAndProfile();
  if (!profile || profile.role !== "student") {
    return { error: "Only students can request referrals" };
  }

  const supabase = await createClient();
  const { data: job } = await supabase
    .from("job_posts")
    .select("id, title, company, posted_by, status")
    .eq("id", parsed.data.job_post_id)
    .maybeSingle();

  if (!job || job.status !== "published") {
    return { error: "This opportunity is no longer available" };
  }

  const { error } = await supabase.from("referral_requests").insert({
    job_post_id: job.id,
    job_title_snapshot: job.title,
    company_snapshot: job.company,
    student_id: profile.id,
    alumni_id: job.posted_by,
    message: parsed.data.message || null,
    resume_url: parsed.data.resume_url || null,
  });

  if (error) {
    if (error.code === "23505") {
      return { error: "You already have a pending request for this opportunity" };
    }
    return { error: error.message };
  }

  revalidatePath(`/jobs/${job.id}`);
  revalidatePath("/referrals");
  return { success: true };
}

export async function decideReferral(
  _prevState: ReferralActionState,
  formData: FormData,
): Promise<ReferralActionState> {
  const parsed = referralDecisionSchema.safeParse({
    referral_id: formData.get("referral_id"),
    decision: formData.get("decision"),
    decision_note: formData.get("decision_note") ?? "",
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("referral_requests")
    .update({
      status: parsed.data.decision,
      decision_note: parsed.data.decision_note || null,
    })
    .eq("id", parsed.data.referral_id);

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/referrals");
  return { success: true };
}
