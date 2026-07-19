"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { opportunityTypes } from "@/lib/validations/jobPost";

const opportunityTypeLabels: Record<string, string> = {
  full_time: "Full-time job",
  internship: "Internship",
  freelance: "Freelance project",
  hackathon: "Hackathon / competition",
  workshop: "Workshop / training",
};

export function JobFilters() {
  const router = useRouter();
  const searchParams = useSearchParams();

  function handleSubmit(formData: FormData) {
    const sp = new URLSearchParams();
    for (const key of ["q", "opportunity_type", "location"]) {
      const value = formData.get(key);
      if (value && typeof value === "string") sp.set(key, value);
    }
    router.push(`/jobs?${sp.toString()}`);
  }

  return (
    <form
      action={handleSubmit}
      className="grid gap-3 rounded-lg border p-4 sm:grid-cols-3"
    >
      <Input
        name="q"
        placeholder="Search by title or company"
        defaultValue={searchParams.get("q") ?? ""}
      />
      <Select
        name="opportunity_type"
        defaultValue={searchParams.get("opportunity_type") ?? undefined}
      >
        <SelectTrigger className="w-full">
          <SelectValue placeholder="Type" />
        </SelectTrigger>
        <SelectContent>
          {opportunityTypes.map((type) => (
            <SelectItem key={type} value={type}>
              {opportunityTypeLabels[type]}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Input
        name="location"
        placeholder="Location"
        defaultValue={searchParams.get("location") ?? ""}
      />
      <div className="flex gap-2 sm:col-span-3">
        <Button type="submit">Apply filters</Button>
        <Button type="button" variant="ghost" onClick={() => router.push("/jobs")}>
          Clear
        </Button>
      </div>
    </form>
  );
}
