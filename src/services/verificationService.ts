import { isSupabaseConfigured, requireSupabaseClient } from '../lib/supabase';
import type {
  ProfileRow,
  ReadingRecordRow,
  RecordReviewRow,
  RecordStatus,
  ReviewDecision,
} from '../types/database';
import type { ServiceResult } from './authService';

export interface AccessibleStudentSummary extends ProfileRow {
  class_name?: string;
}

export interface ReviewQueueItem extends ReadingRecordRow {
  student_name: string;
  student_username: string;
  class_name: string;
}

/**
 * Servis semakan & perakuan digital guru melalui RLS `teacher_access` & RPC `review_reading_record`.
 */
export const verificationService = {
  async fetchAccessibleStudents(
    search?: string
  ): Promise<ServiceResult<AccessibleStudentSummary[]>> {
    if (!isSupabaseConfigured) {
      return { data: null, error: null, notConfigured: true };
    }

    const client = requireSupabaseClient();
    let query = client
      .from('profiles')
      .select('*, classes(name)')
      .eq('role', 'student')
      .order('form_level', { ascending: true })
      .order('full_name', { ascending: true });

    if (search && search.trim()) {
      const q = search.trim();
      query = query.or(`full_name.ilike.%${q}%,username.ilike.%${q}%`);
    }

    const { data, error } = await query;
    if (error) return { data: null, error: error.message };

    const mapped = (data ?? []).map((row: Record<string, unknown>) => {
      const cls = row.classes as { name?: string } | null;
      return {
        ...(row as unknown as ProfileRow),
        class_name: cls?.name,
      };
    });

    return { data: mapped, error: null };
  },

  async fetchReviewQueue(
    statusFilter?: RecordStatus | 'all'
  ): Promise<ServiceResult<ReviewQueueItem[]>> {
    if (!isSupabaseConfigured) {
      return { data: null, error: null, notConfigured: true };
    }

    const client = requireSupabaseClient();
    let query = client
      .from('reading_records')
      .select('*, reading_books!inner(student_id, profiles!inner(full_name, username, classes(name)))')
      .is('deleted_at', null)
      .order('submitted_at', { ascending: false, nullsFirst: false })
      .limit(200);

    if (statusFilter && statusFilter !== 'all') {
      query = query.eq('status', statusFilter);
    }

    const { data, error } = await query;
    if (error) return { data: null, error: error.message };

    const mapped: ReviewQueueItem[] = (data ?? []).map((row: Record<string, unknown>) => {
      const book = row.reading_books as {
        profiles?: {
          full_name?: string;
          username?: string;
          classes?: { name?: string } | null;
        };
      } | null;
      return {
        ...(row as unknown as ReadingRecordRow),
        student_name: book?.profiles?.full_name ?? 'Pelajar',
        student_username: book?.profiles?.username ?? '',
        class_name: book?.profiles?.classes?.name ?? '—',
      };
    });

    return { data: mapped, error: null };
  },

  async fetchStudentRecords(
    studentId: string
  ): Promise<ServiceResult<ReadingRecordRow[]>> {
    if (!isSupabaseConfigured) {
      return { data: null, error: null, notConfigured: true };
    }

    const client = requireSupabaseClient();
    const { data: books, error: bookError } = await client
      .from('reading_books')
      .select('id')
      .eq('student_id', studentId);

    if (bookError) return { data: null, error: bookError.message };
    const bookIds = (books ?? []).map((b: { id: string }) => b.id);
    if (bookIds.length === 0) return { data: [], error: null };

    const { data, error } = await client
      .from('reading_records')
      .select('*')
      .in('reading_book_id', bookIds)
      .is('deleted_at', null)
      .order('sequence_no', { ascending: true });

    if (error) return { data: null, error: error.message };
    return { data: (data ?? []) as ReadingRecordRow[], error: null };
  },

  async reviewRecord(
    readingRecordId: string,
    decision: ReviewDecision,
    comment: string
  ): Promise<ServiceResult<RecordReviewRow>> {
    if (!isSupabaseConfigured) {
      return {
        data: null,
        error:
          'Perakuan digital guru memerlukan sambungan Supabase (.env) dan akaun guru aktif.',
        notConfigured: true,
      };
    }

    const client = requireSupabaseClient();
    const { data, error } = await client.rpc('review_reading_record', {
      p_record_id: readingRecordId,
      p_decision: decision,
      p_comment: comment.trim() || null,
    });

    if (error) return { data: null, error: error.message };
    return { data: data as RecordReviewRow, error: null };
  },
};
