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

interface DirectoryFiltersProps {
  departments: { id: string; name: string }[];
  industries: { id: string; name: string }[];
}

const FIELDS = [
  "q",
  "department",
  "industry",
  "company",
  "location",
  "batchYearMin",
  "batchYearMax",
] as const;

export function DirectoryFilters({
  departments,
  industries,
}: DirectoryFiltersProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  function handleSubmit(formData: FormData) {
    const sp = new URLSearchParams();
    for (const key of FIELDS) {
      const value = formData.get(key);
      if (value && typeof value === "string") sp.set(key, value);
    }
    router.push(`/directory?${sp.toString()}`);
  }

  return (
    <form
      action={handleSubmit}
      className="grid gap-3 rounded-lg border p-4 sm:grid-cols-2 lg:grid-cols-4"
    >
      <Input
        name="q"
        placeholder="Search by name or company"
        defaultValue={searchParams.get("q") ?? ""}
        className="lg:col-span-2"
      />
      <Select name="department" defaultValue={searchParams.get("department") ?? undefined}>
        <SelectTrigger className="w-full">
          <SelectValue placeholder="Department" />
        </SelectTrigger>
        <SelectContent>
          {departments.map((d) => (
            <SelectItem key={d.id} value={d.id}>
              {d.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Select name="industry" defaultValue={searchParams.get("industry") ?? undefined}>
        <SelectTrigger className="w-full">
          <SelectValue placeholder="Industry" />
        </SelectTrigger>
        <SelectContent>
          {industries.map((i) => (
            <SelectItem key={i.id} value={i.id}>
              {i.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Input
        name="company"
        placeholder="Company"
        defaultValue={searchParams.get("company") ?? ""}
      />
      <Input
        name="location"
        placeholder="City or country"
        defaultValue={searchParams.get("location") ?? ""}
      />
      <Input
        name="batchYearMin"
        type="number"
        placeholder="Batch year from"
        defaultValue={searchParams.get("batchYearMin") ?? ""}
      />
      <Input
        name="batchYearMax"
        type="number"
        placeholder="Batch year to"
        defaultValue={searchParams.get("batchYearMax") ?? ""}
      />
      <div className="flex gap-2 lg:col-span-4">
        <Button type="submit">Apply filters</Button>
        <Button type="button" variant="ghost" onClick={() => router.push("/directory")}>
          Clear
        </Button>
      </div>
    </form>
  );
}
