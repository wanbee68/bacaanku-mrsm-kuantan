import { isSupabaseConfigured, requireSupabaseClient } from '../lib/supabase';
import type { ReadingBookRow, SemesterRow } from '../types/database';
import type { ServiceResult } from './authService';

export interface BookSummaryDto {
  book_id: string;
  capacity: number;
  total_records: number;
  draft_count: number;
  submitted_count: number;
  in_review_count: number;
  revision_requested_count: number;
  approved_count: number;
  rejected_count: number;
  remaining_capacity: number;
}

/**
 * Servis pengurusan buku rekod & semester Supabase (100 rekod per semester + arkib).
 */
export const bookService = {
  async getStudentBooks(
    studentProfileId: string
  ): Promise<ServiceResult<ReadingBookRow[]>> {
    if (!isSupabaseConfigured) {
      return {
        data: null,
        error: 'Sambungan Supabase belum dikonfigurasikan (.env).',
        notConfigured: true,
      };
    }

    const client = requireSupabaseClient();
    const { data, error } = await client
      .from('reading_books')
      .select('*')
      .eq('student_id', studentProfileId)
      .order('created_at', { ascending: false });

    if (error) return { data: null, error: error.message };
    return { data: (data ?? []) as ReadingBookRow[], error: null };
  },

  async getActiveSemesters(): Promise<ServiceResult<SemesterRow[]>> {
    if (!isSupabaseConfigured) {
      return {
        data: null,
        error: 'Sambungan Supabase belum dikonfigurasikan (.env).',
        notConfigured: true,
      };
    }

    const client = requireSupabaseClient();
    const { data, error } = await client
      .from('semesters')
      .select('*')
      .order('semester_number', { ascending: true });

    if (error) return { data: null, error: error.message };
    return { data: (data ?? []) as SemesterRow[], error: null };
  },

  async getBookSummary(bookId: string): Promise<ServiceResult<BookSummaryDto>> {
    if (!isSupabaseConfigured) {
      return {
        data: null,
        error: 'Sambungan Supabase belum dikonfigurasikan (.env).',
        notConfigured: true,
      };
    }

    const client = requireSupabaseClient();
    const { data, error } = await client.rpc('get_book_summary', {
      p_book_id: bookId,
    });

    if (error) return { data: null, error: error.message };
    return { data: data as BookSummaryDto, error: null };
  },
};
