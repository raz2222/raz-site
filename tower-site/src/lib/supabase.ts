import type { SupabaseClient } from "@supabase/supabase-js"

// Same arrangement as raz-site's supabaseLazy: the client is ~50KB gzipped and
// nothing needs it to paint, so it loads after first render.
let client: Promise<SupabaseClient> | null = null

export function getSupabase(): Promise<SupabaseClient> {
  if (!client) {
    client = import("@supabase/supabase-js").then(({ createClient }) =>
      createClient(import.meta.env.VITE_SUPABASE_URL, import.meta.env.VITE_SUPABASE_ANON_KEY, {
        auth: { persistSession: false, autoRefreshToken: false },
      })
    )
  }
  return client
}
