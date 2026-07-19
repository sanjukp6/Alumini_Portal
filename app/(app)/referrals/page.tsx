import {
  getReferralsForStudent,
  getReferralsForAlumni,
} from "@/lib/data/referrals";
import { getCurrentUserAndProfile } from "@/lib/data/profile";
import { ReferralCard } from "@/components/referrals/ReferralCard";

export default async function ReferralsPage() {
  const { profile } = await getCurrentUserAndProfile();
  if (!profile) return null;

  const referrals =
    profile.role === "alumni"
      ? await getReferralsForAlumni(profile.id)
      : await getReferralsForStudent(profile.id);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Referrals</h1>
        <p className="mt-1 text-muted-foreground">
          {profile.role === "alumni"
            ? "Requests students have sent you"
            : "Your referral requests"}
        </p>
      </div>

      {referrals.length === 0 ? (
        <p className="py-12 text-center text-muted-foreground">
          {profile.role === "alumni"
            ? "No referral requests yet."
            : "You haven't requested any referrals yet."}
        </p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {referrals.map((referral) => (
            <ReferralCard
              key={referral.id}
              referral={referral}
              viewerRole={profile.role === "alumni" ? "alumni" : "student"}
            />
          ))}
        </div>
      )}
    </div>
  );
}
