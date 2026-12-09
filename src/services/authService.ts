import { isSupabaseConfigured, requireSupabaseClient } from '../lib/supabase';
import type { ClassRow, ProfileRow } from '../types/database';

export const BACAANKU_LOGIN_DOMAIN = 'bacaanku.mrsmkuantan.edu.my';
export const STUDENT_SYNTHETIC_DOMAIN = BACAANKU_LOGIN_DOMAIN;

export interface StudentRegistrationPayload {
  fullName: string;
  username: string;
  formLevel: number;
  classId: string;
  password: string;
}

export interface LoginPayload {
  identifier: string; // Username pelajar atau e-mel rasmi guru/admin
  password: string;
}

export interface ServiceResult<T> {
  data: T | null;
  error: string | null;
  notConfigured?: boolean;
}

export function normalizeUsername(raw: string): string {
  return raw.trim().toLowerCase().replace(/\s+/g, '');
}

export function isValidUsername(username: string): boolean {
  return /^[a-z0-9._-]{3,32}$/.test(username);
}

export function resolveLoginEmail(identifier: string): string {
  const cleaned = identifier.trim().toLowerCase();
  if (cleaned.includes('@')) return cleaned;
  return `${normalizeUsername(cleaned)}@${BACAANKU_LOGIN_DOMAIN}`;
}

/**
 * Servis autentikasi sebenar BACAANKU melalui Supabase Auth.
 * Menepati docs/BACAANKU_MASTER_SPECIFICATION.md Seksyen 6 & 14:
 * - Tiada simulasi login tempatan.
 * - Kata laluan diproses oleh Supabase Auth, tidak pernah disimpan mentah dalam `profiles`.
 * - Status akaun `pending` dan `suspended` dikuatkuasakan.
 */
export const authService = {
  isReady(): boolean {
    return isSupabaseConfigured;
  },

  async fetchActiveClasses(): Promise<ServiceResult<ClassRow[]>> {
    if (!isSupabaseConfigured) {
      return {
        data: null,
        error: null,
        notConfigured: true,
      };
    }

    const client = requireSupabaseClient();
    const { data, error } = await client
      .from('classes')
      .select('*')
      .eq('is_active', true)
      .order('form_level', { ascending: true })
      .order('name', { ascending: true });

    if (error) {
      return { data: null, error: 'Gagal memuatkan senarai kelas rasmi daripada pangkalan data.' };
    }
    return { data: (data ?? []) as ClassRow[], error: null };
  },

  async signIn(payload: LoginPayload): Promise<ServiceResult<ProfileRow>> {
    if (!isSupabaseConfigured) {
      return {
        data: null,
        error:
          'Sambungan Supabase belum ditetapkan dalam .env (VITE_SUPABASE_URL & VITE_SUPABASE_ANON_KEY). Sistem tidak menggunakan simulasi login.',
        notConfigured: true,
      };
    }

    const client = requireSupabaseClient();
    const email = resolveLoginEmail(payload.identifier);

    const { data: authData, error: authError } = await client.auth.signInWithPassword({
      email,
      password: payload.password,
    });

    if (authError || !authData.user) {
      return {
        data: null,
        error: 'Username/e-mel atau kata laluan tidak sah. Sila cuba semula.',
      };
    }

    const { data: profile, error: profileError } = await client
      .from('profiles')
      .select('*')
      .eq('id', authData.user.id)
      .maybeSingle<ProfileRow>();

    if (profileError || !profile) {
      await client.auth.signOut();
      return {
        data: null,
        error: 'Profil pengguna tidak dijumpai. Sila hubungi Super Admin Unit Bahasa Melayu.',
      };
    }

    if (profile.account_status === 'suspended') {
      await client.auth.signOut();
      return {
        data: null,
        error: 'Akaun anda telah digantung. Sila hubungi Super Admin MRSM Kuantan.',
      };
    }

    if (profile.account_status === 'pending') {
      await client.auth.signOut();
      return {
        data: null,
        error:
          'Akaun anda telah didaftarkan dan sedang menunggu pengaktifan oleh Super Admin atau guru yang diberi kuasa.',
      };
    }

    return { data: profile, error: null };
  },

  async registerStudent(
    payload: StudentRegistrationPayload
  ): Promise<ServiceResult<{ userId: string; username: string }>> {
    const cleanUsername = normalizeUsername(payload.username);
    if (!isValidUsername(cleanUsername)) {
      return {
        data: null,
        error:
          'Username mestilah 3–32 aksara menggunakan huruf kecil, nombor, titik, sengkang atau garis bawah sahaja.',
      };
    }

    if (!isSupabaseConfigured) {
      return {
        data: null,
        error:
          'Sambungan Supabase belum ditetapkan (.env). Pendaftaran sebenar akan mencipta akaun dalam Supabase Auth + profiles sebaik sahaja projek Supabase disambungkan.',
        notConfigured: true,
      };
    }

    const client = requireSupabaseClient();
    const studentEmail = resolveLoginEmail(cleanUsername);

    const { data, error } = await client.auth.signUp({
      email: studentEmail,
      password: payload.password,
      options: {
        data: {
          full_name: payload.fullName.trim(),
          username: cleanUsername,
          class_id: payload.classId,
          form_level: payload.formLevel,
        },
      },
    });

    if (error || !data.user) {
      if (error?.message.toLowerCase().includes('already')) {
        return {
          data: null,
          error: 'Username tersebut telah didaftarkan. Sila pilih username unik yang lain.',
        };
      }
      if (error?.message.toLowerCase().includes('rate limit')) {
        return {
          data: null,
          error: 'Had pendaftaran sementara dicapai. Sila cuba semula sebentar lagi.',
        };
      }
      return {
        data: null,
        error: error?.message ?? 'Pendaftaran pelajar gagal diproses. Sila cuba semula.',
      };
    }

    // Pastikan sesi sementara selepas signUp ditutup sehingga Super Admin mengaktifkan akaun
    if (data.session) {
      await client.auth.signOut();
    }

    return {
      data: { userId: data.user.id, username: cleanUsername },
      error: null,
    };
  },

  async requestPasswordReset(identifier: string): Promise<ServiceResult<{ sent: boolean }>> {
    if (!isSupabaseConfigured) {
      return {
        data: null,
        error:
          'Pemulihan kata laluan memerlukan sambungan Supabase Auth (.env).',
        notConfigured: true,
      };
    }

    const client = requireSupabaseClient();
    const email = resolveLoginEmail(identifier);
    await client.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/log-masuk`,
    });

    // Seksyen 6.3: Jangan dedahkan sama ada akaun wujud dalam mesej ralat
    return { data: { sent: true }, error: null };
  },
};
