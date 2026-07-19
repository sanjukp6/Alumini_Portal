"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { opportunityTypes } from "@/lib/validations/jobPost";
import type { JobPost } from "@/lib/types";
import type { JobActionState } from "@/app/(app)/jobs/actions";

interface JobFormProps {
  action: (
    prevState: JobActionState,
    formData: FormData,
  ) => Promise<JobActionState>;
  departments: { id: string; name: string }[];
  defaultValues?: JobPost;
  submitLabel: string;
}

const opportunityTypeLabels: Record<string, string> = {
  full_time: "Full-time job",
  internship: "Internship",
  freelance: "Freelance project",
  hackathon: "Hackathon / competition",
  workshop: "Workshop / training",
};

export function JobForm({
  action,
  departments,
  defaultValues,
  submitLabel,
}: JobFormProps) {
  const [state, formAction, isPending] = useActionState(action, undefined);

  return (
    <form action={formAction} className="space-y-6">
      <div className="space-y-4 rounded-lg border p-4">
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="title">Title</Label>
            <Input id="title" name="title" required defaultValue={defaultValues?.title} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="company">Company</Label>
            <Input
              id="company"
              name="company"
              required
              defaultValue={defaultValues?.company}
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="opportunity_type">Type</Label>
          <Select
            name="opportunity_type"
            defaultValue={defaultValues?.opportunity_type ?? "full_time"}
          >
            <SelectTrigger id="opportunity_type" className="w-full">
              <SelectValue placeholder="Select" />
            </SelectTrigger>
            <SelectContent>
              {opportunityTypes.map((type) => (
                <SelectItem key={type} value={type}>
                  {opportunityTypeLabels[type]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="description">Description</Label>
          <Textarea
            id="description"
            name="description"
            rows={5}
            required
            defaultValue={defaultValues?.description}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="required_skills">
            Required skills (comma-separated)
          </Label>
          <Input
            id="required_skills"
            name="required_skills"
            defaultValue={defaultValues?.required_skills.join(", ")}
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="location">Location</Label>
            <Input
              id="location"
              name="location"
              defaultValue={defaultValues?.location ?? ""}
            />
          </div>
          <label
            htmlFor="is_remote"
            className="flex items-center gap-2 self-end pb-2 text-sm"
          >
            <Checkbox
              id="is_remote"
              name="is_remote"
              defaultChecked={defaultValues?.is_remote}
            />
            Remote friendly
          </label>
        </div>

        <div className="grid grid-cols-3 gap-4">
          <div className="space-y-2">
            <Label htmlFor="salary_min">Salary/stipend min</Label>
            <Input
              id="salary_min"
              name="salary_min"
              type="number"
              defaultValue={defaultValues?.salary_min ?? ""}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="salary_max">Salary/stipend max</Label>
            <Input
              id="salary_max"
              name="salary_max"
              type="number"
              defaultValue={defaultValues?.salary_max ?? ""}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="salary_currency">Currency</Label>
            <Input
              id="salary_currency"
              name="salary_currency"
              defaultValue={defaultValues?.salary_currency ?? "USD"}
            />
          </div>
        </div>

        <label htmlFor="is_unpaid" className="flex items-center gap-2 text-sm">
          <Checkbox
            id="is_unpaid"
            name="is_unpaid"
            defaultChecked={defaultValues?.is_unpaid}
          />
          Unpaid
        </label>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="application_deadline">Application deadline</Label>
            <Input
              id="application_deadline"
              name="application_deadline"
              type="date"
              defaultValue={defaultValues?.application_deadline ?? ""}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="apply_link">Apply link</Label>
            <Input
              id="apply_link"
              name="apply_link"
              placeholder="https://..."
              defaultValue={defaultValues?.apply_link ?? ""}
            />
          </div>
        </div>
      </div>

      <div className="space-y-3 rounded-lg border p-4">
        <p className="text-sm font-medium">Target audience (optional)</p>
        <p className="text-xs text-muted-foreground">
          Leave blank to show this to everyone. Matching students/alumni will
          see it marked as recommended.
        </p>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {departments.map((d) => (
            <label key={d.id} className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                name="target_departments"
                value={d.id}
                defaultChecked={defaultValues?.target_departments.includes(d.id)}
                className="size-4 rounded border-input"
              />
              {d.name}
            </label>
          ))}
        </div>
        <div className="grid grid-cols-2 gap-4 pt-2">
          <div className="space-y-2">
            <Label htmlFor="target_batch_year_min">Batch year from</Label>
            <Input
              id="target_batch_year_min"
              name="target_batch_year_min"
              type="number"
              defaultValue={defaultValues?.target_batch_year_min ?? ""}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="target_batch_year_max">Batch year to</Label>
            <Input
              id="target_batch_year_max"
              name="target_batch_year_max"
              type="number"
              defaultValue={defaultValues?.target_batch_year_max ?? ""}
            />
          </div>
        </div>
      </div>

      {state?.error && <p className="text-sm text-destructive">{state.error}</p>}

      <Button type="submit" disabled={isPending}>
        {isPending ? "Saving..." : submitLabel}
      </Button>
    </form>
  );
}
