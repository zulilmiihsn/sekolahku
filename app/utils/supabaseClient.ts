import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing required public Supabase environment variables')
}

/** Browser-safe Supabase client using the public anon key. */
export const supabase = createClient(supabaseUrl, supabaseAnonKey)
