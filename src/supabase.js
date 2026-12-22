
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim()
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim()

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Supabase URL or Publishable key is missing.')
}

if (!/^[\x00-\x7F]+$/.test(supabaseUrl)) {
  throw new Error('Supabase URL contains an invalid character.')
}

if (!/^[\x00-\x7F]+$/.test(supabaseAnonKey)) {
  throw new Error('Supabase Publishable key contains an invalid character.')
}

if (!supabaseAnonKey.startsWith('sb_publishable_')) {
  throw new Error('Incorrect Supabase Publishable key format.')
}

export const supabase = createClient(
  supabaseUrl,
  supabaseAnonKey
)
