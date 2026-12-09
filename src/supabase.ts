import { createClient } from '@supabase/supabase-js'

const url = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim()
// Nový publishable kľúč má prednosť pred staršou konfiguráciou anon kľúča.
const key = (import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined)?.trim()
  || (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim()
export const supabase = url && key ? createClient(url, key) : null
