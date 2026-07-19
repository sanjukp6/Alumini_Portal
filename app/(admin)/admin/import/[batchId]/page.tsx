import { notFound } from "next/navigation";
import { getImportBatchRows } from "@/lib/data/admin";
import { createClient } from "@/lib/supabase/server";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

const statusVariant: Record<
  string,
  "default" | "secondary" | "destructive" | "outline"
> = {
  created: "default",
  matched_existing: "secondary",
  skipped_already_claimed: "outline",
  error: "destructive",
};

export default async function ImportBatchPage({
  params,
}: {
  params: Promise<{ batchId: string }>;
}) {
  const { batchId } = await params;
  const supabase = await createClient();
  const { data: batch } = await supabase
    .from("admin_import_batches")
    .select("*")
    .eq("id", batchId)
    .maybeSingle();

  if (!batch) notFound();

  const rows = await getImportBatchRows(batchId);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">
          {batch.file_name ?? "Import results"}
        </h1>
        <p className="mt-1 text-muted-foreground">
          {batch.success_count} created/updated · {batch.skipped_count} skipped ·{" "}
          {batch.error_count} errors out of {batch.total_rows} rows
        </p>
      </div>

      <div className="overflow-x-auto rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Row</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Details</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((row) => (
              <TableRow key={row.id}>
                <TableCell>{row.row_number}</TableCell>
                <TableCell>
                  {String(
                    (row.raw_data as Record<string, unknown>)?.email ?? "",
                  )}
                </TableCell>
                <TableCell>
                  <Badge variant={statusVariant[row.status]}>
                    {row.status.replace(/_/g, " ")}
                  </Badge>
                </TableCell>
                <TableCell className="text-sm text-muted-foreground">
                  {row.error_message ?? "—"}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
