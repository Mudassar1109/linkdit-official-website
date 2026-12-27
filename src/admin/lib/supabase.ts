import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL?.trim();
const publishableKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim();

export const isAdminAuthConfigured = Boolean(url && publishableKey);

/**
 * Isolated browser client for the admin console.
 * Uses the existing public Supabase key only; never place a service-role key in VITE_*.
 */
export const adminSupabase: SupabaseClient | null = isAdminAuthConfigured
  ? createClient(url as string, publishableKey as string, {
      auth: {
        flowType: 'pkce',
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
        storageKey: 'typodocs-admin-auth',
      },
    })
  : null;
