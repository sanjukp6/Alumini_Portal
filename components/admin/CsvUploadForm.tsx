"use client";

import { useActionState, useEffect, useState } from "react";
import Papa from "papaparse";
import { useRouter } from "next/navigation";
import { importAlumniCsv } from "@/app/(admin)/admin/import/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function CsvUploadForm() {
  const [state, formAction, isPending] = useActionState(
    importAlumniCsv,
    undefined,
  );
  const [rowsJson, setRowsJson] = useState("");
  const [fileName, setFileName] = useState("");
  const [parseError, setParseError] = useState<string | null>(null);
  const [rowCount, setRowCount] = useState(0);
  const router = useRouter();

  useEffect(() => {
    if (state?.batchId) {
      router.push(`/admin/import/${state.batchId}`);
    }
  }, [state, router]);

  function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    setParseError(null);
    setFileName(file.name);

    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        if (results.errors.length > 0) {
          setParseError(results.errors[0].message);
          return;
        }
        setRowsJson(JSON.stringify(results.data));
        setRowCount(results.data.length);
      },
      error: (error: Error) => setParseError(error.message),
    });
  }

  return (
    <form action={formAction} className="space-y-4 rounded-lg border p-4">
      <div className="space-y-2">
        <Label htmlFor="csv_file">CSV file</Label>
        <Input
          id="csv_file"
          type="file"
          accept=".csv"
          onChange={handleFileChange}
        />
        <p className="text-xs text-muted-foreground">
          Expected columns: email (required), full_name, batch_year,
          department, current_company, job_title, location_city,
          location_country
        </p>
      </div>

      <input type="hidden" name="rows" value={rowsJson} />
      <input type="hidden" name="file_name" value={fileName} />

      {rowCount > 0 && (
        <p className="text-sm text-muted-foreground">
          {rowCount} rows ready to import
        </p>
      )}

      {parseError && <p className="text-sm text-destructive">{parseError}</p>}
      {state?.error && <p className="text-sm text-destructive">{state.error}</p>}

      <Button type="submit" disabled={isPending || !rowsJson}>
        {isPending ? "Importing..." : "Import alumni"}
      </Button>
    </form>
  );
}
