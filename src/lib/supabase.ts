import { createClient } from '@supabase/supabase-js';

// Robust parsing for environment variables to handle quotes, whitespace, or 'undefined' strings
const cleanEnvVar = (value: string | undefined) => {
  if (!value || value === 'undefined' || value === 'null') return '';
  return value.replace(/^["']|["']$/g, '').trim();
};

const supabaseUrl = cleanEnvVar(import.meta.env.VITE_SUPABASE_URL);
const supabaseAnonKey = cleanEnvVar(import.meta.env.VITE_SUPABASE_ANON_KEY);

export const isSupabaseConfigured = () => {
  return supabaseUrl !== '' && supabaseAnonKey !== '';
};

// Use dummy values to prevent createClient from throwing an error during module evaluation
export const supabase = createClient(
  supabaseUrl || 'https://placeholder.supabase.co',
  supabaseAnonKey || 'placeholder-key'
);



