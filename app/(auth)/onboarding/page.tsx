import { redirect } from "next/navigation";
import Link from "next/link";
import { getCurrentUserAndProfile } from "@/lib/data/profile";

export default async function OnboardingPage() {
  const { user, profile } = await getCurrentUserAndProfile();

  if (!user) {
    redirect("/login");
  }

  if (profile?.onboarding_completed) {
    redirect("/dashboard");
  }

  return (
    <div className="space-y-6">
      <div className="space-y-1 text-center">
        <h1 className="text-2xl font-semibold tracking-tight">
          Welcome! Who are you joining as?
        </h1>
        <p className="text-sm text-muted-foreground">
          This decides what we ask you for next
        </p>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Link
          href="/onboarding/student"
          className="flex flex-col items-center gap-1 rounded-lg border border-input px-4 py-6 text-center transition-colors hover:border-primary hover:bg-accent"
        >
          <span className="text-base font-semibold">Current student</span>
          <span className="text-sm text-muted-foreground">
            Still studying, looking for referrals and opportunities
          </span>
        </Link>
        <Link
          href="/onboarding/alumni"
          className="flex flex-col items-center gap-1 rounded-lg border border-input px-4 py-6 text-center transition-colors hover:border-primary hover:bg-accent"
        >
          <span className="text-base font-semibold">Alumni</span>
          <span className="text-sm text-muted-foreground">
            Graduated, here to network and give back
          </span>
        </Link>
      </div>
    </div>
  );
}
