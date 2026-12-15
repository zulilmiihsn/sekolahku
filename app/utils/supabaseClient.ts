/**
 * Browser-safe Supabase client using the public anon key. Subject to
 * row-level security; privileged writes belong in API routes via
 * `supabaseAdmin`, not here.
 */
import { createClient } from '@supabase/supabase-js'
import type { Database } from '../../types/database'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing required public Supabase environment variables')
}

/** Browser-safe Supabase client using the public anon key. */
export const supabase = createClient<Database>(supabaseUrl, supabaseAnonKey)
