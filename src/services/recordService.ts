import { isSupabaseConfigured, requireSupabaseClient } from '../lib/supabase';
import type {
  ReadingRecordRow,
  SessionReadingRecord,
} from '../types/database';
import type { ServiceResult } from './authService';

/**
 * Servis pengurusan rekod bacaan menggunakan PostgreSQL Supabase & RPC server-side.
 * Kawalan kapasiti 100 rekod & urutan `sequence_no` dikuatkuasakan di PostgreSQL.
 */
export const recordService = {
  async listBookRecords(bookId: string): Promise<ServiceResult<ReadingRecordRow[]>> {
    if (!isSupabaseConfigured) {
      return { data: null, error: null, notConfigured: true };
    }

    const client = requireSupabaseClient();
    const { data, error } = await client
      .from('reading_records')
      .select('*')
      .eq('reading_book_id', bookId)
      .is('deleted_at', null)
      .order('sequence_no', { ascending: true });

    if (error) return { data: null, error: error.message };
    return { data: (data ?? []) as ReadingRecordRow[], error: null };
  },

  async createRecord(params: {
    bookId: string;
    readingDate: string;
    themeId: string | null;
    materialTitle: string;
    sourceType: string;
    sourceOther: string | null;
  }): Promise<ServiceResult<ReadingRecordRow>> {
    if (!isSupabaseConfigured) {
      return {
        data: null,
        error: 'Sambungan Supabase belum dikonfigurasikan dalam .env.',
        notConfigured: true,
      };
    }

    const client = requireSupabaseClient();
    const { data, error } = await client.rpc('create_reading_record', {
      p_book_id: params.bookId,
      p_reading_date: params.readingDate || null,
      p_theme_id: params.themeId,
      p_material_title: params.materialTitle,
      p_source_type: params.sourceType,
      p_source_other: params.sourceOther,
    });

    if (error) {
      return { data: null, error: error.message };
    }
    return { data: data as ReadingRecordRow, error: null };
  },

  /**
   * Menyimpan rekod bacaan lengkap termasuk Fokus 1, Fokus 2 (5 isi setiap satu)
   * dan 5 Kosa Kata ke jadual normalisasi Supabase (`reading_records`, `reading_focus`,
   * `reading_focus_items`, `vocabulary_items`).
   */
  async saveDraft(
    recordId: string,
    record: SessionReadingRecord
  ): Promise<ServiceResult<{ recordId: string }>> {
    if (!isSupabaseConfigured) {
      return {
        data: null,
        error:
          'Sambungan Supabase belum dikonfigurasikan (.env). Penyimpanan kekal ke PostgreSQL akan aktif sebaik sahaja VITE_SUPABASE_URL & VITE_SUPABASE_ANON_KEY ditetapkan.',
        notConfigured: true,
      };
    }

    const client = requireSupabaseClient();

    // 1. Kemas kini baris utama reading_records
    const { error: recErr } = await client
      .from('reading_records')
      .update({
        reading_date: record.readingDate || null,
        theme_name_snapshot: record.themeNameSnapshot || null,
        material_title: record.materialTitle,
        source_type: record.sourceType,
        source_other: record.sourceType === 'other' ? record.sourceOther : null,
      })
      .eq('id', recordId);

    if (recErr) {
      return { data: null, error: recErr.message };
    }

    // 2. Upsert Fokus 1 & Fokus 2 beserta 5 isi setiap fokus
    for (const focus of record.focuses) {
      const { data: savedFocus, error: focusErr } = await client
        .from('reading_focus')
        .upsert(
          {
            reading_record_id: recordId,
            focus_number: focus.focusNumber,
            focus_title: focus.focusTitle,
          },
          { onConflict: 'reading_record_id,focus_number' }
        )
        .select('id')
        .single<{ id: string }>();

      if (focusErr || !savedFocus) {
        return {
          data: null,
          error: focusErr?.message ?? 'Gagal menyimpan tajuk fokus.',
        };
      }

      const itemPayload = focus.items.map((content, idx) => ({
        focus_id: savedFocus.id,
        item_number: idx + 1,
        content,
      }));

      const { error: itemsErr } = await client
        .from('reading_focus_items')
        .upsert(itemPayload, { onConflict: 'focus_id,item_number' });

      if (itemsErr) {
        return { data: null, error: itemsErr.message };
      }
    }

    // 3. Upsert 5 kosa kata sukar & maksud
    const vocabPayload = record.vocabularies.map((v) => ({
      reading_record_id: recordId,
      item_number: v.itemNumber,
      word_or_phrase: v.wordOrPhrase,
      meaning: v.meaning,
    }));

    const { error: vocabErr } = await client
      .from('vocabulary_items')
      .upsert(vocabPayload, { onConflict: 'reading_record_id,item_number' });

    if (vocabErr) {
      return { data: null, error: vocabErr.message };
    }

    return { data: { recordId }, error: null };
  },

  async submitForReview(
    recordId: string
  ): Promise<ServiceResult<ReadingRecordRow>> {
    if (!isSupabaseConfigured) {
      return {
        data: null,
        error:
          'Penghantaran rekod kepada guru memerlukan sambungan Supabase (.env).',
        notConfigured: true,
      };
    }

    const client = requireSupabaseClient();
    const { data, error } = await client.rpc('submit_reading_record', {
      p_record_id: recordId,
    });

    if (error) {
      return { data: null, error: error.message };
    }
    return { data: data as ReadingRecordRow, error: null };
  },
};
