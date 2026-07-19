import { redirect } from "next/navigation";
import { getCurrentUserAndProfile, getDepartments } from "@/lib/data/profile";
import { createJobPost } from "../actions";
import { JobForm } from "@/components/jobs/JobForm";

export default async function NewJobPage() {
  const { profile } = await getCurrentUserAndProfile();
  if (!profile || (profile.role !== "alumni" && profile.role !== "admin")) {
    redirect("/jobs");
  }

  const departments = await getDepartments();

  return (
    <div className="max-w-2xl space-y-6">
      <h1 className="text-2xl font-semibold tracking-tight">
        Post an opportunity
      </h1>
      <JobForm
        action={createJobPost}
        departments={departments}
        submitLabel="Publish"
      />
    </div>
  );
}
