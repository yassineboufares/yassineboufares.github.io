/**
 * PUBLIC REVIEWS (Supabase Free — no credit card) — public configuration only.
 *
 * The publishable key is designed to be public: the database's Row Level Security
 * only lets visitors read published reviews and add new ones (published at once,
 * after the database's anti-spam checks).
 * NEVER put the service_role / secret key here. See supabase/README.md.
 */
export const config = {
  supabaseUrl: "https://adfkskmtoiizehafssyo.supabase.co",
  supabaseAnonKey: "sb_publishable_ndm7aHToFPFQFFchKC4-TA_Xz2y9D-u", // Project Settings → API Keys → publishable key
  // CONTACT FORM → email. Web3Forms "Access Key" (free, https://web3forms.com). It is a public form key,
  // not a secret: it can only send messages to the inbox that created it.
  web3formsKey: "6b205861-f93f-46c5-8f02-2c4159e0ee02",
};
