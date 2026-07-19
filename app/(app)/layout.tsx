import { redirect } from "next/navigation";
import { getCurrentUserAndProfile } from "@/lib/data/profile";
import { createClient } from "@/lib/supabase/server";
import { TopNav } from "@/components/layout/TopNav";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, profile } = await getCurrentUserAndProfile();

  if (!user) {
    redirect("/login");
  }

  if (!profile) {
    // A session exists but no profiles row was ever created for it (the
    // handle_new_user trigger didn't run/match). Redirecting straight to
    // /login here would loop forever: middleware sees an authenticated user
    // hitting an auth route and bounces them back to /dashboard. Sign out
    // first so the next /login request has no session to bounce on.
    const supabase = await createClient();
    await supabase.auth.signOut();
    redirect("/login?error=missing_profile");
  }

  if (!profile.onboarding_completed) {
    redirect("/onboarding");
  }

  const supabase = await createClient();
  const { count: unreadCount } = await supabase
    .from("notifications")
    .select("id", { count: "exact", head: true })
    .eq("user_id", profile.id)
    .eq("is_read", false);

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <TopNav profile={profile} unreadCount={unreadCount ?? 0} />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        {children}
      </main>
    </div>
  );
}
