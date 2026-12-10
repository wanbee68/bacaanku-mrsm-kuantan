import { isSupabaseConfigured, requireSupabaseClient } from '../lib/supabase';
import {
  resolveNormalizedAttachmentMime,
  validateAttachmentFile,
} from '../constants/readingSources';
import type { AttachmentType, ReadingAttachmentRow } from '../types/database';
import type { ServiceResult } from './authService';

const BUCKET_NAME = 'reading-evidence';
const DEFAULT_SIGNED_URL_TTL = 1800; // 30 minit

function sanitizeFilename(name: string): string {
  return name.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 80);
}

export interface SignedAttachmentRow extends ReadingAttachmentRow {
  signed_url: string;
}

/**
 * Servis muat naik & pengurusan bukti bacaan pada bucket private Supabase Storage (`reading-evidence`).
 * Path: {student_id}/{academic_year_id}/{semester_id}/{reading_record_id}/{uuid}-{safe_filename}
 * Capaian baca hanya melalui signed URL berjangka pendek (dilindungi RLS).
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
  }): Promise<ServiceResult<SignedAttachmentRow>> {
    const fileError = validateAttachmentFile(params.file);
    if (fileError) {
      return { data: null, error: fileError };
    }

    const normalizedMime = resolveNormalizedAttachmentMime(params.file);
    if (!normalizedMime) {
      return {
        data: null,
        error: `Jenis fail "${params.file.name}" tidak dibenarkan.`,
      };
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
        contentType: normalizedMime,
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
        mime_type: normalizedMime,
        file_size_bytes: params.file.size,
        attachment_type: params.attachmentType,
        display_order: params.displayOrder,
        uploaded_by: params.studentId,
      })
      .select('*')
      .single<ReadingAttachmentRow>();

    if (dbError || !data) {
      await client.storage.from(BUCKET_NAME).remove([storagePath]);
      return {
        data: null,
        error: dbError?.message ?? 'Gagal menyimpan maklumat lampiran ke pangkalan data.',
      };
    }

    const signedRes = await this.createSignedPreviewUrl(
      data.storage_path,
      DEFAULT_SIGNED_URL_TTL
    );

    return {
      data: {
        ...data,
        signed_url: signedRes.data ?? '',
      },
      error: null,
    };
  },

  async createSignedPreviewUrl(
    storagePath: string,
    expiresInSeconds = DEFAULT_SIGNED_URL_TTL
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

  async createSignedPreviewUrlMap(
    storagePaths: string[],
    expiresInSeconds = DEFAULT_SIGNED_URL_TTL
  ): Promise<Record<string, string>> {
    const cleanPaths = Array.from(new Set(storagePaths.filter(Boolean)));
    if (!isSupabaseConfigured || cleanPaths.length === 0) return {};

    const client = requireSupabaseClient();
    const { data, error } = await client.storage
      .from(BUCKET_NAME)
      .createSignedUrls(cleanPaths, expiresInSeconds);

    if (error || !data) return {};

    const map: Record<string, string> = {};
    for (const item of data) {
      if (item.path && item.signedUrl) {
        map[item.path] = item.signedUrl;
      }
    }
    return map;
  },

  async updateAttachmentType(
    attachmentId: string,
    attachmentType: AttachmentType
  ): Promise<ServiceResult<null>> {
    if (!isSupabaseConfigured) {
      return { data: null, error: 'Supabase belum dikonfigurasikan.', notConfigured: true };
    }

    const client = requireSupabaseClient();
    const { error } = await client
      .from('reading_attachments')
      .update({ attachment_type: attachmentType })
      .eq('id', attachmentId);

    if (error) return { data: null, error: error.message };
    return { data: null, error: null };
  },

  async updateDisplayOrders(
    orderedIds: string[]
  ): Promise<ServiceResult<null>> {
    if (!isSupabaseConfigured) {
      return { data: null, error: 'Supabase belum dikonfigurasikan.', notConfigured: true };
    }

    const client = requireSupabaseClient();
    for (let i = 0; i < orderedIds.length; i += 1) {
      const { error } = await client
        .from('reading_attachments')
        .update({ display_order: i + 1 })
        .eq('id', orderedIds[i]);
      if (error) return { data: null, error: error.message };
    }
    return { data: null, error: null };
  },

  async deleteAttachment(
    attachmentId: string,
    storagePath?: string
  ): Promise<ServiceResult<null>> {
    if (!isSupabaseConfigured) {
      return { data: null, error: 'Supabase belum dikonfigurasikan.', notConfigured: true };
    }

    const client = requireSupabaseClient();
    const { error: dbError } = await client
      .from('reading_attachments')
      .delete()
      .eq('id', attachmentId);

    if (dbError) {
      return { data: null, error: dbError.message };
    }

    if (storagePath) {
      await client.storage.from(BUCKET_NAME).remove([storagePath]);
    }
    return { data: null, error: null };
  },
};
