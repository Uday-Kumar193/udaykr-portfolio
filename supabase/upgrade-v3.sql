-- V3 upgrade: run after setup.sql for NEW installs, or on the existing V2 project.
-- Re-running this file refreshes the same policy/function without replacing any rows.
begin;
create table if not exists public.portfolio_drafts (
 id text primary key check (id='main'),
 data jsonb not null check (jsonb_typeof(data)='object' and octet_length(data::text)<=700000 and jsonb_typeof(data->'profile')='object' and jsonb_typeof(data->'projects')='array'),
 updated_at timestamptz not null default now()
);
alter table public.portfolio_drafts enable row level security;
revoke all on public.portfolio_drafts from public,anon,authenticated;
grant select, insert, update on public.portfolio_drafts to authenticated;
drop policy if exists portfolio_drafts_owner_select on public.portfolio_drafts;
drop policy if exists portfolio_drafts_owner_insert on public.portfolio_drafts;
drop policy if exists portfolio_drafts_owner_update on public.portfolio_drafts;
create policy portfolio_drafts_owner_select on public.portfolio_drafts for select to authenticated
 using (exists(select 1 from public.portfolio_admins where user_id=(select auth.uid())));
create policy portfolio_drafts_owner_insert on public.portfolio_drafts for insert to authenticated
 with check (exists(select 1 from public.portfolio_admins where user_id=(select auth.uid())));
create policy portfolio_drafts_owner_update on public.portfolio_drafts for update to authenticated
 using (exists(select 1 from public.portfolio_admins where user_id=(select auth.uid())))
 with check (exists(select 1 from public.portfolio_admins where user_id=(select auth.uid())));
-- Invoker runs with caller's permissions and existing owner-only RLS policies.
-- Both writes happen in the same transaction; failure rolls back both.
create or replace function public.publish_portfolio_v3(p_draft jsonb,p_public jsonb)
 returns void language plpgsql security invoker set search_path='' as $$
begin
 if (select auth.uid()) is null or not exists (
  select 1 from public.portfolio_admins where user_id=(select auth.uid())
 ) then
  raise exception 'Portfolio owner required' using errcode='42501';
 end if;
 if p_draft->>'schemaVersion' is distinct from '3' or p_public->>'schemaVersion' is distinct from '3' then
  raise exception 'V3 data required' using errcode='22023';
 end if;
 insert into public.portfolio_drafts(id,data,updated_at)
 values('main',p_draft,pg_catalog.now())
 on conflict(id) do update set data=excluded.data,updated_at=excluded.updated_at;
 insert into public.portfolio_content(id,data,updated_at)
 values('main',p_public,pg_catalog.now())
 on conflict(id) do update set data=excluded.data,updated_at=excluded.updated_at;
end;
$$;
revoke all on function public.publish_portfolio_v3(jsonb,jsonb) from public,anon,authenticated;
grant execute on function public.publish_portfolio_v3(jsonb,jsonb) to authenticated;
commit;
