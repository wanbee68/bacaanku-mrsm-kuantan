import { isSupabaseConfigured, requireSupabaseClient } from '../lib/supabase';
import { validateAttachmentFile } from '../constants/readingSources';
import type { AttachmentType, ReadingAttachmentRow } from '../types/database';
import type { ServiceResult } from './authService';

const BUCKET_NAME = 'reading-evidence';

function sanitizeFilename(name: string): string {
  return name.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 80);
}

/**
 * Servis muat naik bukti bacaan ke bucket private Supabase Storage (`reading-evidence`).
 * Path: {student_id}/{academic_year_id}/{semester_id}/{reading_record_id}/{uuid}-{safe_filename}
 * Capaian baca hanya melalui signed URL berjangka pendek.
 */
export const attachmentService = {
  async uploadEvidence(params: {
    studentId: string;
    academicYearId: string;
    semesterId: string;
    readingRecordId: string;
    file: File;
    attachmentType: AttachmentType;
    displayOrder: number;
  }): Promise<ServiceResult<ReadingAttachmentRow>> {
    const fileError = validateAttachmentFile(params.file);
    if (fileError) {
      return { data: null, error: fileError };
    }

    if (!isSupabaseConfigured) {
      return {
        data: null,
        error:
          'Muat naik kekal ke Supabase Storage peribadi memerlukan konfigurasi .env.',
        notConfigured: true,
      };
    }

    const client = requireSupabaseClient();
    const randomPrefix = crypto.randomUUID();
    const storagePath = `${params.studentId}/${params.academicYearId}/${params.semesterId}/${params.readingRecordId}/${randomPrefix}-${sanitizeFilename(params.file.name)}`;

    const { error: uploadError } = await client.storage
      .from(BUCKET_NAME)
      .upload(storagePath, params.file, {
        contentType: params.file.type,
        upsert: false,
      });

    if (uploadError) {
      return { data: null, error: uploadError.message };
    }

    const { data, error: dbError } = await client
      .from('reading_attachments')
      .insert({
        reading_record_id: params.readingRecordId,
        storage_bucket: BUCKET_NAME,
        storage_path: storagePath,
        original_filename: params.file.name,
        mime_type: params.file.type,
        file_size_bytes: params.file.size,
        attachment_type: params.attachmentType,
        display_order: params.displayOrder,
        uploaded_by: params.studentId,
      })
      .select('*')
      .single<ReadingAttachmentRow>();

    if (dbError) {
      await client.storage.from(BUCKET_NAME).remove([storagePath]);
      return { data: null, error: dbError.message };
    }

    return { data, error: null };
  },

  async createSignedPreviewUrl(
    storagePath: string,
    expiresInSeconds = 300
  ): Promise<ServiceResult<string>> {
    if (!isSupabaseConfigured) {
      return { data: null, error: 'Supabase belum dikonfigurasikan.', notConfigured: true };
    }

    const client = requireSupabaseClient();
    const { data, error } = await client.storage
      .from(BUCKET_NAME)
      .createSignedUrl(storagePath, expiresInSeconds);

    if (error || !data?.signedUrl) {
      return { data: null, error: error?.message ?? 'Gagal menjana pautan sementara.' };
    }
    return { data: data.signedUrl, error: null };
  },
};
