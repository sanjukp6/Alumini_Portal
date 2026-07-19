import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { JobPost } from "@/lib/types";
import { isJobRecommendedForProfile } from "@/lib/data/jobs";

const opportunityTypeLabels: Record<string, string> = {
  full_time: "Full-time",
  internship: "Internship",
  freelance: "Freelance",
  hackathon: "Hackathon",
  workshop: "Workshop",
};

interface JobCardProps {
  job: JobPost;
  viewerProfile?: { department_id: string | null; batch_year: number | null } | null;
}

export function JobCard({ job, viewerProfile }: JobCardProps) {
  const recommended = isJobRecommendedForProfile(job, viewerProfile);

  return (
    <Link href={`/jobs/${job.id}`}>
      <Card className="h-full transition-shadow hover:shadow-md">
        <CardContent className="space-y-2 pt-6">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="font-medium">{job.title}</p>
              <p className="text-sm text-muted-foreground">{job.company}</p>
            </div>
            {recommended && <Badge>Recommended</Badge>}
          </div>
          <div className="flex flex-wrap gap-2">
            <Badge variant="secondary">
              {opportunityTypeLabels[job.opportunity_type]}
            </Badge>
            {job.is_remote && <Badge variant="secondary">Remote</Badge>}
            {job.is_unpaid && <Badge variant="secondary">Unpaid</Badge>}
          </div>
          {job.location && (
            <p className="text-sm text-muted-foreground">{job.location}</p>
          )}
          {job.application_deadline && (
            <p className="text-xs text-muted-foreground">
              Apply by{" "}
              {new Date(job.application_deadline).toLocaleDateString()}
            </p>
          )}
        </CardContent>
      </Card>
    </Link>
  );
}
