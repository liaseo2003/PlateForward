type Env = Record<string, string | undefined>

/** Reads the public Supabase settings, and refuses keys that must stay secret. */
export function readSupabaseConfig(env: Env) {
  const url = env.VITE_SUPABASE_URL?.trim()
  const publishableKey = env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim()

  if (!url) throw new Error(missing('VITE_SUPABASE_URL'))
  if (!publishableKey) {
    throw new Error(missing('VITE_SUPABASE_PUBLISHABLE_KEY'))
  }

  // Checking for the public prefix also rejects sb_secret_ and service_role keys.
  if (!publishableKey.startsWith('sb_publishable_')) {
    throw new Error(
      'VITE_SUPABASE_PUBLISHABLE_KEY must start with sb_publishable_. Never use a secret or service_role key here, because anyone can read it on the website.',
    )
  }

  return { url, publishableKey }
}

function missing(name: string) {
  return `${name} is missing. Copy .env.example to .env and fill it in.`
}
