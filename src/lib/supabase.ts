import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

/**
 * Klien Supabase untuk sambungan backend sebenar (diaktifkan pada Fasa 2).
 * Mengikut Spesifikasi Induk Bahagian 8.4: hanya ANON key dibenarkan di frontend.
 * Kunci rahsia (service_role) tidak pernah dimasukkan dalam kod klien.
 */
export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl!, supabaseAnonKey!, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null;

export function requireSupabaseClient(): SupabaseClient {
  if (!supabase) {
    throw new Error(
      'Sambungan Supabase belum dikonfigurasikan. Tetapkan VITE_SUPABASE_URL dan VITE_SUPABASE_ANON_KEY dalam fail .env pada Fasa 2.'
    );
  }
  return supabase;
}
