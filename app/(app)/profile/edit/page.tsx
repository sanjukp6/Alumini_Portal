import { redirect } from "next/navigation";
import {
  getCurrentUserAndProfile,
  getDepartments,
  getIndustries,
} from "@/lib/data/profile";
import { ProfileForm } from "@/components/profile/ProfileForm";

export default async function EditProfilePage() {
  const { profile } = await getCurrentUserAndProfile();
  if (!profile) redirect("/login");

  const [departments, industries] = await Promise.all([
    getDepartments(),
    getIndustries(),
  ]);

  return (
    <div className="max-w-2xl space-y-6">
      <h1 className="text-2xl font-semibold tracking-tight">Edit profile</h1>
      <ProfileForm
        profile={profile}
        departments={departments}
        industries={industries}
      />
    </div>
  );
}
