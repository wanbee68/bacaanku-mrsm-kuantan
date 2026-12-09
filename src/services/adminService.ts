import { isSupabaseConfigured, requireSupabaseClient } from '../lib/supabase';
import type {
  AcademicYearRow,
  AccountStatus,
  AuditLogRow,
  ProfileRow,
  RecordStatus,
  SemesterRow,
  SystemSettingsRow,
  TeacherAccessRow,
  TeacherAccessScope,
} from '../types/database';
import type { ServiceResult } from './authService';

export interface AdminOverviewStats {
  totalStudents: number;
  activeStudents: number;
  pendingAccounts: number;
  activeTeachers: number;
  totalClasses: number;
  recordsByStatus: Record<RecordStatus, number>;
}

/**
 * Servis pengurusan Super Admin:
 * - Statistik keseluruhan sistem (tiada angka palsu)
 * - Pengaktifan akaun pelajar & guru (`profiles`)
 * - Pengurusan tahun akademik 2027 & tarikh Semester 1/2 (Date Picker)
 * - Pemberian & penarikan balik Akses Lalai Guru (`teacher_access`)
 * - Semakan `system_settings` & `audit_logs`
 */
export const adminService = {
  async fetchOverviewStats(): Promise<ServiceResult<AdminOverviewStats>> {
    if (!isSupabaseConfigured) {
      return { data: null, error: null, notConfigured: true };
    }

    const client = requireSupabaseClient();
    const [profilesRes, classesRes, recordsRes] = await Promise.all([
      client.from('profiles').select('role, account_status'),
      client.from('classes').select('id', { count: 'exact', head: true }).eq('is_active', true),
      client.from('reading_records').select('status').is('deleted_at', null),
    ]);

    if (profilesRes.error) return { data: null, error: profilesRes.error.message };
    if (classesRes.error) return { data: null, error: classesRes.error.message };
    if (recordsRes.error) return { data: null, error: recordsRes.error.message };

    const profiles = (profilesRes.data ?? []) as Array<{
      role: ProfileRow['role'];
      account_status: AccountStatus;
    }>;

    const recordsByStatus: Record<RecordStatus, number> = {
      draft: 0,
      submitted: 0,
      in_review: 0,
      revision_requested: 0,
      approved: 0,
      rejected: 0,
    };

    for (const row of (recordsRes.data ?? []) as Array<{ status: RecordStatus }>) {
      if (row.status in recordsByStatus) {
        recordsByStatus[row.status] += 1;
      }
    }

    return {
      data: {
        totalStudents: profiles.filter((p) => p.role === 'student').length,
        activeStudents: profiles.filter(
          (p) => p.role === 'student' && p.account_status === 'active'
        ).length,
        pendingAccounts: profiles.filter((p) => p.account_status === 'pending').length,
        activeTeachers: profiles.filter(
          (p) => p.role === 'teacher' && p.account_status === 'active'
        ).length,
        totalClasses: classesRes.count ?? 0,
        recordsByStatus,
      },
      error: null,
    };
  },

  async fetchAllProfiles(): Promise<ServiceResult<ProfileRow[]>> {
    if (!isSupabaseConfigured) {
      return { data: null, error: null, notConfigured: true };
    }

    const client = requireSupabaseClient();
    const { data, error } = await client
      .from('profiles')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) return { data: null, error: error.message };
    return { data: (data ?? []) as ProfileRow[], error: null };
  },

  async fetchSemesters(): Promise<
    ServiceResult<{ years: AcademicYearRow[]; semesters: SemesterRow[] }>
  > {
    if (!isSupabaseConfigured) {
      return { data: null, error: null, notConfigured: true };
    }

    const client = requireSupabaseClient();
    const [yearsRes, semRes] = await Promise.all([
      client.from('academic_years').select('*').order('label', { ascending: false }),
      client.from('semesters').select('*').order('semester_number', { ascending: true }),
    ]);

    if (yearsRes.error) return { data: null, error: yearsRes.error.message };
    if (semRes.error) return { data: null, error: semRes.error.message };

    return {
      data: {
        years: (yearsRes.data ?? []) as AcademicYearRow[],
        semesters: (semRes.data ?? []) as SemesterRow[],
      },
      error: null,
    };
  },

  async updateSemesterDates(params: {
    semesterId: string;
    startDate: string;
    endDate: string;
    isActive: boolean;
  }): Promise<ServiceResult<SemesterRow>> {
    if (!isSupabaseConfigured) {
      return {
        data: null,
        error: 'Sambungan Supabase diperlukan untuk menyimpan tarikh semester.',
        notConfigured: true,
      };
    }

    const client = requireSupabaseClient();
    const { data, error } = await client
      .from('semesters')
      .update({
        start_date: params.startDate,
        end_date: params.endDate,
        is_active: params.isActive,
      })
      .eq('id', params.semesterId)
      .select('*')
      .single<SemesterRow>();

    if (error) return { data: null, error: error.message };
    return { data, error: null };
  },

  async fetchTeacherAccessList(): Promise<
    ServiceResult<{ teachers: ProfileRow[]; accesses: TeacherAccessRow[] }>
  > {
    if (!isSupabaseConfigured) {
      return { data: null, error: null, notConfigured: true };
    }

    const client = requireSupabaseClient();
    const [teachersRes, accessRes] = await Promise.all([
      client.from('profiles').select('*').eq('role', 'teacher').order('full_name'),
      client
        .from('teacher_access')
        .select('*')
        .eq('is_active', true)
        .order('created_at', { ascending: false }),
    ]);

    if (teachersRes.error) return { data: null, error: teachersRes.error.message };
    if (accessRes.error) return { data: null, error: accessRes.error.message };

    return {
      data: {
        teachers: (teachersRes.data ?? []) as ProfileRow[],
        accesses: (accessRes.data ?? []) as TeacherAccessRow[],
      },
      error: null,
    };
  },

  async grantTeacherAccess(params: {
    teacherId: string;
    scopeType: TeacherAccessScope;
    classId?: string | null;
    studentId?: string | null;
    grantedBy: string;
  }): Promise<ServiceResult<TeacherAccessRow>> {
    if (!isSupabaseConfigured) {
      return {
        data: null,
        error: 'Sambungan Supabase diperlukan untuk menyimpan rekod teacher_access.',
        notConfigured: true,
      };
    }

    const client = requireSupabaseClient();
    const { data, error } = await client
      .from('teacher_access')
      .insert({
        teacher_id: params.teacherId,
        scope_type: params.scopeType,
        class_id: params.scopeType === 'class' ? params.classId ?? null : null,
        student_id: params.scopeType === 'student' ? params.studentId ?? null : null,
        granted_by: params.grantedBy,
        is_active: true,
      })
      .select('*')
      .single<TeacherAccessRow>();

    if (error) return { data: null, error: error.message };
    return { data, error: null };
  },

  async revokeTeacherAccess(accessId: string): Promise<ServiceResult<boolean>> {
    if (!isSupabaseConfigured) {
      return { data: null, error: 'Sambungan Supabase diperlukan.', notConfigured: true };
    }

    const client = requireSupabaseClient();
    const { error } = await client
      .from('teacher_access')
      .update({ is_active: false, revoked_at: new Date().toISOString() })
      .eq('id', accessId);

    if (error) return { data: null, error: error.message };
    return { data: true, error: null };
  },

  async updateAccountStatus(
    profileId: string,
    status: AccountStatus
  ): Promise<ServiceResult<boolean>> {
    if (!isSupabaseConfigured) {
      return { data: null, error: 'Sambungan Supabase diperlukan.', notConfigured: true };
    }

    const client = requireSupabaseClient();
    const { error } = await client
      .from('profiles')
      .update({ account_status: status })
      .eq('id', profileId);

    if (error) return { data: null, error: error.message };
    return { data: true, error: null };
  },

  /**
   * 1-klik Super Admin: Lantik akaun sebagai Guru aktif + berikan Akses Lalai (all_students)
   * supaya guru boleh terus menyemak laporan bacaan individu murid.
   */
  async promoteToTeacherWithDefaultAccess(
    profileId: string,
    grantedByAdminId: string
  ): Promise<ServiceResult<boolean>> {
    if (!isSupabaseConfigured) {
      return { data: null, error: 'Sambungan Supabase diperlukan.', notConfigured: true };
    }

    const client = requireSupabaseClient();
    const { error: profErr } = await client
      .from('profiles')
      .update({ role: 'teacher', account_status: 'active' })
      .eq('id', profileId);

    if (profErr) return { data: null, error: profErr.message };

    const { error: accessErr } = await client.from('teacher_access').insert({
      teacher_id: profileId,
      scope_type: 'all_students',
      granted_by: grantedByAdminId,
      is_active: true,
    });

    if (accessErr) return { data: null, error: accessErr.message };
    return { data: true, error: null };
  },

  async fetchSettingsAndAuditLogs(): Promise<
    ServiceResult<{ settings: SystemSettingsRow[]; logs: AuditLogRow[] }>
  > {
    if (!isSupabaseConfigured) {
      return { data: null, error: null, notConfigured: true };
    }

    const client = requireSupabaseClient();
    const [settingsRes, logsRes] = await Promise.all([
      client.from('system_settings').select('*').order('key'),
      client
        .from('audit_logs')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(50),
    ]);

    if (settingsRes.error) return { data: null, error: settingsRes.error.message };
    if (logsRes.error) return { data: null, error: logsRes.error.message };

    return {
      data: {
        settings: (settingsRes.data ?? []) as SystemSettingsRow[],
        logs: (logsRes.data ?? []) as AuditLogRow[],
      },
      error: null,
    };
  },
};
