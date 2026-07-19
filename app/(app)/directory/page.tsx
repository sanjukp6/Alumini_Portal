import Link from "next/link";
import { searchAlumniDirectory } from "@/lib/data/directory";
import { getDepartments, getIndustries } from "@/lib/data/profile";
import { DirectoryFilters } from "@/components/directory/DirectoryFilters";
import { AlumniCard } from "@/components/directory/AlumniCard";
import { Button } from "@/components/ui/button";

type SearchParams = Record<string, string | string[] | undefined>;

export default async function DirectoryPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const q = typeof params.q === "string" ? params.q : undefined;
  const department =
    typeof params.department === "string" ? params.department : undefined;
  const industry =
    typeof params.industry === "string" ? params.industry : undefined;
  const location =
    typeof params.location === "string" ? params.location : undefined;
  const company = typeof params.company === "string" ? params.company : undefined;
  const batchYearMin = params.batchYearMin
    ? Number(params.batchYearMin)
    : undefined;
  const batchYearMax = params.batchYearMax
    ? Number(params.batchYearMax)
    : undefined;
  const page = params.page ? Number(params.page) : 1;

  const [{ rows, count, pageSize }, departments, industries] =
    await Promise.all([
      searchAlumniDirectory({
        q,
        department,
        industry,
        location,
        company,
        batchYearMin,
        batchYearMax,
        page,
      }),
      getDepartments(),
      getIndustries(),
    ]);

  const totalPages = Math.max(1, Math.ceil(count / pageSize));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">
          Alumni directory
        </h1>
        <p className="mt-1 text-muted-foreground">{count} alumni found</p>
      </div>

      <DirectoryFilters departments={departments} industries={industries} />

      {rows.length === 0 ? (
        <p className="py-12 text-center text-muted-foreground">
          No alumni match your filters yet.
        </p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {rows.map((row) => (
            <AlumniCard key={row.id} alumni={row} />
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
  return `/directory?${sp.toString()}`;
}
