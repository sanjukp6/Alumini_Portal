create table public.admin_import_batches (
  id uuid primary key default gen_random_uuid(),
  admin_id uuid references public.profiles(id) on delete set null,
  file_name text,
  total_rows int not null default 0,
  success_count int not null default 0,
  error_count int not null default 0,
  skipped_count int not null default 0,
  created_at timestamptz not null default now()
);

create table public.admin_import_rows (
  id uuid primary key default gen_random_uuid(),
  batch_id uuid not null references public.admin_import_batches(id) on delete cascade,
  row_number int not null,
  raw_data jsonb not null,
  status text not null,
  error_message text,
  profile_id uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

create index admin_import_rows_batch_idx on public.admin_import_rows (batch_id);

alter table public.admin_import_batches enable row level security;
alter table public.admin_import_rows enable row level security;

create policy "admin_import_batches_admin_only" on public.admin_import_batches
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy "admin_import_rows_admin_only" on public.admin_import_rows
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());
