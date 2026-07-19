import { redirect } from "next/navigation";
import { getCurrentUserAndProfile, getDepartments } from "@/lib/data/profile";
import { StudentWizard } from "./StudentWizard";

export default async function StudentOnboardingPage() {
  const { user, profile } = await getCurrentUserAndProfile();

  if (!user) {
    redirect("/login");
  }

  if (profile?.onboarding_completed) {
    redirect("/dashboard");
  }

  const departments = await getDepartments();

  return (
    <div className="space-y-6">
      <div className="space-y-1 text-center">
        <h1 className="text-2xl font-semibold tracking-tight">
          Tell us about yourself
        </h1>
        <p className="text-sm text-muted-foreground">
          This helps us connect you with the right people and opportunities
        </p>
      </div>

      <StudentWizard
        departments={departments}
        defaultFullName={profile?.full_name ?? ""}
      />
    </div>
  );
}
