/**
 * Service-role Supabase client. Bypasses row-level security, so it is
 * server-only: never import this module from client components, and
 * only call it after the admin guard has passed.
 */
import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import { getServerEnv } from './env'

let cachedAdminClient: SupabaseClient | null = null

/**
 * Server-only Supabase client authenticated with the service role key.
 * Never import this module from Client Components.
 */
export function getSupabaseAdmin(): SupabaseClient {
  if (typeof window !== 'undefined') {
    throw new Error('supabaseAdmin cannot be used in the browser')
  }
  if (!cachedAdminClient) {
    const serverEnv = getServerEnv()
    cachedAdminClient = createClient(
      serverEnv.NEXT_PUBLIC_SUPABASE_URL,
      serverEnv.SUPABASE_SERVICE_ROLE_KEY,
      {
        auth: {
          autoRefreshToken: false,
          persistSession: false,
        },
      }
    )
  }
  return cachedAdminClient
}

export const supabaseAdmin: SupabaseClient = new Proxy({} as SupabaseClient, {
  get(_target, prop, receiver) {
    const client = getSupabaseAdmin()
    const value = Reflect.get(client, prop, receiver)
    return typeof value === 'function' ? value.bind(client) : value
  },
})
