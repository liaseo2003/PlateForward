import { createClient } from '@supabase/supabase-js'
import type { Database } from './database.types.ts'
import { readSupabaseConfig } from './supabase-config.ts'

const { url, publishableKey } = readSupabaseConfig(import.meta.env)

/** The one shared connection to Supabase. Import this instead of making another. */
export const supabase = createClient<Database>(url, publishableKey)
