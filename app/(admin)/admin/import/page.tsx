import Link from "next/link";
import { getImportBatches } from "@/lib/data/admin";
import { CsvUploadForm } from "@/components/admin/CsvUploadForm";
import { Card, CardContent } from "@/components/ui/card";

export default async function AdminImportPage() {
  const batches = await getImportBatches();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">
          Bulk import alumni
        </h1>
        <p className="mt-1 text-muted-foreground">
          Upload a CSV of alumni to pre-register them. They can claim their
          profile later by signing up with the same email.
        </p>
      </div>

      <CsvUploadForm />

      {batches.length > 0 && (
        <div className="space-y-3">
          <h2 className="text-lg font-medium">Past imports</h2>
          {batches.map((batch) => (
            <Link key={batch.id} href={`/admin/import/${batch.id}`}>
              <Card className="transition-shadow hover:shadow-md">
                <CardContent className="flex flex-wrap items-center justify-between gap-2 pt-6">
                  <div>
                    <p className="font-medium">
                      {batch.file_name ?? "Untitled import"}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {new Date(batch.created_at).toLocaleString()}
                    </p>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {batch.success_count} created/updated · {batch.skipped_count}{" "}
                    skipped · {batch.error_count} errors
                  </p>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
