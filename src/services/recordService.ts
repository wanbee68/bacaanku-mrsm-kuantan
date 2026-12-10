import { getThemeNameBySequence } from '../constants/dskpThemes';
import { MAX_RECORDS_PER_SEMESTER } from '../constants/readingSources';
import { isSupabaseConfigured, requireSupabaseClient } from '../lib/supabase';
import { attachmentService } from './attachmentService';
import type {
  ReadingAttachmentRow,
  ReadingRecordRow,
  RecordReviewRow,
  SemesterNumber,
  SessionAttachmentItem,
  SessionFocusInput,
  SessionReadingRecord,
  SessionVocabularyInput,
  ThemeRow,
} from '../types/database';
import type { ServiceResult } from './authService';

export interface LoadedSemesterBookPayload {
  bookId: string | null;
  academicYearId: string | null;
  academicYearLabel: string;
  semesterId: string | null;
  themeIdBySequence: Record<number, string>;
  records: SessionReadingRecord[];
}

/**
 * Servis pengurusan rekod bacaan menggunakan PostgreSQL Supabase & RPC server-side.
 * Kawalan kapasiti 500 rekod & urutan `sequence_no` dikuatkuasakan di PostgreSQL.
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

  /**
   * Memuatkan buku rekod rasmi pelajar bagi Semester 1 / Semester 2 berserta semua rekod,
   * Fokus 1 & 2 (5 isi setiap satu), 5 kosa kata, lampiran dan sejarah semakan guru.
   */
  async loadSemesterBookData(
    studentId: string,
    semesterNumber: SemesterNumber
  ): Promise<ServiceResult<LoadedSemesterBookPayload>> {
    if (!isSupabaseConfigured) {
      return { data: null, error: null, notConfigured: true };
    }

    const client = requireSupabaseClient();

    // 1. Muatkan tema rasmi & tahun akademik aktif
    const [themesRes, yearsRes] = await Promise.all([
      client.from('themes').select('*').eq('is_active', true).order('sequence_no'),
      client
        .from('academic_years')
        .select('*')
        .eq('is_active', true)
        .order('created_at', { ascending: false })
        .limit(1),
    ]);

    if (themesRes.error) return { data: null, error: themesRes.error.message };
    if (yearsRes.error) return { data: null, error: yearsRes.error.message };

    const themes = (themesRes.data ?? []) as ThemeRow[];
    const themeIdBySequence: Record<number, string> = {};
    const themeSeqById: Record<string, number> = {};
    for (const t of themes) {
      themeIdBySequence[t.sequence_no] = t.id;
      themeSeqById[t.id] = t.sequence_no;
    }

    const activeYear = yearsRes.data?.[0] as { id: string; label: string } | undefined;
    if (!activeYear) {
      return {
        data: {
          bookId: null,
          academicYearId: null,
          academicYearLabel: '2027',
          semesterId: null,
          themeIdBySequence,
          records: [],
        },
        error: null,
      };
    }

    // 2. Cari semester sasaran bagi tahun aktif
    const { data: semRow, error: semErr } = await client
      .from('semesters')
      .select('id, semester_number')
      .eq('academic_year_id', activeYear.id)
      .eq('semester_number', semesterNumber)
      .maybeSingle<{ id: string; semester_number: number }>();

    if (semErr || !semRow) {
      return {
        data: {
          bookId: null,
          academicYearId: activeYear.id,
          academicYearLabel: activeYear.label,
          semesterId: null,
          themeIdBySequence,
          records: [],
        },
        error: semErr?.message ?? null,
      };
    }

    // 3. Dapatkan atau wujudkan buku rekod pelajar bagi semester tersebut
    let { data: bookRow } = await client
      .from('reading_books')
      .select('id')
      .eq('student_id', studentId)
      .eq('academic_year_id', activeYear.id)
      .eq('semester_id', semRow.id)
      .maybeSingle<{ id: string }>();

    if (!bookRow) {
      const { data: createdBook } = await client
        .from('reading_books')
        .insert({
          student_id: studentId,
          academic_year_id: activeYear.id,
          semester_id: semRow.id,
          capacity: MAX_RECORDS_PER_SEMESTER,
          status: 'active',
        })
        .select('id')
        .maybeSingle<{ id: string }>();
      bookRow = createdBook ?? null;
    }

    if (!bookRow) {
      return {
        data: {
          bookId: null,
          academicYearId: activeYear.id,
          academicYearLabel: activeYear.label,
          semesterId: semRow.id,
          themeIdBySequence,
          records: [],
        },
        error: null,
      };
    }

    // 4. Muatkan semua rekod bacaan beserta fokus, isi, kosa kata & ulasan guru
    const { data: rawRecords, error: recErr } = await client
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
        reading_attachments ( * ),
        record_reviews ( * )
      `
      )
      .eq('reading_book_id', bookRow.id)
      .is('deleted_at', null)
      .order('sequence_no', { ascending: true });

    if (recErr) return { data: null, error: recErr.message };

    // Kumpulkan semua laluan storan lampiran untuk jana signed URL secara berkelompok
    const allAttachmentPaths: string[] = [];
    for (const row of (rawRecords ?? []) as Array<Record<string, unknown>>) {
      const attRows = (row.reading_attachments ?? []) as ReadingAttachmentRow[];
      for (const att of attRows) {
        if (!att.deleted_at && att.storage_path) {
          allAttachmentPaths.push(att.storage_path);
        }
      }
    }
    const signedUrlMap = await attachmentService.createSignedPreviewUrlMap(allAttachmentPaths);

    const mapped: SessionReadingRecord[] = (rawRecords ?? []).map(
      (row: Record<string, unknown>) => {
        const rec = row as unknown as ReadingRecordRow;
        const focusRows = (row.reading_focus ?? []) as Array<{
          focus_number: number;
          focus_title: string;
          reading_focus_items?: Array<{ item_number: number; content: string }>;
        }>;
        const vocabRows = (row.vocabulary_items ?? []) as Array<{
          item_number: number;
          word_or_phrase: string;
          meaning: string;
        }>;
        const attachmentRows = ((row.reading_attachments ?? []) as ReadingAttachmentRow[])
          .filter((a) => !a.deleted_at)
          .sort((a, b) => a.display_order - b.display_order);
        const reviewRows = ((row.record_reviews ?? []) as RecordReviewRow[]).sort((a, b) =>
          b.created_at.localeCompare(a.created_at)
        );

        const buildFocus = (num: 1 | 2): SessionFocusInput => {
          const found = focusRows.find((f) => f.focus_number === num);
          const items: [string, string, string, string, string] = ['', '', '', '', ''];
          for (const it of found?.reading_focus_items ?? []) {
            if (it.item_number >= 1 && it.item_number <= 5) {
              items[it.item_number - 1] = it.content ?? '';
            }
          }
          return {
            focusNumber: num,
            focusTitle: found?.focus_title ?? '',
            items,
          };
        };

        const buildVocab = (): SessionReadingRecord['vocabularies'] => {
          const arr: SessionVocabularyInput[] = [1, 2, 3, 4, 5].map((n) => {
            const found = vocabRows.find((v) => v.item_number === n);
            return {
              itemNumber: n as 1 | 2 | 3 | 4 | 5,
              wordOrPhrase: found?.word_or_phrase ?? '',
              meaning: found?.meaning ?? '',
            };
          });
          return arr as SessionReadingRecord['vocabularies'];
        };

        const mappedAttachments: SessionAttachmentItem[] = attachmentRows.map((att) => ({
          id: att.id,
          sequenceNo: rec.sequence_no,
          storagePath: att.storage_path,
          originalFilename: att.original_filename,
          mimeType: att.mime_type,
          fileSizeBytes: att.file_size_bytes,
          attachmentType: att.attachment_type,
          previewUrl: signedUrlMap[att.storage_path] ?? '',
          displayOrder: att.display_order,
        }));

        const seqTheme = rec.theme_id ? (themeSeqById[rec.theme_id] ?? '') : '';

        return {
          id: rec.id,
          sequenceNo: rec.sequence_no,
          readingDate: rec.reading_date ?? '',
          themeSequenceNo: seqTheme,
          themeNameSnapshot:
            rec.theme_name_snapshot ??
            (seqTheme !== '' ? getThemeNameBySequence(seqTheme) : ''),
          materialTitle: rec.material_title ?? '',
          sourceType: rec.source_type ?? '',
          sourceOther: rec.source_other ?? '',
          synopsis: rec.synopsis ?? '',
          status: rec.status,
          submittedAt: rec.submitted_at,
          focuses: [buildFocus(1), buildFocus(2)],
          vocabularies: buildVocab(),
          attachments: mappedAttachments,
          reviews: reviewRows,
        };
      }
    );

    return {
      data: {
        bookId: bookRow.id,
        academicYearId: activeYear.id,
        academicYearLabel: activeYear.label,
        semesterId: semRow.id,
        themeIdBySequence,
        records: mapped,
      },
      error: null,
    };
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
   * Mencipta (jika belum wujud) dan menyimpan rekod bacaan lengkap termasuk
   * Nama Sumber / URL (`source_other`), Fokus 1 & 2 (5 isi setiap satu) dan 5 Kosa Kata.
   */
  async saveOrCreateDraft(params: {
    bookId: string | null;
    record: SessionReadingRecord;
    themeIdBySequence: Record<number, string>;
  }): Promise<ServiceResult<{ recordId: string; sequenceNo: number }>> {
    if (!isSupabaseConfigured) {
      return {
        data: null,
        error:
          'Sambungan Supabase belum dikonfigurasikan (.env). Penyimpanan kekal ke PostgreSQL memerlukan sambungan Supabase.',
        notConfigured: true,
      };
    }

    const { bookId, record, themeIdBySequence } = params;
    const themeId =
      record.themeSequenceNo !== ''
        ? themeIdBySequence[record.themeSequenceNo] ?? null
        : null;
    const themeSnapshot =
      record.themeSequenceNo !== ''
        ? getThemeNameBySequence(record.themeSequenceNo)
        : null;
    const cleanSourceDetail = record.sourceOther.trim() || null;

    let targetRecordId = record.id;
    let allocatedSeq = record.sequenceNo;

    if (!targetRecordId) {
      if (!bookId) {
        return {
          data: null,
          error:
            'Buku rekod semester anda belum dimuatkan. Sila log masuk sebagai pelajar aktif dan muat semula halaman.',
        };
      }
      const created = await this.createRecord({
        bookId,
        readingDate: record.readingDate,
        themeId,
        materialTitle: record.materialTitle,
        sourceType: record.sourceType,
        sourceOther: cleanSourceDetail,
      });
      if (created.error || !created.data) {
        return {
          data: null,
          error: created.error ?? 'Gagal mencipta rekod bacaan baharu.',
        };
      }
      targetRecordId = created.data.id;
      allocatedSeq = created.data.sequence_no;
    }

    const client = requireSupabaseClient();

    // 1. Kemas kini baris utama reading_records (termasuk Nama Sumber / URL & Sinopsis)
    const { error: recErr } = await client
      .from('reading_records')
      .update({
        reading_date: record.readingDate || null,
        theme_id: themeId,
        theme_name_snapshot: themeSnapshot,
        material_title: record.materialTitle,
        source_type: record.sourceType,
        source_other: cleanSourceDetail,
        synopsis: record.synopsis,
      })
      .eq('id', targetRecordId);

    if (recErr) {
      if (/synopsis/i.test(recErr.message) || recErr.code === 'PGRST204' || recErr.code === '42703') {
        return {
          data: null,
          error:
            'Lajur "synopsis" belum ditambah dalam jadual reading_records di Supabase. Sila jalankan migrasi SQL 0006_add_reading_synopsis.sql dalam Supabase SQL Editor sekali sahaja.',
        };
      }
      return { data: null, error: recErr.message };
    }

    // 2. Upsert Fokus 1 & Fokus 2 beserta 5 isi setiap fokus
    for (const focus of record.focuses) {
      const { data: savedFocus, error: focusErr } = await client
        .from('reading_focus')
        .upsert(
          {
            reading_record_id: targetRecordId,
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
      reading_record_id: targetRecordId,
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

    return { data: { recordId: targetRecordId, sequenceNo: allocatedSeq }, error: null };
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
