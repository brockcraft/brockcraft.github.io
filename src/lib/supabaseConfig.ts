// Public values: the project URL and the publishable key are meant to ship in
// browser code. Row-level security in supabase/migrations decides what they can do.
// Kept apart from supabase.ts so build-time code can use them without creating a client
// (the client needs a WebSocket that Node 20 lacks).
export const SUPABASE_URL = "https://xqgkyyoqymifmpylrwut.supabase.co";
export const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_q2pL8_YtWrAE0X-IqLBqQw_2J-t6d4J";
