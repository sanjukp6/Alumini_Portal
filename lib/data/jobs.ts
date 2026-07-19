import { createClient } from "@/lib/supabase/server";
import type { JobPost, OpportunityType } from "@/lib/types";

export interface JobFilters {
  q?: string;
  opportunity_type?: OpportunityType;
  location?: string;
  page?: number;
}

const PAGE_SIZE = 10;

export async function searchJobPosts(filters: JobFilters) {
  const supabase = await createClient();
  const page = filters.page && filters.page > 0 ? filters.page : 1;
  const from = (page - 1) * PAGE_SIZE;
  const to = from + PAGE_SIZE - 1;

  let query = supabase
    .from("job_posts")
    .select("*", { count: "exact" })
    .eq("status", "published");

  if (filters.opportunity_type) {
    query = query.eq("opportunity_type", filters.opportunity_type);
  }
  if (filters.location) {
    const safe = filters.location.replace(/[,()%]/g, "");
    query = query.ilike("location", `%${safe}%`);
  }
  if (filters.q) {
    const safe = filters.q.replace(/[,()%]/g, "");
    query = query.or(`title.ilike.%${safe}%,company.ilike.%${safe}%`);
  }

  const { data, count } = await query
    .order("created_at", { ascending: false })
    .range(from, to);

  return { rows: (data ?? []) as JobPost[], count: count ?? 0, page, pageSize: PAGE_SIZE };
}

export async function getJobPost(id: string) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("job_posts")
    .select("*")
    .eq("id", id)
    .maybeSingle<JobPost>();
  return data;
}

export async function getMyJobPosts(profileId: string) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("job_posts")
    .select("*")
    .eq("posted_by", profileId)
    .order("created_at", { ascending: false });
  return (data ?? []) as JobPost[];
}

export function isJobRecommendedForProfile(
  job: JobPost,
  viewer: { department_id: string | null; batch_year: number | null } | null | undefined,
) {
  if (!viewer) return false;
  if (job.target_departments.length === 0 && !job.target_batch_year_min && !job.target_batch_year_max) {
    return false;
  }
  const deptMatch =
    job.target_departments.length === 0 ||
    (viewer.department_id ? job.target_departments.includes(viewer.department_id) : false);
  const yearMatch =
    (!job.target_batch_year_min || (viewer.batch_year ?? 0) >= job.target_batch_year_min) &&
    (!job.target_batch_year_max || (viewer.batch_year ?? 0) <= job.target_batch_year_max);
  return Boolean(deptMatch && yearMatch);
}
