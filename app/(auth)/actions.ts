"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import {
  loginSchema,
  registerSchema,
  studentOnboardingSchema,
  alumniOnboardingSchema,
} from "@/lib/validations/profile";
import { getAuthErrorMessage } from "@/lib/auth-error";

export type AuthActionState = { error?: string } | undefined;

export async function login(
  _prevState: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);

  if (error) {
    console.error("login: signInWithPassword failed", error);
    return { error: getAuthErrorMessage(error, "Couldn't sign you in. Please try again.") };
  }

  redirect("/dashboard");
}

export async function register(
  _prevState: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const parsed = registerSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
    confirmPassword: formData.get("confirmPassword"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  // Use raw fetch to bypass Supabase client fetch issues in Next.js 16
  const signUpRes = await fetch(
    `${process.env.NEXT_PUBLIC_SUPABASE_URL}/auth/v1/signup`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      },
      body: JSON.stringify({
        email: parsed.data.email,
        password: parsed.data.password,
      }),
      cache: "no-store",
    },
  );

  if (!signUpRes.ok) {
    const body = await signUpRes.text();
    console.error("register: signUp failed", signUpRes.status, body);

    // Parse the error for user-friendly messages
    try {
      const err = JSON.parse(body);
      if (err.code === "23505" || err.message?.includes("already exists")) {
        return { error: "An account with this email already exists. Please sign in instead." };
      }
      if (err.msg || err.message) {
        return { error: err.msg || err.message };
      }
    } catch {
      // body wasn't JSON, fall through
    }

    return { error: "Couldn't create your account. Please try again." };
  }

  const signUpData = await signUpRes.json();

  // Now sign in via the Supabase client so cookies are set properly
  const supabase = await createClient();
  if (signUpData.access_token) {
    await supabase.auth.setSession({
      access_token: signUpData.access_token,
      refresh_token: signUpData.refresh_token,
    });
    redirect("/onboarding");
  }

  redirect("/login?registered=1");
}

export async function logout() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}

export async function completeStudentOnboarding(
  _prevState: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const parsed = studentOnboardingSchema.safeParse({
    full_name: formData.get("full_name"),
    batch_year: formData.get("batch_year"),
    department_id: formData.get("department_id") ?? "",
    skills: formData.get("skills") ?? "",
    bio: formData.get("bio") ?? "",
    location_city: formData.get("location_city") ?? "",
    location_country: formData.get("location_country") ?? "",
    phone: formData.get("phone") ?? "",
    linkedin_url: formData.get("linkedin_url") ?? "",
    show_email: formData.get("show_email") === "true",
    show_phone: formData.get("show_phone") === "true",
    show_location: formData.get("show_location") === "true",
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const skillsArray = parsed.data.skills
    ? parsed.data.skills.split(",").map((s) => s.trim()).filter(Boolean)
    : [];

  const { error } = await supabase
    .from("profiles")
    .update({
      role: "student",
      full_name: parsed.data.full_name,
      batch_year: parsed.data.batch_year,
      department_id: parsed.data.department_id,
      skills: skillsArray,
      bio: parsed.data.bio || null,
      location_city: parsed.data.location_city || null,
      location_country: parsed.data.location_country || null,
      phone: parsed.data.phone || null,
      linkedin_url: parsed.data.linkedin_url || null,
      show_email: parsed.data.show_email,
      show_phone: parsed.data.show_phone,
      show_location: parsed.data.show_location,
      onboarding_completed: true,
    })
    .eq("auth_user_id", user.id);

  if (error) {
    return { error: error.message };
  }

  redirect("/dashboard");
}

export async function completeAlumniOnboarding(
  _prevState: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const parsed = alumniOnboardingSchema.safeParse({
    full_name: formData.get("full_name"),
    batch_year: formData.get("batch_year"),
    department_id: formData.get("department_id") ?? "",
    current_company: formData.get("current_company"),
    job_title: formData.get("job_title"),
    industry_id: formData.get("industry_id") ?? "",
    skills: formData.get("skills") ?? "",
    bio: formData.get("bio") ?? "",
    location_city: formData.get("location_city") ?? "",
    location_country: formData.get("location_country") ?? "",
    phone: formData.get("phone") ?? "",
    linkedin_url: formData.get("linkedin_url") ?? "",
    show_email: formData.get("show_email") === "true",
    show_phone: formData.get("show_phone") === "true",
    show_location: formData.get("show_location") === "true",
    show_company: formData.get("show_company") === "true",
    show_job_title: formData.get("show_job_title") === "true",
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const skillsArray = parsed.data.skills
    ? parsed.data.skills.split(",").map((s) => s.trim()).filter(Boolean)
    : [];

  const { error } = await supabase
    .from("profiles")
    .update({
      role: "alumni",
      full_name: parsed.data.full_name,
      batch_year: parsed.data.batch_year,
      department_id: parsed.data.department_id,
      current_company: parsed.data.current_company,
      job_title: parsed.data.job_title,
      industry_id: parsed.data.industry_id || null,
      skills: skillsArray,
      bio: parsed.data.bio || null,
      location_city: parsed.data.location_city || null,
      location_country: parsed.data.location_country || null,
      phone: parsed.data.phone || null,
      linkedin_url: parsed.data.linkedin_url || null,
      show_email: parsed.data.show_email,
      show_phone: parsed.data.show_phone,
      show_location: parsed.data.show_location,
      show_company: parsed.data.show_company,
      show_job_title: parsed.data.show_job_title,
      onboarding_completed: true,
    })
    .eq("auth_user_id", user.id);

  if (error) {
    return { error: error.message };
  }

  redirect("/dashboard");
}
