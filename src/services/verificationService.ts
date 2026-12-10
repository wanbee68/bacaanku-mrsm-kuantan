import { isSupabaseConfigured, requireSupabaseClient } from '../lib/supabase';
import { attachmentService, type SignedAttachmentRow } from './attachmentService';
import type {
  ProfileRow,
  ReadingAttachmentRow,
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

export interface TeacherStudentRecordDetail extends ReadingRecordRow {
  focuses: Array<{
    focus_number: number;
    focus_title: string;
    items: Array<{ item_number: number; content: string }>;
  }>;
  vocabularies: Array<{
    item_number: number;
    word_or_phrase: string;
    meaning: string;
  }>;
  attachments: SignedAttachmentRow[];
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
  ): Promise<ServiceResult<TeacherStudentRecordDetail[]>> {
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
      .select(
        `
        *,
        reading_focus (
          focus_number,
          focus_title,
          reading_focus_items ( item_number, content )
        ),
        vocabulary_items ( item_number, word_or_phrase, meaning ),
        reading_attachments ( * )
      `
      )
      .in('reading_book_id', bookIds)
      .is('deleted_at', null)
      .order('sequence_no', { ascending: true });

    if (error) return { data: null, error: error.message };

    const rawRows = (data ?? []) as Array<Record<string, unknown>>;
    const allPaths: string[] = [];
    for (const row of rawRows) {
      const atts = (row.reading_attachments ?? []) as ReadingAttachmentRow[];
      for (const att of atts) {
        if (!att.deleted_at && att.storage_path) {
          allPaths.push(att.storage_path);
        }
      }
    }
    const signedUrlMap = await attachmentService.createSignedPreviewUrlMap(allPaths);

    const mapped: TeacherStudentRecordDetail[] = rawRows.map((row) => {
      const rec = row as unknown as ReadingRecordRow;
      const focuses = (
        (row.reading_focus ?? []) as Array<{
          focus_number: number;
          focus_title: string;
          reading_focus_items?: Array<{ item_number: number; content: string }>;
        }>
      )
        .sort((a, b) => a.focus_number - b.focus_number)
        .map((f) => ({
          focus_number: f.focus_number,
          focus_title: f.focus_title ?? '',
          items: [...(f.reading_focus_items ?? [])]
            .filter((it) => it.content && it.content.trim() !== '')
            .sort((a, b) => a.item_number - b.item_number),
        }));

      const vocabularies = (
        (row.vocabulary_items ?? []) as Array<{
          item_number: number;
          word_or_phrase: string;
          meaning: string;
        }>
      )
        .filter((v) => v.word_or_phrase.trim() !== '' || v.meaning.trim() !== '')
        .sort((a, b) => a.item_number - b.item_number);

      const attachments: SignedAttachmentRow[] = (
        (row.reading_attachments ?? []) as ReadingAttachmentRow[]
      )
        .filter((a) => !a.deleted_at)
        .sort((a, b) => a.display_order - b.display_order)
        .map((a) => ({
          ...a,
          signed_url: signedUrlMap[a.storage_path] ?? '',
        }));

      return {
        ...rec,
        focuses,
        vocabularies,
        attachments,
      };
    });

    return { data: mapped, error: null };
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
