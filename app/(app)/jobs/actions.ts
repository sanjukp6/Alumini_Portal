"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { jobPostSchema } from "@/lib/validations/jobPost";
import { getCurrentUserAndProfile } from "@/lib/data/profile";

export type JobActionState = { error?: string } | undefined;

function parseJobForm(formData: FormData) {
  return jobPostSchema.safeParse({
    title: formData.get("title"),
    company: formData.get("company"),
    opportunity_type: formData.get("opportunity_type"),
    description: formData.get("description"),
    required_skills: formData.get("required_skills") ?? "",
    location: formData.get("location") ?? "",
    is_remote: formData.get("is_remote") === "on",
    salary_min: formData.get("salary_min") || undefined,
    salary_max: formData.get("salary_max") || undefined,
    salary_currency: formData.get("salary_currency") || "USD",
    is_unpaid: formData.get("is_unpaid") === "on",
    application_deadline: formData.get("application_deadline") ?? "",
    apply_link: formData.get("apply_link") ?? "",
    target_departments: formData
      .getAll("target_departments")
      .filter((v): v is string => typeof v === "string"),
    target_batch_year_min: formData.get("target_batch_year_min") || undefined,
    target_batch_year_max: formData.get("target_batch_year_max") || undefined,
  });
}

export async function createJobPost(
  _prevState: JobActionState,
  formData: FormData,
): Promise<JobActionState> {
  const parsed = parseJobForm(formData);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  const { profile } = await getCurrentUserAndProfile();
  if (!profile || (profile.role !== "alumni" && profile.role !== "admin")) {
    return { error: "Only alumni can post opportunities" };
  }

  const supabase = await createClient();
  const skills = parsed.data.required_skills
    ? parsed.data.required_skills.split(",").map((s) => s.trim()).filter(Boolean)
    : [];

  const { data, error } = await supabase
    .from("job_posts")
    .insert({
      posted_by: profile.id,
      title: parsed.data.title,
      company: parsed.data.company,
      opportunity_type: parsed.data.opportunity_type,
      description: parsed.data.description,
      required_skills: skills,
      location: parsed.data.location || null,
      is_remote: parsed.data.is_remote,
      salary_min: Number.isFinite(parsed.data.salary_min) ? parsed.data.salary_min : null,
      salary_max: Number.isFinite(parsed.data.salary_max) ? parsed.data.salary_max : null,
      salary_currency: parsed.data.salary_currency,
      is_unpaid: parsed.data.is_unpaid,
      application_deadline: parsed.data.application_deadline || null,
      apply_link: parsed.data.apply_link || null,
      target_departments: parsed.data.target_departments,
      target_batch_year_min: Number.isFinite(parsed.data.target_batch_year_min)
        ? parsed.data.target_batch_year_min
        : null,
      target_batch_year_max: Number.isFinite(parsed.data.target_batch_year_max)
        ? parsed.data.target_batch_year_max
        : null,
      status: "published",
    })
    .select("id")
    .single();

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/jobs");
  redirect(`/jobs/${data.id}`);
}

export async function updateJobPost(
  jobId: string,
  _prevState: JobActionState,
  formData: FormData,
): Promise<JobActionState> {
  const parsed = parseJobForm(formData);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  const supabase = await createClient();
  const skills = parsed.data.required_skills
    ? parsed.data.required_skills.split(",").map((s) => s.trim()).filter(Boolean)
    : [];

  const { error } = await supabase
    .from("job_posts")
    .update({
      title: parsed.data.title,
      company: parsed.data.company,
      opportunity_type: parsed.data.opportunity_type,
      description: parsed.data.description,
      required_skills: skills,
      location: parsed.data.location || null,
      is_remote: parsed.data.is_remote,
      salary_min: Number.isFinite(parsed.data.salary_min) ? parsed.data.salary_min : null,
      salary_max: Number.isFinite(parsed.data.salary_max) ? parsed.data.salary_max : null,
      salary_currency: parsed.data.salary_currency,
      is_unpaid: parsed.data.is_unpaid,
      application_deadline: parsed.data.application_deadline || null,
      apply_link: parsed.data.apply_link || null,
      target_departments: parsed.data.target_departments,
      target_batch_year_min: Number.isFinite(parsed.data.target_batch_year_min)
        ? parsed.data.target_batch_year_min
        : null,
      target_batch_year_max: Number.isFinite(parsed.data.target_batch_year_max)
        ? parsed.data.target_batch_year_max
        : null,
    })
    .eq("id", jobId);

  if (error) {
    return { error: error.message };
  }

  revalidatePath(`/jobs/${jobId}`);
  redirect(`/jobs/${jobId}`);
}

export async function setJobStatus(
  jobId: string,
  status: "published" | "closed",
  _formData: FormData,
) {
  const supabase = await createClient();
  const { error } = await supabase
    .from("job_posts")
    .update({ status })
    .eq("id", jobId);
  if (error) throw new Error(error.message);
  revalidatePath("/jobs");
  revalidatePath(`/jobs/${jobId}`);
}

export async function deleteJobPost(jobId: string, _formData: FormData) {
  const supabase = await createClient();
  const { error } = await supabase.from("job_posts").delete().eq("id", jobId);
  if (error) throw new Error(error.message);
  revalidatePath("/jobs");
  redirect("/jobs");
}
