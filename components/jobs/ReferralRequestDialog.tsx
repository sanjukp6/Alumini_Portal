"use client";

import { useActionState, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { requestReferral } from "@/app/(app)/referrals/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

export function ReferralRequestDialog({
  jobPostId,
  jobTitle,
}: {
  jobPostId: string;
  jobTitle: string;
}) {
  const router = useRouter();
  const [userOpen, setUserOpen] = useState(false);
  const [state, formAction, isPending] = useActionState(
    requestReferral,
    undefined,
  );
  const open = userOpen && !state?.success;

  useEffect(() => {
    if (state?.success) {
      toast.success("Referral request sent");
      router.refresh();
    }
  }, [state, router]);

  return (
    <Dialog open={open} onOpenChange={setUserOpen}>
      <DialogTrigger render={<Button />}>Request referral</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Request a referral</DialogTitle>
          <DialogDescription>
            Send a short note and your resume link for {jobTitle}.
          </DialogDescription>
        </DialogHeader>
        <form action={formAction} className="space-y-4">
          <input type="hidden" name="job_post_id" value={jobPostId} />
          <div className="space-y-2">
            <Label htmlFor="message">Message</Label>
            <Textarea
              id="message"
              name="message"
              rows={3}
              placeholder="Why you're a good fit..."
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="resume_url">Resume link</Label>
            <Input
              id="resume_url"
              name="resume_url"
              placeholder="https://drive.google.com/..."
            />
          </div>
          {state?.error && (
            <p className="text-sm text-destructive">{state.error}</p>
          )}
          <DialogFooter>
            <Button type="submit" disabled={isPending}>
              {isPending ? "Sending..." : "Send request"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
