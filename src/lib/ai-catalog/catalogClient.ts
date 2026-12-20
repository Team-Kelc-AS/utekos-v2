import { createClient } from "@supabase/supabase-js";

const project = "https://hkoawfbomhnzupcsdggb.supabase.co";

export function catalogClient() {
  const url = process.env.SUPABASE_VERCEL_SUPABASE_URL?.replace(/\/$/, "");
  const key = process.env.SUPABASE_VERCEL_SUPABASE_SECRET_KEY;
  if (url !== project || !key) throw new Error("Missing or mismatched Utekos catalog credentials");
  return createClient(project, key, { auth: { persistSession: false, autoRefreshToken: false } });
}
