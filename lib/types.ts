// Hand-written types mirroring the Supabase schema in supabase/migrations.
// Once the project is linked, prefer regenerating with:
//   npx supabase gen types typescript --project-id <ref> --schema public
// and swapping these for the generated Database type.

export type UserRole = "student" | "alumni" | "admin";
export type OpportunityType =
  | "full_time"
  | "internship"
  | "freelance"
  | "hackathon"
  | "workshop";
export type JobPostStatus = "draft" | "published" | "closed" | "expired";
export type ReferralStatus = "pending" | "approved" | "rejected" | "hired";

export interface Department {
  id: string;
  name: string;
  code: string | null;
}

export interface Industry {
  id: string;
  name: string;
}

export interface Profile {
  id: string;
  auth_user_id: string | null;
  email: string;
  role: UserRole;
  full_name: string | null;
  avatar_url: string | null;
  batch_year: number | null;
  department_id: string | null;
  industry_id: string | null;
  current_company: string | null;
  job_title: string | null;
  location_city: string | null;
  location_country: string | null;
  bio: string | null;
  skills: string[];
  phone: string | null;
  linkedin_url: string | null;
  show_email: boolean;
  show_phone: boolean;
  show_location: boolean;
  show_company: boolean;
  show_job_title: boolean;
  referral_helped_count: number;
  is_claimed: boolean;
  onboarding_completed: boolean;
  created_at: string;
  updated_at: string;
}

export interface AlumniDirectoryRow {
  id: string;
  full_name: string | null;
  avatar_url: string | null;
  batch_year: number | null;
  department_id: string | null;
  department_name: string | null;
  industry_id: string | null;
  industry_name: string | null;
  current_company: string | null;
  job_title: string | null;
  location_city: string | null;
  location_country: string | null;
  email: string | null;
  phone: string | null;
  linkedin_url: string | null;
  bio: string | null;
  skills: string[];
  referral_helped_count: number;
}

export interface JobPost {
  id: string;
  posted_by: string;
  title: string;
  company: string;
  opportunity_type: OpportunityType;
  description: string;
  required_skills: string[];
  location: string | null;
  is_remote: boolean;
  salary_min: number | null;
  salary_max: number | null;
  salary_currency: string;
  is_unpaid: boolean;
  application_deadline: string | null;
  apply_link: string | null;
  target_departments: string[];
  target_batch_year_min: number | null;
  target_batch_year_max: number | null;
  status: JobPostStatus;
  created_at: string;
  updated_at: string;
}

export interface ReferralRequest {
  id: string;
  job_post_id: string | null;
  job_title_snapshot: string;
  company_snapshot: string;
  student_id: string;
  alumni_id: string;
  message: string | null;
  resume_url: string | null;
  status: ReferralStatus;
  referral_code: string | null;
  decision_note: string | null;
  decided_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface NotificationRow {
  id: string;
  user_id: string;
  type: string;
  title: string;
  body: string | null;
  link_url: string | null;
  is_read: boolean;
  created_at: string;
}

export interface ImportBatch {
  id: string;
  admin_id: string | null;
  file_name: string | null;
  total_rows: number;
  success_count: number;
  error_count: number;
  skipped_count: number;
  created_at: string;
}

export interface ImportRowResult {
  id: string;
  batch_id: string;
  row_number: number;
  raw_data: Record<string, unknown>;
  status: "created" | "matched_existing" | "skipped_already_claimed" | "error";
  error_message: string | null;
  profile_id: string | null;
}
