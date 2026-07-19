"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getCurrentUserAndProfile } from "@/lib/data/profile";
import { importRowSchema, type ImportRow } from "@/lib/validations/csvImport";

export type ImportActionState =
  | { error?: string; batchId?: string }
  | undefined;

export async function importAlumniCsv(
  _prevState: ImportActionState,
  formData: FormData,
): Promise<ImportActionState> {
  const { profile } = await getCurrentUserAndProfile();
  if (!profile || profile.role !== "admin") {
    return { error: "Only admins can import alumni" };
  }

  const rawRowsJson = formData.get("rows");
  const fileName = formData.get("file_name");
  if (typeof rawRowsJson !== "string") {
    return { error: "No rows provided" };
  }

  let rawRows: unknown[];
  try {
    rawRows = JSON.parse(rawRowsJson);
  } catch {
    return { error: "Could not read CSV data" };
  }

  if (!Array.isArray(rawRows) || rawRows.length === 0) {
    return { error: "CSV file is empty" };
  }

  const supabase = await createClient();
  const admin = createAdminClient();

  const { data: batch, error: batchError } = await supabase
    .from("admin_import_batches")
    .insert({
      admin_id: profile.id,
      file_name: typeof fileName === "string" ? fileName : null,
      total_rows: rawRows.length,
    })
    .select("id")
    .single();

  if (batchError || !batch) {
    return { error: batchError?.message ?? "Failed to start import" };
  }

  const departmentCache = new Map<string, string>();
  let successCount = 0;
  let errorCount = 0;
  let skippedCount = 0;

  for (let i = 0; i < rawRows.length; i++) {
    const rowNumber = i + 1;
    const parsed = importRowSchema.safeParse(rawRows[i]);

    if (!parsed.success) {
      errorCount++;
      await supabase.from("admin_import_rows").insert({
        batch_id: batch.id,
        row_number: rowNumber,
        raw_data: rawRows[i] as Record<string, unknown>,
        status: "error",
        error_message: parsed.error.issues[0]?.message ?? "Invalid row",
      });
      continue;
    }

    const row: ImportRow = parsed.data;
    const departmentId = await resolveDepartmentId(admin, departmentCache, row.department);

    const { data: existingProfile } = await admin
      .from("profiles")
      .select("id, is_claimed")
      .eq("email", row.email)
      .maybeSingle();

    if (existingProfile && existingProfile.is_claimed) {
      skippedCount++;
      await supabase.from("admin_import_rows").insert({
        batch_id: batch.id,
        row_number: rowNumber,
        raw_data: row,
        status: "skipped_already_claimed",
        profile_id: existingProfile.id,
      });
      continue;
    }

    const profileData = {
      email: row.email,
      full_name: row.full_name || null,
      batch_year: row.batch_year ?? null,
      department_id: departmentId,
      current_company: row.current_company || null,
      job_title: row.job_title || null,
      location_city: row.location_city || null,
      location_country: row.location_country || null,
      role: "alumni" as const,
      is_claimed: false,
      onboarding_completed: true,
    };

    if (existingProfile) {
      const { error: updateError } = await admin
        .from("profiles")
        .update(profileData)
        .eq("id", existingProfile.id);

      if (updateError) {
        errorCount++;
        await supabase.from("admin_import_rows").insert({
          batch_id: batch.id,
          row_number: rowNumber,
          raw_data: row,
          status: "error",
          error_message: updateError.message,
        });
        continue;
      }

      successCount++;
      await supabase.from("admin_import_rows").insert({
        batch_id: batch.id,
        row_number: rowNumber,
        raw_data: row,
        status: "matched_existing",
        profile_id: existingProfile.id,
      });
    } else {
      const { data: newProfile, error: insertError } = await admin
        .from("profiles")
        .insert(profileData)
        .select("id")
        .single();

      if (insertError) {
        errorCount++;
        await supabase.from("admin_import_rows").insert({
          batch_id: batch.id,
          row_number: rowNumber,
          raw_data: row,
          status: "error",
          error_message: insertError.message,
        });
        continue;
      }

      successCount++;
      await supabase.from("admin_import_rows").insert({
        batch_id: batch.id,
        row_number: rowNumber,
        raw_data: row,
        status: "created",
        profile_id: newProfile.id,
      });
    }
  }

  await supabase
    .from("admin_import_batches")
    .update({
      success_count: successCount,
      error_count: errorCount,
      skipped_count: skippedCount,
    })
    .eq("id", batch.id);

  revalidatePath("/admin/import");
  return { batchId: batch.id };
}

async function resolveDepartmentId(
  admin: ReturnType<typeof createAdminClient>,
  cache: Map<string, string>,
  departmentName: string | undefined,
): Promise<string | null> {
  if (!departmentName) return null;
  const key = departmentName.trim().toLowerCase();
  if (!key) return null;
  if (cache.has(key)) return cache.get(key)!;

  const { data: existing } = await admin
    .from("departments")
    .select("id")
    .ilike("name", departmentName.trim())
    .maybeSingle();

  if (existing) {
    cache.set(key, existing.id);
    return existing.id;
  }

  const { data: created } = await admin
    .from("departments")
    .insert({ name: departmentName.trim() })
    .select("id")
    .single();

  if (created) cache.set(key, created.id);
  return created?.id ?? null;
}
