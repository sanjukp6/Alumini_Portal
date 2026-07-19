"use client";

import { useActionState } from "react";
import { decideReferral } from "@/app/(app)/referrals/actions";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ReferralStatusBadge } from "./ReferralStatusBadge";
import type { ReferralRequest } from "@/lib/types";

interface ReferralCardProps {
  referral: ReferralRequest;
  viewerRole: "student" | "alumni";
}

export function ReferralCard({ referral, viewerRole }: ReferralCardProps) {
  const [state, formAction, isPending] = useActionState(
    decideReferral,
    undefined,
  );

  return (
    <Card>
      <CardContent className="space-y-3 pt-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="font-medium">{referral.job_title_snapshot}</p>
            <p className="text-sm text-muted-foreground">
              {referral.company_snapshot}
            </p>
          </div>
          <ReferralStatusBadge status={referral.status} />
        </div>

        {referral.message && (
          <p className="text-sm">&ldquo;{referral.message}&rdquo;</p>
        )}

        {referral.resume_url && (
          <a
            href={referral.resume_url}
            target="_blank"
            rel="noreferrer"
            className="text-sm text-primary hover:underline"
          >
            View resume
          </a>
        )}

        {referral.referral_code && referral.status !== "rejected" && (
          <p className="text-sm">
            Referral code:{" "}
            <span className="font-mono font-medium">
              {referral.referral_code}
            </span>
          </p>
        )}

        {viewerRole === "alumni" && referral.status === "pending" && (
          <div className="flex gap-2 pt-1">
            <form action={formAction}>
              <input type="hidden" name="referral_id" value={referral.id} />
              <input type="hidden" name="decision" value="approved" />
              <Button type="submit" size="sm" disabled={isPending}>
                Approve
              </Button>
            </form>
            <form action={formAction}>
              <input type="hidden" name="referral_id" value={referral.id} />
              <input type="hidden" name="decision" value="rejected" />
              <Button type="submit" size="sm" variant="outline" disabled={isPending}>
                Decline
              </Button>
            </form>
          </div>
        )}

        {viewerRole === "alumni" && referral.status === "approved" && (
          <form action={formAction} className="pt-1">
            <input type="hidden" name="referral_id" value={referral.id} />
            <input type="hidden" name="decision" value="hired" />
            <Button type="submit" size="sm" disabled={isPending}>
              Mark as hired
            </Button>
          </form>
        )}

        {state?.error && (
          <p className="text-sm text-destructive">{state.error}</p>
        )}
      </CardContent>
    </Card>
  );
}
