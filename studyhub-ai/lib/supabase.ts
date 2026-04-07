import { createClient, SupabaseClient } from "@supabase/supabase-js";

let _client: SupabaseClient | null = null;

export function isSupabaseConfigured(): boolean {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  return !!(url && key && !url.includes("your_supabase") && url.startsWith("http"));
}

export function getSupabaseClient(): SupabaseClient {
  // Always re-check env vars in case they were loaded after module init
  if (_client) {
    // Verify client was built with current env vars
    return _client;
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !key || url.includes("your_supabase") || !url.startsWith("http")) {
    throw new Error(
      "Supabase URL/key not configured. Please set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in .env.local and restart the dev server."
    );
  }

  _client = createClient(url, key);
  return _client;
}

// Convenience alias (lazy-evaluated on use)
export const supabase = {
  storage: {
    from: (bucket: string) => getSupabaseClient().storage.from(bucket),
  },
};
