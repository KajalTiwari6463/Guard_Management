// lib/supabaseClient.ts
import { createClient } from '@supabase/supabase-js';

// Read env vars with fallback to empty string
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://example.supabase.co';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'public-anon-key';

// Warn if something is missing – useful during local dev
if (!supabaseUrl || !supabaseAnonKey) {
  console.warn('Supabase URL or ANON key is missing. Please check your .env file.');
}

// Initialise the client
export const supabase = createClient(supabaseUrl, supabaseAnonKey);
export default supabase;