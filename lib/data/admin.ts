import { createClient } from "@/lib/supabase/server";
import type { ImportBatch, ImportRowResult } from "@/lib/types";

export async function getImportBatches() {
  const supabase = await createClient();
  const { data } = await supabase
    .from("admin_import_batches")
    .select("*")
    .order("created_at", { ascending: false });
  return (data ?? []) as ImportBatch[];
}

export async function getImportBatchRows(batchId: string) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("admin_import_rows")
    .select("*")
    .eq("batch_id", batchId)
    .order("row_number");
  return (data ?? []) as ImportRowResult[];
}

export async function getAllProfiles() {
  const supabase = await createClient();
  const { data } = await supabase
    .from("profiles")
    .select("id, full_name, email, role, is_claimed, batch_year, created_at")
    .order("created_at", { ascending: false })
    .limit(200);
  return data ?? [];
}
