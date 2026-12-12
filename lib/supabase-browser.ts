import { supabasePublishableKey, supabaseUrl } from "@/lib/supabase-public";
import { createClient, type Session, type SupabaseClient } from "@supabase/supabase-js";

let client: SupabaseClient | undefined;

export function browserSupabase() {
  client ??= createClient(supabaseUrl, supabasePublishableKey, {
    auth: { flowType: "pkce", detectSessionInUrl: true },
  });
  return client;
}

// Google and Apple put the person's name on the auth user, not on profiles.
// Fill an empty profile name from that metadata. Never overwrites a name already saved.
export async function syncProfileName(session: Session | null) {
  const user = session?.user;
  if (!user) return;
  const meta = user.user_metadata ?? {};
  const raw = meta.full_name ?? meta.name;
  const name = typeof raw === "string" ? raw.trim() : "";
  if (!name) return;
  await browserSupabase().from("profiles").update({ display_name: name }).eq("id", user.id).is("display_name", null);
}
