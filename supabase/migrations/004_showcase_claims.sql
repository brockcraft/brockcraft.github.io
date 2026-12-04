-- Let students sign in and edit entries that were loaded for them (e.g. the
-- HCDE 530 MP2 collection, loaded in 002 with user_id null).
--
--   showcase_claims   which student (UW email) owns which loaded entry. Private:
--                     no API access. Rows are loaded from a file kept off the repo.
--   claim_showcase_entry(course, term, collection)
--                     links the signed-in student's loaded entry to their account.
--
-- A collection with claim rows takes no new entries: students edit their own.

begin;

create table if not exists public.showcase_claims (
  course     text not null,
  term       text not null,
  collection text not null,
  legacy_id  text not null,
  email      text not null check (email = lower(email) and email like '%@uw.edu'),
  primary key (course, term, collection, legacy_id),
  unique (course, term, collection, email)
);

alter table public.showcase_claims enable row level security;
revoke all on public.showcase_claims from anon, authenticated;

-- True when the collection takes new entries (it has no claim rows).
create or replace function public.showcase_accepts_new(p_course text, p_term text, p_collection text)
returns boolean language sql stable security definer set search_path = '' as $$
  select not exists (
    select 1 from public.showcase_claims c
    where c.course = p_course and c.term = p_term and c.collection = p_collection);
$$;

-- Link the signed-in student's loaded entry to them. Returns the entry id, or
-- null when there is nothing to link. Safe to call on every visit.
create or replace function public.claim_showcase_entry(p_course text, p_term text, p_collection text)
returns uuid language plpgsql volatile security definer set search_path = '' as $$
declare
  v_uid   uuid := auth.uid();
  v_email text := lower(auth.jwt() ->> 'email');
  v_id    uuid;
begin
  if v_uid is null or not public.is_enrolled(p_course, p_term) then
    return null;
  end if;

  select e.id into v_id from public.showcase_entries e
  where e.course = p_course and e.term = p_term and e.collection = p_collection
    and e.user_id = v_uid;
  if v_id is not null then
    return v_id;
  end if;

  update public.showcase_entries e
     set user_id = v_uid
    from public.showcase_claims c
   where c.course = p_course and c.term = p_term and c.collection = p_collection
     and c.email = v_email
     and e.course = c.course and e.term = c.term and e.collection = c.collection
     and e.legacy_id = c.legacy_id
     and e.user_id is null
  returning e.id into v_id;
  return v_id;
end $$;

revoke all on function public.showcase_accepts_new(text, text, text) from public, anon;
revoke all on function public.claim_showcase_entry(text, text, text) from public, anon;
grant execute on function public.showcase_accepts_new(text, text, text) to authenticated;
grant execute on function public.claim_showcase_entry(text, text, text) to authenticated;

drop policy if exists "enrolled students add own entry" on public.showcase_entries;
create policy "enrolled students add own entry" on public.showcase_entries
  for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and public.is_enrolled(course, term)
    and public.showcase_is_open(course, term, collection)
    and public.showcase_accepts_new(course, term, collection));

-- Students can delete their own entry while the collection is open.
grant delete on public.showcase_entries to authenticated;
drop policy if exists "students delete own entry" on public.showcase_entries;
create policy "students delete own entry" on public.showcase_entries
  for delete to authenticated
  using (
    user_id = (select auth.uid())
    and public.showcase_is_open(course, term, collection));

-- HCDE 530 Sp26 MP2: students can edit their entries until this date.
insert into public.showcase_windows (course, term, collection, closes_at)
values ('hcde530', 'sp26', 'mp2', '2027-06-30 23:59:00-07')
on conflict (course, term, collection) do update set closes_at = excluded.closes_at;

commit;
