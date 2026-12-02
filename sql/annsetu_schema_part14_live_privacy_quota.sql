-- =====================================================================
-- AnnSetu PART 14: privacy + AI quota + private pledge photos.
-- RECORD OF CHANGES ALREADY IN THE LIVE DATABASE (made directly between Nov 28 and 30, 2026,
-- outside the migration history). Captured from the live database on Dec 2, 2026 so the repo
-- matches production. Safe to re-run; it recreates the same objects.
--  * organization_details(): organisation rows without private fields; phone/address/location
--    only for the owner, admins, and orgs with an accepted/completed pickup between them.
--  * Direct SELECT on organizations is limited to non-private columns.
--  * take_ai_request_slot(): database-backed limit on AI calls (chat 60/min 1000/day,
--    document review 20/min 200/day), callable only with the backend's AI secret.
--  * pledge-photos: private bucket for photos of food pledged to one NGO.
-- =====================================================================

-- ---------- private organisation fields ----------
create or replace function public.organization_details(p_ids uuid[] default null::uuid[])
 returns setof public.organizations
 language sql stable security definer
 set search_path to ''
as $function$
  select case when o.owner_id = auth.uid() or public.is_admin() then o
    when exists (select 1 from public.food_requests r join public.food_listings l on l.id=r.listing_id
      where r.status in ('accepted','completed') and ((r.ngo_org_id=public.my_org_id() and l.donor_org_id=o.id)
      or (l.donor_org_id=public.my_org_id() and r.ngo_org_id=o.id)))
    then jsonb_populate_record(null::public.organizations,to_jsonb(o)-array['verification_note','no_certificate_note','suspended_reason','owner_id'])
    else jsonb_populate_record(null::public.organizations,to_jsonb(o)-array['verification_note','no_certificate_note','suspended_reason','owner_id','phone','address','lat','lng','geo']) end
  from public.organizations o where auth.uid() is not null and (p_ids is null or o.id=any(p_ids))
    and (o.owner_id=auth.uid() or public.is_admin() or (p_ids is not null and o.verification='approved' and public.i_am_approved()));
$function$;
revoke all on function public.organization_details(uuid[]) from public, anon;
grant execute on function public.organization_details(uuid[]) to authenticated;

-- direct reads of organizations: non-private columns only (live state)
revoke select on public.organizations from authenticated;
grant select (about, area_served, created_at, id, kind, logo_path, name, no_certificate, org_type, owner_id, suspended, verification)
  on public.organizations to authenticated;

-- ---------- AI request quota ----------
create table if not exists site_private.ai_request_quota (
  operation text primary key,
  minute_started timestamptz,
  minute_count integer,
  day_started timestamptz,
  day_count integer
);

create or replace function public.take_ai_request_slot(p_secret text, p_operation text)
 returns boolean
 language plpgsql security definer
 set search_path to ''
as $function$
declare v_minute timestamptz:=date_trunc('minute',statement_timestamp()); v_day timestamptz:=date_trunc('day',statement_timestamp(),'UTC'); v_minute_limit integer; v_day_limit integer; v_count integer;
begin
if coalesce(p_secret,'')='' or encode(extensions.digest(p_secret,'sha256'),'hex') is distinct from (select value from site_private.config where key='ai_secret_sha256') then raise exception 'Not allowed' using errcode='42501'; end if;
case p_operation when 'chat' then v_minute_limit:=60; v_day_limit:=1000; when 'document_review' then v_minute_limit:=20; v_day_limit:=200; else raise exception 'Invalid AI operation'; end case;
insert into site_private.ai_request_quota as q(operation,minute_started,minute_count,day_started,day_count) values(p_operation,v_minute,1,v_day,1)
on conflict(operation) do update set minute_started=greatest(q.minute_started,excluded.minute_started),minute_count=case when q.minute_started<excluded.minute_started then 1 else q.minute_count+1 end,day_started=greatest(q.day_started,excluded.day_started),day_count=case when q.day_started<excluded.day_started then 1 else q.day_count+1 end
where (q.minute_started<excluded.minute_started or q.minute_count<v_minute_limit) and (q.day_started<excluded.day_started or q.day_count<v_day_limit) returning minute_count into v_count;
return v_count is not null;
end; $function$;
-- live grants: execute for anon, authenticated, service_role (the secret check guards it)
grant execute on function public.take_ai_request_slot(text, text) to anon, authenticated, service_role;

-- ---------- private photos for pledged food ----------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('pledge-photos', 'pledge-photos', false, 2097152, array['image/jpeg','image/png','image/webp'])
on conflict (id) do nothing;

create or replace function public.rep_can_read_pledge_photo(p_path text)
 returns boolean
 language sql stable security definer
 set search_path to ''
as $function$
 select exists(select 1 from public.food_listings l join public.food_requests r on r.listing_id=l.id where l.photo_path='private:'||p_path and l.need_id is not null and r.status in ('accepted','completed') and public.is_rep_of_request(r.id)); $function$;

drop policy if exists pledge_photos_upload on storage.objects;
create policy pledge_photos_upload on storage.objects for insert to authenticated
  with check (bucket_id = 'pledge-photos' and (storage.foldername(name))[1] = (auth.uid())::text and public.my_org_approved('donor'));
drop policy if exists pledge_photos_read on storage.objects;
create policy pledge_photos_read on storage.objects for select to authenticated
  using (bucket_id = 'pledge-photos' and (
    (storage.foldername(name))[1] = (auth.uid())::text or public.is_admin() or public.rep_can_read_pledge_photo(name)
    or exists (select 1 from public.food_listings l where l.photo_path = 'private:' || objects.name and l.reserved_for = public.my_org_id())));
