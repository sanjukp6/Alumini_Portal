import Link from "next/link";
import {
  getCurrentUserAndProfile,
  getDepartments,
  getIndustries,
} from "@/lib/data/profile";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default async function ProfilePage() {
  const { profile } = await getCurrentUserAndProfile();
  if (!profile) return null;

  const [departments, industries] = await Promise.all([
    getDepartments(),
    getIndustries(),
  ]);
  const department = departments.find((d) => d.id === profile.department_id);
  const industry = industries.find((i) => i.id === profile.industry_id);

  return (
    <div className="max-w-2xl space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold tracking-tight">My profile</h1>
        <Button render={<Link href="/profile/edit" />} variant="outline">
          Edit profile
        </Button>
      </div>

      <Card>
        <CardContent className="space-y-4 pt-6">
          <div>
            <p className="text-lg font-medium">{profile.full_name}</p>
            <p className="text-sm capitalize text-muted-foreground">
              {profile.role} · {profile.email}
            </p>
          </div>

          <dl className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <dt className="text-muted-foreground">Batch year</dt>
              <dd>{profile.batch_year ?? "—"}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Department</dt>
              <dd>{department?.name ?? "—"}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Industry</dt>
              <dd>{industry?.name ?? "—"}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Company</dt>
              <dd>{profile.current_company ?? "—"}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Job title</dt>
              <dd>{profile.job_title ?? "—"}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Location</dt>
              <dd>
                {[profile.location_city, profile.location_country]
                  .filter(Boolean)
                  .join(", ") || "—"}
              </dd>
            </div>
          </dl>

          {profile.bio && <p className="text-sm">{profile.bio}</p>}

          {profile.skills.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {profile.skills.map((skill) => (
                <Badge key={skill} variant="secondary">
                  {skill}
                </Badge>
              ))}
            </div>
          )}

          {profile.role === "alumni" && (
            <p className="text-sm text-muted-foreground">
              Helped{" "}
              <span className="font-medium text-foreground">
                {profile.referral_helped_count}
              </span>{" "}
              students via referrals
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
