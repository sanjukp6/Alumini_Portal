import Link from "next/link";
import { getCurrentUserAndProfile } from "@/lib/data/profile";
import { createClient } from "@/lib/supabase/server";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default async function DashboardPage() {
  const { profile } = await getCurrentUserAndProfile();
  if (!profile) return null;

  const supabase = await createClient();

  const [{ count: pendingReferrals }, { count: openJobs }] = await Promise.all([
    profile.role === "alumni"
      ? supabase
          .from("referral_requests")
          .select("id", { count: "exact", head: true })
          .eq("alumni_id", profile.id)
          .eq("status", "pending")
      : supabase
          .from("referral_requests")
          .select("id", { count: "exact", head: true })
          .eq("student_id", profile.id),
    supabase
      .from("job_posts")
      .select("id", { count: "exact", head: true })
      .eq("status", "published"),
  ]);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">
          Welcome back, {profile.full_name?.split(" ")[0] ?? "there"}
        </h1>
        <p className="mt-1 text-muted-foreground">
          Here&apos;s what&apos;s happening in your alumni network.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Open opportunities
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-semibold">{openJobs ?? 0}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              {profile.role === "alumni"
                ? "Pending referral requests"
                : "Your referral requests"}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-semibold">{pendingReferrals ?? 0}</p>
          </CardContent>
        </Card>

        {profile.role === "alumni" && (
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Students helped
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-semibold">
                {profile.referral_helped_count}
              </p>
            </CardContent>
          </Card>
        )}
      </div>

      <div className="flex flex-wrap gap-3">
        {profile.role === "alumni" && (
          <Button render={<Link href="/jobs/new" />}>
            Post an opportunity
          </Button>
        )}
        <Button render={<Link href="/jobs" />} variant="outline">
          Browse opportunities
        </Button>
        <Button render={<Link href="/directory" />} variant="outline">
          Explore the alumni directory
        </Button>
        <Button render={<Link href="/referrals" />} variant="outline">
          View referrals
        </Button>
      </div>
    </div>
  );
}
