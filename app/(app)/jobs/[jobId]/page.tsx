import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getJobPost } from "@/lib/data/jobs";
import { getCurrentUserAndProfile } from "@/lib/data/profile";
import { getReferralForJobAndStudent } from "@/lib/data/referrals";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ReferralRequestDialog } from "@/components/jobs/ReferralRequestDialog";
import { ReferralStatusBadge } from "@/components/referrals/ReferralStatusBadge";
import { setJobStatus, deleteJobPost } from "../actions";

const opportunityTypeLabels: Record<string, string> = {
  full_time: "Full-time job",
  internship: "Internship",
  freelance: "Freelance project",
  hackathon: "Hackathon / competition",
  workshop: "Workshop / training",
};

export default async function JobDetailPage({
  params,
}: {
  params: Promise<{ jobId: string }>;
}) {
  const { jobId } = await params;
  const [job, { profile }] = await Promise.all([
    getJobPost(jobId),
    getCurrentUserAndProfile(),
  ]);

  if (!job) notFound();
  if (!profile) redirect("/login");

  const isOwner = job.posted_by === profile.id;
  const existingReferral =
    profile.role === "student"
      ? await getReferralForJobAndStudent(job.id, profile.id)
      : null;

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">
              {job.title}
            </h1>
            <p className="text-muted-foreground">{job.company}</p>
          </div>
          {job.status !== "published" && (
            <Badge variant="outline" className="capitalize">
              {job.status}
            </Badge>
          )}
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          <Badge variant="secondary">
            {opportunityTypeLabels[job.opportunity_type]}
          </Badge>
          {job.is_remote && <Badge variant="secondary">Remote</Badge>}
          {job.is_unpaid ? (
            <Badge variant="secondary">Unpaid</Badge>
          ) : job.salary_min || job.salary_max ? (
            <Badge variant="secondary">
              {job.salary_currency} {job.salary_min ?? "?"}–
              {job.salary_max ?? "?"}
            </Badge>
          ) : null}
        </div>
      </div>

      <Card>
        <CardContent className="space-y-4 pt-6">
          <p className="whitespace-pre-wrap text-sm">{job.description}</p>

          {job.required_skills.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {job.required_skills.map((skill) => (
                <Badge key={skill} variant="outline">
                  {skill}
                </Badge>
              ))}
            </div>
          )}

          <dl className="grid grid-cols-2 gap-4 text-sm">
            {job.location && (
              <div>
                <dt className="text-muted-foreground">Location</dt>
                <dd>{job.location}</dd>
              </div>
            )}
            {job.application_deadline && (
              <div>
                <dt className="text-muted-foreground">Deadline</dt>
                <dd>
                  {new Date(job.application_deadline).toLocaleDateString()}
                </dd>
              </div>
            )}
          </dl>

          {job.apply_link && (
            <a
              href={job.apply_link}
              target="_blank"
              rel="noreferrer"
              className="text-sm text-primary hover:underline"
            >
              External application link
            </a>
          )}
        </CardContent>
      </Card>

      {profile.role === "student" &&
        job.status === "published" &&
        (existingReferral ? (
          <div className="flex items-center gap-2 text-sm">
            <span className="text-muted-foreground">
              Your referral request:
            </span>
            <ReferralStatusBadge status={existingReferral.status} />
          </div>
        ) : (
          <ReferralRequestDialog jobPostId={job.id} jobTitle={job.title} />
        ))}

      {isOwner && (
        <div className="flex flex-wrap gap-2 border-t pt-6">
          <Button render={<Link href={`/jobs/${job.id}/edit`} />} variant="outline">
            Edit
          </Button>
          {job.status === "published" ? (
            <form action={setJobStatus.bind(null, job.id, "closed")}>
              <Button type="submit" variant="outline">
                Close posting
              </Button>
            </form>
          ) : (
            <form action={setJobStatus.bind(null, job.id, "published")}>
              <Button type="submit" variant="outline">
                Reopen posting
              </Button>
            </form>
          )}
          <form action={deleteJobPost.bind(null, job.id)}>
            <Button type="submit" variant="destructive">
              Delete
            </Button>
          </form>
        </div>
      )}
    </div>
  );
}
