-- Run once in the Supabase SQL editor. New projects start with no members.
begin;
create table public.achievers_members (
  profile text primary key check (profile in ('Atul','Ritika')),
  user_id uuid not null unique references auth.users(id) on delete cascade
);
create table public.achievers_plans (
  profile text primary key check (profile in ('Atul','Ritika')),
  plan jsonb,
  revision integer not null default 0,
  constraint plan_shape check (plan is null or (
    jsonb_typeof(plan) = 'object' and plan ?& array['items','topics','goal']
    and jsonb_typeof(plan->'items') = 'array'
    and jsonb_typeof(plan->'topics') = 'array'
    and jsonb_typeof(plan->'goal') = 'number'
    and octet_length(plan::text) < 2000000
  ))
);
insert into public.achievers_plans(profile) values ('Atul'), ('Ritika');
alter table public.achievers_members enable row level security;
alter table public.achievers_plans enable row level security;
revoke all on public.achievers_members, public.achievers_plans from public, anon, authenticated;
grant select on public.achievers_members, public.achievers_plans to authenticated;
grant update(plan) on public.achievers_plans to authenticated;
create policy own_membership on public.achievers_members for select to authenticated
  using (user_id = (select auth.uid()));
create policy view_both on public.achievers_plans for select to authenticated
  using (exists (select 1 from public.achievers_members where user_id = (select auth.uid())));
create policy edit_both on public.achievers_plans for update to authenticated
  using (exists (select 1 from public.achievers_members where user_id = (select auth.uid())))
  with check (exists (select 1 from public.achievers_members where user_id = (select auth.uid())));
create function public.achievers_bump_revision() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.revision := old.revision + 1;
  return new;
end;
$$;
create trigger bump_revision before update on public.achievers_plans
  for each row execute function public.achievers_bump_revision();
commit;

-- After creating the two Auth users, add their UUIDs via Table Editor
-- in achievers_members. Never grant client-side membership writes.
