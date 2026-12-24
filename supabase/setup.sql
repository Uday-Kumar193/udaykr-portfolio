-- Run once in the SQL editor of a NEW dedicated Supabase project.
-- This is setup SQL, not a CLI migration. No passwords or keys are embedded.
begin;
create table public.portfolio_admins (
 user_id uuid primary key references auth.users(id) on delete cascade
);
create table public.portfolio_content (
 id text primary key check (id = 'main'),
 data jsonb not null check (
   jsonb_typeof(data) = 'object' and
   octet_length(data::text) <= 700000 and
   data ? 'profile' and jsonb_typeof(data->'profile')='object' and
   data ? 'projects' and jsonb_typeof(data->'projects')='array'
 ),
 updated_at timestamptz not null default now()
);
create table public.portfolio_messages (
 id uuid primary key default gen_random_uuid(),
 name text not null check (char_length(name) between 1 and 100),
 email text not null check (char_length(email) between 3 and 254),
 subject text not null check (char_length(subject) between 1 and 150),
 message text not null check (char_length(message) between 10 and 3000),
 created_at timestamptz not null default now(),
 read_at timestamptz
);
create index portfolio_messages_recent on public.portfolio_messages(created_at);
create index portfolio_messages_sender on public.portfolio_messages(lower(email),created_at);
alter table public.portfolio_admins enable row level security;
alter table public.portfolio_content enable row level security;
alter table public.portfolio_messages enable row level security;
-- Explicit least-privilege grants; don't depend on default API grants.
revoke all on public.portfolio_admins, public.portfolio_content, public.portfolio_messages from public, anon, authenticated;
grant select on public.portfolio_content to anon, authenticated;
grant select on public.portfolio_admins to authenticated;
grant insert, update on public.portfolio_content to authenticated;
grant select, delete on public.portfolio_messages to authenticated;
grant update(read_at) on public.portfolio_messages to authenticated;
grant select, insert on public.portfolio_messages to service_role;
create policy owner_can_read_self on public.portfolio_admins for select to authenticated
 using (user_id=(select auth.uid()));
create policy public_can_read_content on public.portfolio_content for select to anon, authenticated using (true);
create policy owner_can_insert_content on public.portfolio_content for insert to authenticated
 with check (exists (select 1 from public.portfolio_admins where user_id=(select auth.uid())));
create policy owner_can_update_content on public.portfolio_content for update to authenticated
 using (exists (select 1 from public.portfolio_admins where user_id=(select auth.uid())))
 with check (exists (select 1 from public.portfolio_admins where user_id=(select auth.uid())));
create policy owner_can_read_messages on public.portfolio_messages for select to authenticated
 using (exists (select 1 from public.portfolio_admins where user_id=(select auth.uid())));
create policy owner_can_mark_messages on public.portfolio_messages for update to authenticated
 using (exists (select 1 from public.portfolio_admins where user_id=(select auth.uid())))
 with check (exists (select 1 from public.portfolio_admins where user_id=(select auth.uid())));
create policy owner_can_delete_messages on public.portfolio_messages for delete to authenticated
 using (exists (select 1 from public.portfolio_admins where user_id=(select auth.uid())));
-- Browser clients cannot insert messages directly. Only the server-side contact function can.
-- SECURITY INVOKER: caller must have appropriate table rights (service_role).
-- Serializes submissions to make the per-sender and global throttles atomic.
create function public.submit_portfolio_message(
 p_name text, p_email text, p_subject text, p_message text
) returns uuid language plpgsql security invoker set search_path = '' as $$
declare result_id uuid;
begin
 if p_name is null or p_email is null or p_subject is null or p_message is null
    or char_length(btrim(p_name)) not between 1 and 100
    or char_length(btrim(p_email)) not between 3 and 254
    or p_email !~* '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'
    or char_length(btrim(p_subject)) not between 1 and 150
    or char_length(btrim(p_message)) not between 10 and 3000 then
    raise exception 'Invalid message' using errcode='22023';
 end if;
 perform pg_catalog.pg_advisory_xact_lock(753291014);
 if (select count(*) from public.portfolio_messages where lower(email)=lower(btrim(p_email)) and created_at>now()-interval '1 hour') >= 3
    or (select count(*) from public.portfolio_messages where created_at>now()-interval '1 hour') >= 40 then
    raise exception 'Rate limit reached' using errcode='P0001';
 end if;
 insert into public.portfolio_messages(name,email,subject,message)
 values(btrim(p_name),lower(btrim(p_email)),btrim(p_subject),btrim(p_message)) returning id into result_id;
 return result_id;
end;
$$;
revoke all on function public.submit_portfolio_message(text,text,text,text) from public, anon, authenticated;
grant execute on function public.submit_portfolio_message(text,text,text,text) to service_role;
-- Portfolio images and resumes are intentionally public, not confidential.
insert into storage.buckets (id,name,public,file_size_limit,allowed_mime_types)
 values ('portfolio-assets','portfolio-assets',true,5242880,array['application/pdf','image/jpeg','image/png','image/webp']);
create policy portfolio_asset_owner_upload on storage.objects for insert to authenticated
 with check (bucket_id='portfolio-assets' and exists (select 1 from public.portfolio_admins where user_id=(select auth.uid())));
create policy portfolio_asset_owner_list on storage.objects for select to authenticated
 using (bucket_id='portfolio-assets' and exists (select 1 from public.portfolio_admins where user_id=(select auth.uid())));
create policy portfolio_asset_owner_delete on storage.objects for delete to authenticated
 using (bucket_id='portfolio-assets' and exists (select 1 from public.portfolio_admins where user_id=(select auth.uid())));
commit;
-- AFTER creating the owner's confirmed email/password account manually in Auth:
-- insert into public.portfolio_admins(user_id) values ('PASTE_OWNER_AUTH_USER_UUID_HERE');
-- Never authorize an email address supplied by a browser; use the exact Auth user's UUID.
