/**
 * REVIEWS BACKEND (Supabase) — public configuration only.
 *
 * The anon key is designed to be public: it only allows what the database's
 * Row Level Security policies allow (read approved reviews). Never put the
 * service-role key or any translation API key here — those live only in
 * Supabase Edge Function secrets. See supabase/README.md.
 *
 * Leave these empty until your Supabase project is set up:
 * the site then shows the existing testimonials and says reviews open soon.
 */
export const config = {
  supabaseUrl: "",      // e.g. "https://abcdefghijkl.supabase.co"
  supabaseAnonKey: "",  // Project Settings → API → anon public key
};
