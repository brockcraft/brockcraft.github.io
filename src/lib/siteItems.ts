// Items for the home page shelves (Professional practice, Creative practice) and the Students’ work page.
// Read once at build time: from Supabase (public.site_items_public) when it answers,
// otherwise from the snapshot in src/data/site-items.json.
import snapshot from "../data/site-items.json";
import { SUPABASE_PUBLISHABLE_KEY, SUPABASE_URL } from "./supabaseConfig";

export type Shelf = "teaching" | "projects" | "students";

export interface SiteItem {
  slug: string;
  shelf: Shelf;
  title: string;
  year: string;
  sort: number;
  role: string;
  collaborators: { name: string; url?: string }[];
  tags: string[];
  summary: string;
  description: string[];
  links: { label: string; url: string }[];
  images: { src: string; alt: string }[];
  tile: { color: string; label: string; sub: string } | null;
}

export const SHELVES: Record<Shelf, { title: string; seeAll: string }> = {
  teaching: { title: "Professional practice", seeAll: "/professional-practice/" },
  projects: { title: "Creative practice", seeAll: "/projects/" },
  students: { title: "Students’ work", seeAll: "/studentwork/" },
};

async function fromSupabase(): Promise<SiteItem[] | null> {
  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/site_items_public?select=*`, {
      headers: { apikey: SUPABASE_PUBLISHABLE_KEY, Authorization: `Bearer ${SUPABASE_PUBLISHABLE_KEY}` },
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) return null;
    const rows = (await res.json()) as SiteItem[];
    return Array.isArray(rows) && rows.length ? rows : null;
  } catch {
    return null;
  }
}

let cache: SiteItem[] | null = null;

export async function getSiteItems(): Promise<SiteItem[]> {
  if (cache) return cache;
  const rows = (await fromSupabase()) ?? (snapshot.items as SiteItem[]);
  cache = [...rows].sort((a, b) => b.sort - a.sort);
  return cache;
}
