import { redirect } from "next/navigation";
import {
  getCurrentUserAndProfile,
  getDepartments,
  getIndustries,
} from "@/lib/data/profile";
import { AlumniWizard } from "./AlumniWizard";

export default async function AlumniOnboardingPage() {
  const { user, profile } = await getCurrentUserAndProfile();

  if (!user) {
    redirect("/login");
  }

  if (profile?.onboarding_completed) {
    redirect("/dashboard");
  }

  const [departments, industries] = await Promise.all([
    getDepartments(),
    getIndustries(),
  ]);

  return (
    <div className="space-y-6">
      <div className="space-y-1 text-center">
        <h1 className="text-2xl font-semibold tracking-tight">
          Tell us about yourself
        </h1>
        <p className="text-sm text-muted-foreground">
          This helps students find and connect with you
        </p>
      </div>

      <AlumniWizard
        departments={departments}
        industries={industries}
        defaultFullName={profile?.full_name ?? ""}
      />
    </div>
  );
}
