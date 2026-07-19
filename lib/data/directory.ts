import { createClient } from "@/lib/supabase/server";
import type { AlumniDirectoryRow } from "@/lib/types";

export interface DirectoryFilters {
  q?: string;
  department?: string;
  industry?: string;
  batchYearMin?: number;
  batchYearMax?: number;
  location?: string;
  company?: string;
  page?: number;
}

const PAGE_SIZE = 12;

export async function searchAlumniDirectory(filters: DirectoryFilters) {
  const supabase = await createClient();
  const page = filters.page && filters.page > 0 ? filters.page : 1;
  const from = (page - 1) * PAGE_SIZE;
  const to = from + PAGE_SIZE - 1;

  let query = supabase.from("alumni_directory").select("*", { count: "exact" });

  if (filters.q) {
    query = query.textSearch("search_vector", filters.q, { type: "websearch" });
  }
  if (filters.department) {
    query = query.eq("department_id", filters.department);
  }
  if (filters.industry) {
    query = query.eq("industry_id", filters.industry);
  }
  if (filters.batchYearMin) {
    query = query.gte("batch_year", filters.batchYearMin);
  }
  if (filters.batchYearMax) {
    query = query.lte("batch_year", filters.batchYearMax);
  }
  if (filters.location) {
    const safe = filters.location.replace(/[,()%]/g, "");
    query = query.or(
      `location_city.ilike.%${safe}%,location_country.ilike.%${safe}%`,
    );
  }
  if (filters.company) {
    const safe = filters.company.replace(/[,()%]/g, "");
    query = query.ilike("current_company", `%${safe}%`);
  }

  const { data, count } = await query
    .order("full_name", { ascending: true })
    .range(from, to);

  return {
    rows: (data ?? []) as AlumniDirectoryRow[],
    count: count ?? 0,
    page,
    pageSize: PAGE_SIZE,
  };
}
