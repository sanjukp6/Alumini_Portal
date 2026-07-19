import { notFound, redirect } from "next/navigation";
import { getJobPost } from "@/lib/data/jobs";
import { getCurrentUserAndProfile, getDepartments } from "@/lib/data/profile";
import { updateJobPost } from "../../actions";
import { JobForm } from "@/components/jobs/JobForm";

export default async function EditJobPage({
  params,
}: {
  params: Promise<{ jobId: string }>;
}) {
  const { jobId } = await params;
  const [job, { profile }, departments] = await Promise.all([
    getJobPost(jobId),
    getCurrentUserAndProfile(),
    getDepartments(),
  ]);

  if (!job) notFound();
  if (!profile || job.posted_by !== profile.id) redirect(`/jobs/${jobId}`);

  const boundAction = updateJobPost.bind(null, job.id);

  return (
    <div className="max-w-2xl space-y-6">
      <h1 className="text-2xl font-semibold tracking-tight">
        Edit opportunity
      </h1>
      <JobForm
        action={boundAction}
        departments={departments}
        defaultValues={job}
        submitLabel="Save changes"
      />
    </div>
  );
}
