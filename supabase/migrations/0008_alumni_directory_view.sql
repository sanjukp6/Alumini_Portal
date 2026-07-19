-- Column-level privacy workaround: RLS is row-level only, so this view (owned by
-- the migration role, running with definer-style privileges since security_invoker
-- is false) reads across all profiles but masks each field per-row according to
-- that profile owner's own visibility flags. All directory browsing must query
-- this view, never the raw profiles table cross-user.
create view public.alumni_directory
with (security_invoker = false) as
select
  p.id,
  p.full_name,
  p.avatar_url,
  p.batch_year,
  p.department_id,
  d.name as department_name,
  p.industry_id,
  i.name as industry_name,
  case when p.show_company then p.current_company else null end as current_company,
  case when p.show_job_title then p.job_title else null end as job_title,
  case when p.show_location then p.location_city else null end as location_city,
  case when p.show_location then p.location_country else null end as location_country,
  case when p.show_email then p.email else null end as email,
  case when p.show_phone then p.phone else null end as phone,
  p.linkedin_url,
  p.bio,
  p.skills,
  p.referral_helped_count,
  p.search_vector
from public.profiles p
left join public.departments d on d.id = p.department_id
left join public.industries i on i.id = p.industry_id
where p.is_claimed = true and p.role = 'alumni';

grant select on public.alumni_directory to authenticated;
