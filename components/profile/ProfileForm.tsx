"use client";

import { useActionState } from "react";
import { updateProfile } from "@/app/(app)/profile/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { VisibilityToggleRow } from "./VisibilityToggleRow";
import type { Profile } from "@/lib/types";

interface ProfileFormProps {
  profile: Profile;
  departments: { id: string; name: string }[];
  industries: { id: string; name: string }[];
}

export function ProfileForm({
  profile,
  departments,
  industries,
}: ProfileFormProps) {
  const [state, formAction, isPending] = useActionState(
    updateProfile,
    undefined,
  );

  return (
    <form action={formAction} className="space-y-6">
      <div className="space-y-4 rounded-lg border p-4">
        <div className="space-y-2">
          <Label htmlFor="full_name">Full name</Label>
          <Input
            id="full_name"
            name="full_name"
            defaultValue={profile.full_name ?? ""}
            required
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="batch_year">Batch year</Label>
            <Input
              id="batch_year"
              name="batch_year"
              type="number"
              defaultValue={profile.batch_year ?? ""}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="department_id">Department</Label>
            <Select
              name="department_id"
              defaultValue={profile.department_id ?? undefined}
            >
              <SelectTrigger id="department_id" className="w-full">
                <SelectValue placeholder="Select" />
              </SelectTrigger>
              <SelectContent>
                {departments.map((d) => (
                  <SelectItem key={d.id} value={d.id}>
                    {d.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="current_company">Current company</Label>
            <Input
              id="current_company"
              name="current_company"
              defaultValue={profile.current_company ?? ""}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="job_title">Job title</Label>
            <Input
              id="job_title"
              name="job_title"
              defaultValue={profile.job_title ?? ""}
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="industry_id">Industry</Label>
          <Select
            name="industry_id"
            defaultValue={profile.industry_id ?? undefined}
          >
            <SelectTrigger id="industry_id" className="w-full">
              <SelectValue placeholder="Select" />
            </SelectTrigger>
            <SelectContent>
              {industries.map((i) => (
                <SelectItem key={i.id} value={i.id}>
                  {i.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="location_city">City</Label>
            <Input
              id="location_city"
              name="location_city"
              defaultValue={profile.location_city ?? ""}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="location_country">Country</Label>
            <Input
              id="location_country"
              name="location_country"
              defaultValue={profile.location_country ?? ""}
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="phone">Phone</Label>
          <Input id="phone" name="phone" defaultValue={profile.phone ?? ""} />
        </div>

        <div className="space-y-2">
          <Label htmlFor="linkedin_url">LinkedIn URL</Label>
          <Input
            id="linkedin_url"
            name="linkedin_url"
            defaultValue={profile.linkedin_url ?? ""}
            placeholder="https://linkedin.com/in/..."
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="skills">Skills (comma-separated)</Label>
          <Input
            id="skills"
            name="skills"
            defaultValue={profile.skills.join(", ")}
            placeholder="React, Product Management, Python"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="bio">Bio</Label>
          <Textarea
            id="bio"
            name="bio"
            rows={4}
            defaultValue={profile.bio ?? ""}
          />
        </div>
      </div>

      <div className="space-y-2 rounded-lg border p-4">
        <p className="text-sm font-medium">Visible to others in the directory</p>
        <VisibilityToggleRow
          id="show_email"
          name="show_email"
          label="Email address"
          defaultChecked={profile.show_email}
        />
        <VisibilityToggleRow
          id="show_phone"
          name="show_phone"
          label="Phone number"
          defaultChecked={profile.show_phone}
        />
        <VisibilityToggleRow
          id="show_location"
          name="show_location"
          label="Location"
          defaultChecked={profile.show_location}
        />
        <VisibilityToggleRow
          id="show_company"
          name="show_company"
          label="Current company"
          defaultChecked={profile.show_company}
        />
        <VisibilityToggleRow
          id="show_job_title"
          name="show_job_title"
          label="Job title"
          defaultChecked={profile.show_job_title}
        />
      </div>

      {state?.error && <p className="text-sm text-destructive">{state.error}</p>}

      <Button type="submit" disabled={isPending}>
        {isPending ? "Saving..." : "Save changes"}
      </Button>
    </form>
  );
}
