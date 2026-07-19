"use client";

import { Checkbox } from "@/components/ui/checkbox";

export function VisibilityToggleRow({
  id,
  name,
  label,
  defaultChecked,
}: {
  id: string;
  name: string;
  label: string;
  defaultChecked: boolean;
}) {
  return (
    <label
      htmlFor={id}
      className="flex items-center justify-between rounded-md border px-3 py-2 text-sm"
    >
      <span>{label}</span>
      <Checkbox id={id} name={name} defaultChecked={defaultChecked} />
    </label>
  );
}
