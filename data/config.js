/**
 * PUBLIC REVIEWS (Supabase Free — no credit card) — public configuration only.
 *
 * The publishable key is designed to be public: the database's Row Level Security
 * only lets visitors read approved reviews and add new (pending) ones.
 * NEVER put the service_role / secret key here. See supabase/README.md.
 */
export const config = {
  supabaseUrl: "https://adfkskmtoiizehafssyo.supabase.co",
  supabaseAnonKey: "sb_publishable_ndm7aHToFPFQFFchKC4-TA_Xz2y9D-u", // Project Settings → API Keys → publishable key
};
