/**
 * PUBLIC REVIEWS (Supabase Free — no credit card) — public configuration only.
 *
 * The anon / publishable key is designed to be public: the database's Row Level
 * Security only lets visitors read published reviews and add new ones.
 * NEVER put the service_role / secret key here. See supabase/README.md.
 *
 * Leave empty until your Supabase project exists: the site then says reviews are
 * being set up and never shows fake ratings.
 */
export const config = {
  supabaseUrl: "",      // e.g. "https://abcdefghijkl.supabase.co"
  supabaseAnonKey: "",  // Project Settings → API → anon / publishable key
};
