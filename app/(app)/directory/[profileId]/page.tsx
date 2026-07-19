import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { AlumniDirectoryRow } from "@/lib/types";

export default async function AlumniDetailPage({
  params,
}: {
  params: Promise<{ profileId: string }>;
}) {
  const { profileId } = await params;
  const supabase = await createClient();
  const { data } = await supabase
    .from("alumni_directory")
    .select("*")
    .eq("id", profileId)
    .maybeSingle<AlumniDirectoryRow>();

  if (!data) notFound();

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">
          {data.full_name}
        </h1>
        <p className="text-muted-foreground">
          {[data.job_title, data.current_company].filter(Boolean).join(" at ")}
        </p>
      </div>

      <Card>
        <CardContent className="space-y-4 pt-6">
          <dl className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <dt className="text-muted-foreground">Batch year</dt>
              <dd>{data.batch_year ?? "—"}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Department</dt>
              <dd>{data.department_name ?? "—"}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Industry</dt>
              <dd>{data.industry_name ?? "—"}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Location</dt>
              <dd>
                {[data.location_city, data.location_country]
                  .filter(Boolean)
                  .join(", ") || "—"}
              </dd>
            </div>
            {data.email && (
              <div>
                <dt className="text-muted-foreground">Email</dt>
                <dd>{data.email}</dd>
              </div>
            )}
            {data.phone && (
              <div>
                <dt className="text-muted-foreground">Phone</dt>
                <dd>{data.phone}</dd>
              </div>
            )}
          </dl>

          {data.linkedin_url && (
            <a
              href={data.linkedin_url}
              target="_blank"
              rel="noreferrer"
              className="text-sm text-primary hover:underline"
            >
              LinkedIn profile
            </a>
          )}

          {data.bio && <p className="text-sm">{data.bio}</p>}

          {data.skills.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {data.skills.map((skill) => (
                <Badge key={skill} variant="secondary">
                  {skill}
                </Badge>
              ))}
            </div>
          )}

          <p className="text-sm text-muted-foreground">
            Helped{" "}
            <span className="font-medium text-foreground">
              {data.referral_helped_count}
            </span>{" "}
            students via referrals
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
