-- 001_showcase.sql
-- Course project showcases (HCDE 536 Au26 first; HCDE 530 MP2 later).
-- Run once in the Supabase SQL editor. Safe to re-run: it creates what is
-- missing and replaces functions, policies and the view.
--
-- Tables
--   showcase_entries   one row per student per course/term/collection
--   showcase_windows   when each collection closes (enforced here, not in the page)
--   roster             enrolled UW emails per course/term (private; loaded separately)
-- View
--   showcase_public    what the public pages read: published, unhidden, safe columns only
-- Storage
--   bucket "showcase", public read, path <course>/<term>/<collection>/<user_id>/<file>
-- Auth hook
--   require_uw_email   Before User Created hook: only @uw.edu accounts can be created

begin;

-- ── Tables ──────────────────────────────────────────────────────────────────

create table if not exists public.roster (
  course text not null,
  term   text not null,
  email  text not null check (email = lower(email) and email like '%@uw.edu'),
  primary key (course, term, email)
);

create table if not exists public.showcase_windows (
  course     text not null,
  term       text not null,
  collection text not null,
  closes_at  timestamptz not null,
  primary key (course, term, collection)
);

create table if not exists public.showcase_entries (
  id                uuid primary key default gen_random_uuid(),
  course            text not null,
  term              text not null,
  collection        text not null,
  user_id           uuid references auth.users (id) on delete set null,
  legacy_id         text,
  title             text not null check (char_length(title) between 1 and 120),
  display_name      text check (char_length(display_name) <= 200),
  summary           text check (
                      char_length(summary) <= 200
                      and coalesce(array_length(regexp_split_to_array(btrim(summary), '\s+'), 1), 0) <= 20),
  description       text check (char_length(description) <= 2000),
  setting           text check (char_length(setting) <= 300),
  image_path        text check (char_length(image_path) <= 300),
  image_alt         text check (char_length(image_alt) <= 400),
  image_credit      text check (char_length(image_credit) <= 200),
  project_url       text check (project_url ~ '^https://' and char_length(project_url) <= 500),
  notes             text check (char_length(notes) <= 2000),
  consent_publish   boolean not null default false,
  consent_show_name boolean not null default false,
  consent_photo     boolean not null default false,
  hidden            boolean not null default false,
  extra             jsonb not null default '{}'::jsonb,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now(),
  constraint image_needs_alt check (image_path is null or nullif(btrim(image_alt), '') is not null),
  constraint one_entry_per_student unique (user_id, course, term, collection)
);

create index if not exists showcase_entries_listing
  on public.showcase_entries (course, term, collection);

-- updated_at
create or replace function public.showcase_touch_updated_at()
returns trigger language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  return new;
end $$;

drop trigger if exists showcase_entries_touch on public.showcase_entries;
create trigger showcase_entries_touch
  before update on public.showcase_entries
  for each row execute function public.showcase_touch_updated_at();

-- ── Helper functions (used by policies and by the submit page) ──────────────

-- True when the signed-in user's email is @uw.edu and on the roster.
create or replace function public.is_enrolled(p_course text, p_term text)
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce(lower(auth.jwt() ->> 'email') like '%@uw.edu', false)
     and exists (
       select 1 from public.roster r
       where r.course = p_course and r.term = p_term
         and r.email = lower(auth.jwt() ->> 'email'));
$$;

-- True while the collection is open.
create or replace function public.showcase_is_open(p_course text, p_term text, p_collection text)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.showcase_windows w
    where w.course = p_course and w.term = p_term and w.collection = p_collection
      and now() < w.closes_at);
$$;

-- When the collection closes (for the submit page to show).
create or replace function public.showcase_closes_at(p_course text, p_term text, p_collection text)
returns timestamptz language sql stable security definer set search_path = '' as $$
  select w.closes_at from public.showcase_windows w
  where w.course = p_course and w.term = p_term and w.collection = p_collection;
$$;

revoke all on function public.is_enrolled(text, text) from public, anon;
revoke all on function public.showcase_is_open(text, text, text) from public, anon;
revoke all on function public.showcase_closes_at(text, text, text) from public;
grant execute on function public.is_enrolled(text, text) to authenticated;
grant execute on function public.showcase_is_open(text, text, text) to authenticated;
grant execute on function public.showcase_closes_at(text, text, text) to anon, authenticated;
revoke all on function public.showcase_touch_updated_at() from public, anon, authenticated;

-- ── Row-level security and grants ───────────────────────────────────────────

alter table public.roster enable row level security;
alter table public.showcase_windows enable row level security;
alter table public.showcase_entries enable row level security;

-- roster and windows: no API access at all (functions above read them).
revoke all on public.roster from anon, authenticated;
revoke all on public.showcase_windows from anon, authenticated;

-- entries: students read their own row, insert one row, update content and consent.
revoke all on public.showcase_entries from anon, authenticated;
grant select on public.showcase_entries to authenticated;
grant insert (course, term, collection, user_id,
              title, display_name, summary, description, setting,
              image_path, image_alt, image_credit, project_url, notes,
              consent_publish, consent_show_name, consent_photo)
  on public.showcase_entries to authenticated;
grant update (title, display_name, summary, description, setting,
              image_path, image_alt, image_credit, project_url, notes,
              consent_publish, consent_show_name, consent_photo)
  on public.showcase_entries to authenticated;

drop policy if exists "students read own entry" on public.showcase_entries;
create policy "students read own entry" on public.showcase_entries
  for select to authenticated
  using (user_id = (select auth.uid()));

drop policy if exists "enrolled students add own entry" on public.showcase_entries;
create policy "enrolled students add own entry" on public.showcase_entries
  for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and public.is_enrolled(course, term)
    and public.showcase_is_open(course, term, collection));

drop policy if exists "enrolled students edit own entry" on public.showcase_entries;
create policy "enrolled students edit own entry" on public.showcase_entries
  for update to authenticated
  using (user_id = (select auth.uid()))
  with check (
    user_id = (select auth.uid())
    and public.is_enrolled(course, term)
    and public.showcase_is_open(course, term, collection));

-- ── Public view ─────────────────────────────────────────────────────────────
-- Runs with the owner's rights so the public can read published rows without
-- any access to the table. Leaves out user_id, notes, consents and hidden.

drop view if exists public.showcase_public;
create view public.showcase_public as
  select e.id, e.course, e.term, e.collection, e.legacy_id,
         e.title,
         case when e.consent_show_name then nullif(btrim(e.display_name), '') end as display_name,
         e.summary, e.description, e.setting,
         e.image_path, e.image_alt, e.image_credit, e.project_url,
         e.extra, e.created_at, e.updated_at
  from public.showcase_entries e
  where e.consent_publish and e.consent_photo and not e.hidden;

revoke all on public.showcase_public from anon, authenticated;
grant select on public.showcase_public to anon, authenticated;

-- ── Storage ─────────────────────────────────────────────────────────────────

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('showcase', 'showcase', true, 2097152, array['image/webp', 'image/jpeg', 'image/png'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- Path: <course>/<term>/<collection>/<user_id>/<file>
drop policy if exists "showcase students upload to own folder" on storage.objects;
create policy "showcase students upload to own folder" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'showcase'
    and (storage.foldername(name))[4] = (select auth.uid())::text
    and public.is_enrolled((storage.foldername(name))[1], (storage.foldername(name))[2])
    and public.showcase_is_open((storage.foldername(name))[1], (storage.foldername(name))[2],
                                (storage.foldername(name))[3]));

drop policy if exists "showcase students see own folder" on storage.objects;
create policy "showcase students see own folder" on storage.objects
  for select to authenticated
  using (
    bucket_id = 'showcase'
    and (storage.foldername(name))[4] = (select auth.uid())::text);

-- ── Auth hook: only @uw.edu accounts ────────────────────────────────────────
-- Turn on in Dashboard > Authentication > Hooks > Before User Created,
-- pointing at public.require_uw_email.

create or replace function public.require_uw_email(event jsonb)
returns jsonb language plpgsql as $$
begin
  if lower(coalesce(event -> 'user' ->> 'email', '')) like '%@uw.edu' then
    return '{}'::jsonb;
  end if;
  return jsonb_build_object('error', jsonb_build_object(
    'message', 'Use your UW account (@uw.edu) to sign in.',
    'http_code', 403));
end $$;

grant usage on schema public to supabase_auth_admin;
grant execute on function public.require_uw_email(jsonb) to supabase_auth_admin;
revoke execute on function public.require_uw_email(jsonb) from authenticated, anon, public;

-- ── HCDE 536 Au26 window ────────────────────────────────────────────────────
-- Closes Fri 11 Dec 2026, noon Pacific.

insert into public.showcase_windows (course, term, collection, closes_at)
values ('hcde536', 'au26', 'final-project', '2026-12-11 12:00:00-08')
on conflict (course, term, collection) do update set closes_at = excluded.closes_at;

commit;
