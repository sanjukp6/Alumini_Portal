"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { profileEditSchema } from "@/lib/validations/profile";

export type ProfileActionState = { error?: string } | undefined;

export async function updateProfile(
  _prevState: ProfileActionState,
  formData: FormData,
): Promise<ProfileActionState> {
  const parsed = profileEditSchema.safeParse({
    full_name: formData.get("full_name"),
    batch_year: formData.get("batch_year") || undefined,
    department_id: formData.get("department_id") ?? "",
    industry_id: formData.get("industry_id") ?? "",
    current_company: formData.get("current_company") ?? "",
    job_title: formData.get("job_title") ?? "",
    location_city: formData.get("location_city") ?? "",
    location_country: formData.get("location_country") ?? "",
    bio: formData.get("bio") ?? "",
    skills: formData.get("skills") ?? "",
    phone: formData.get("phone") ?? "",
    linkedin_url: formData.get("linkedin_url") ?? "",
    show_email: formData.get("show_email") === "on",
    show_phone: formData.get("show_phone") === "on",
    show_location: formData.get("show_location") === "on",
    show_company: formData.get("show_company") === "on",
    show_job_title: formData.get("show_job_title") === "on",
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const skillsArray = parsed.data.skills
    ? parsed.data.skills
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean)
    : [];

  const { error } = await supabase
    .from("profiles")
    .update({
      full_name: parsed.data.full_name,
      batch_year: parsed.data.batch_year || null,
      department_id: parsed.data.department_id || null,
      industry_id: parsed.data.industry_id || null,
      current_company: parsed.data.current_company || null,
      job_title: parsed.data.job_title || null,
      location_city: parsed.data.location_city || null,
      location_country: parsed.data.location_country || null,
      bio: parsed.data.bio || null,
      skills: skillsArray,
      phone: parsed.data.phone || null,
      linkedin_url: parsed.data.linkedin_url || null,
      show_email: parsed.data.show_email,
      show_phone: parsed.data.show_phone,
      show_location: parsed.data.show_location,
      show_company: parsed.data.show_company,
      show_job_title: parsed.data.show_job_title,
    })
    .eq("auth_user_id", user.id);

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/profile");
  redirect("/profile");
}
