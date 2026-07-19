import Link from "next/link";
import { searchJobPosts } from "@/lib/data/jobs";
import { getCurrentUserAndProfile } from "@/lib/data/profile";
import { opportunityTypes } from "@/lib/validations/jobPost";
import { JobFilters } from "@/components/jobs/JobFilters";
import { JobCard } from "@/components/jobs/JobCard";
import { Button } from "@/components/ui/button";

type SearchParams = Record<string, string | string[] | undefined>;

export default async function JobsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const q = typeof params.q === "string" ? params.q : undefined;
  const rawType = typeof params.opportunity_type === "string" ? params.opportunity_type : undefined;
  const opportunity_type = opportunityTypes.find((t) => t === rawType);
  const location = typeof params.location === "string" ? params.location : undefined;
  const page = params.page ? Number(params.page) : 1;

  const [{ rows, count, pageSize }, { profile }] = await Promise.all([
    searchJobPosts({ q, opportunity_type, location, page }),
    getCurrentUserAndProfile(),
  ]);

  const totalPages = Math.max(1, Math.ceil(count / pageSize));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            Opportunities
          </h1>
          <p className="mt-1 text-muted-foreground">
            {count} open opportunities
          </p>
        </div>
        {profile && (profile.role === "alumni" || profile.role === "admin") && (
          <Button render={<Link href="/jobs/new" />}>
            Post an opportunity
          </Button>
        )}
      </div>

      <JobFilters />

      {rows.length === 0 ? (
        <p className="py-12 text-center text-muted-foreground">
          No opportunities match your filters yet.
        </p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {rows.map((job) => (
            <JobCard key={job.id} job={job} viewerProfile={profile} />
          ))}
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex flex-wrap items-center justify-center gap-2 pt-4">
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
            <Button
              key={p}
              render={<Link href={buildPageHref(params, p)} />}
              variant={p === page ? "default" : "outline"}
              size="sm"
            >
              {p}
            </Button>
          ))}
        </div>
      )}
    </div>
  );
}

function buildPageHref(params: SearchParams, page: number) {
  const sp = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (typeof value === "string" && key !== "page") sp.set(key, value);
  }
  sp.set("page", String(page));
  return `/jobs?${sp.toString()}`;
}
