import { createClient } from "@/lib/supabase/server";
import type { ReferralRequest } from "@/lib/types";

export async function getReferralsForStudent(studentId: string) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("referral_requests")
    .select("*")
    .eq("student_id", studentId)
    .order("created_at", { ascending: false });
  return (data ?? []) as ReferralRequest[];
}

export async function getReferralsForAlumni(alumniId: string) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("referral_requests")
    .select("*")
    .eq("alumni_id", alumniId)
    .order("created_at", { ascending: false });
  return (data ?? []) as ReferralRequest[];
}

export async function getReferralForJobAndStudent(
  jobPostId: string,
  studentId: string,
) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("referral_requests")
    .select("*")
    .eq("job_post_id", jobPostId)
    .eq("student_id", studentId)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle<ReferralRequest>();
  return data;
}
