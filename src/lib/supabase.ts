import { createClient } from '@supabase/supabase-js';

// Get variables from Vite's import.meta.env, supporting both standard and NEXT_PUBLIC prefixes
const metaEnv = (import.meta as any).env || {};
const supabaseUrl = metaEnv.VITE_SUPABASE_URL || metaEnv.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = metaEnv.VITE_SUPABASE_ANON_KEY || metaEnv.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

// Validate if the Supabase credentials are valid (i.e. not placeholder, not empty)
export const isSupabaseConfigured = 
  supabaseUrl && 
  supabaseAnonKey && 
  !supabaseUrl.includes('your-project-id') && 
  !supabaseUrl.includes('your-supabase-project') &&
  supabaseAnonKey !== 'your-anon-public-api-key' &&
  supabaseAnonKey !== 'your-supabase-anon-key';

// Lazy-initialize client to prevent crashing if keys are missing
let supabaseInstance: any = null;

export function getSupabaseClient() {
  if (!isSupabaseConfigured) {
    return null;
  }
  
  if (!supabaseInstance) {
    try {
      supabaseInstance = createClient(supabaseUrl, supabaseAnonKey);
    } catch (error) {
      console.error('Failed to initialize Supabase client:', error);
      supabaseInstance = null;
    }
  }
  return supabaseInstance;
}

export { supabaseUrl, supabaseAnonKey };
