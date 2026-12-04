-- 005_site_items.sql
-- Content for the home page shelves (Professional practice, Creative practice), their See all
-- pages, and the Students’ work page.
-- Run once in the Supabase SQL editor, then run supabase/seed/site_items.sql to load the items.
-- Safe to re-run.
--
-- Table
--   site_items         one row per project or teaching item; edited by Claude through
--                      SQL files in pull requests, never from the site
-- View
--   site_items_public  what the site build reads: unhidden rows, public columns only
--
-- The site reads this at build time and falls back to src/data/site-items.json.

begin;

create table if not exists public.site_items (
  slug          text primary key check (slug ~ '^[a-z0-9-]{1,60}$'),
  shelf         text not null check (shelf in ('teaching', 'projects', 'students')),
  title         text not null check (char_length(title) between 1 and 120),
  year          text not null default '' check (char_length(year) <= 40),
  sort          numeric not null default 0,
  role          text not null default '' check (char_length(role) <= 200),
  collaborators jsonb not null default '[]'::jsonb check (jsonb_typeof(collaborators) = 'array'),
  tags          text[] not null default '{}',
  summary       text not null default '' check (char_length(summary) <= 200),
  description   text[] not null default '{}',
  links         jsonb not null default '[]'::jsonb check (jsonb_typeof(links) = 'array'),
  images        jsonb not null default '[]'::jsonb check (jsonb_typeof(images) = 'array'),
  tile          jsonb,
  hidden        boolean not null default false,
  updated_at    timestamptz not null default now()
);

create or replace view public.site_items_public as
  select slug, shelf, title, year, sort, role, collaborators, tags, summary,
         description, links, images, tile
  from public.site_items
  where not hidden;

-- Public read through the view only. No writes from the site: edits come from SQL run by the owner.
alter table public.site_items enable row level security;
revoke all on public.site_items from anon, authenticated;
revoke all on public.site_items_public from anon, authenticated;
grant select on public.site_items_public to anon, authenticated;

commit;
