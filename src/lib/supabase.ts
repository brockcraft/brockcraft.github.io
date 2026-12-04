import { createClient } from "@supabase/supabase-js";

// Public values: the project URL and the publishable key are meant to ship in
// browser code. Row-level security in supabase/migrations decides what they can do.
// Never put the secret (service-role) key here or anywhere in this repo.
export const SUPABASE_URL = "https://xqgkyyoqymifmpylrwut.supabase.co";
export const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_q2pL8_YtWrAE0X-IqLBqQw_2J-t6d4J";

export const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
  auth: { flowType: "pkce", detectSessionInUrl: true, persistSession: true },
});

export const SHOWCASE_BUCKET = "showcase";

export function showcaseImageUrl(path: string | null | undefined): string | null {
  if (!path) return null;
  // Older collections keep their images in the site itself (e.g. /hcde530/images/...).
  if (path.startsWith("/") || path.startsWith("https://")) return path;
  return `${SUPABASE_URL}/storage/v1/object/public/${SHOWCASE_BUCKET}/${path
    .split("/")
    .map(encodeURIComponent)
    .join("/")}`;
}

export function countWords(text: string | null | undefined): number {
  const t = (text ?? "").trim();
  return t ? t.split(/\s+/).length : 0;
}
