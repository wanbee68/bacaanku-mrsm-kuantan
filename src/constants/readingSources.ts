import type {
  AttachmentType,
  ReadingSourceType,
  RecordStatus,
} from '../types/database';

export const MAX_RECORDS_PER_SEMESTER = 500;
export const ROWS_PER_TOC_SHEET = 20;

export const READING_SOURCE_OPTIONS: ReadonlyArray<{
  value: ReadingSourceType;
  label: string;
}> = [
  { value: 'akhbar_digital', label: 'Akhbar digital' },
  { value: 'akhbar_bercetak', label: 'Akhbar bercetak' },
  { value: 'makalah', label: 'Makalah' },
  { value: 'risalah', label: 'Risalah' },
  { value: 'majalah', label: 'Majalah' },
  { value: 'buku', label: 'Buku' },
  { value: 'other', label: 'Lain-lain (nyatakan)' },
];

export const ATTACHMENT_TYPE_OPTIONS: ReadonlyArray<{
  value: AttachmentType;
  label: string;
}> = [
  { value: 'book_cover', label: 'Kulit buku' },
  { value: 'book_page', label: 'Halaman buku' },
  { value: 'newspaper', label: 'Keratan / paparan akhbar' },
  { value: 'magazine', label: 'Majalah' },
  { value: 'article', label: 'Makalah / artikel digital' },
  { value: 'pamphlet', label: 'Risalah' },
  { value: 'other', label: 'Bahan berkaitan lain' },
];

/** Status rasmi menepati docs/BACAANKU_DATABASE_SCHEMA.md Seksyen 3.8 */
export const RECORD_STATUS_META: Record<
  RecordStatus,
  { label: string; description: string; badgeClass: string; isStudentEditable: boolean }
> = {
  draft: {
    label: 'Draf',
    description: 'Belum dihantar. Pelajar masih boleh menyunting rekod dan lampiran.',
    badgeClass: 'bg-slate-100 text-[#172B3A] border-[#D8E1E8]',
    isStudentEditable: true,
  },
  submitted: {
    label: 'Menunggu Semakan',
    description: 'Rekod telah dihantar kepada guru dan dikunci daripada suntingan biasa.',
    badgeClass: 'bg-[#FDF8EC] text-[#B7791F] border-[#F2DC9B]',
    isStudentEditable: false,
  },
  in_review: {
    label: 'Dalam Semakan',
    description: 'Rekod sedang dibuka dan disemak oleh guru.',
    badgeClass: 'bg-[#E6F8F5] text-[#064B3B] border-[#A5DFC9]',
    isStudentEditable: false,
  },
  revision_requested: {
    label: 'Perlu Pembetulan',
    description: 'Guru memulangkan rekod untuk diperbaiki berdasarkan ulasan.',
    badgeClass: 'bg-orange-50 text-orange-800 border-orange-300',
    isStudentEditable: true,
  },
  approved: {
    label: 'Disahkan Guru',
    description: 'Guru telah membuat perakuan digital bagi rekod ini (baca sahaja).',
    badgeClass: 'bg-[#EDF7F3] text-[#21865B] border-[#A5DFC9]',
    isStudentEditable: false,
  },
  rejected: {
    label: 'Ditolak',
    description: 'Rekod tidak diterima. Sila rujuk ulasan guru.',
    badgeClass: 'bg-rose-50 text-[#C0392B] border-rose-300',
    isStudentEditable: false,
  },
};

export const FORM_LEVEL_OPTIONS = [
  { value: 1, label: 'Tingkatan 1' },
  { value: 2, label: 'Tingkatan 2' },
  { value: 3, label: 'Tingkatan 3' },
  { value: 4, label: 'Tingkatan 4' },
  { value: 5, label: 'Tingkatan 5' },
] as const;

/**
 * Ketetapan pemilik projek:
 * Jenis fail lampiran dibenarkan: PDF atau JPEG sahaja, had maksimum 100 MB.
 * (Nota: Boleh diubah pada peringkat Supabase melalui jadual system_settings.)
 */
export const ALLOWED_ATTACHMENT_MIME_TYPES = [
  'image/jpeg',
  'application/pdf',
] as const;

export const ALLOWED_ATTACHMENT_ACCEPT = '.jpg,.jpeg,.pdf,image/jpeg,application/pdf';

export const MAX_ATTACHMENT_SIZE_MB = 100;
export const MAX_ATTACHMENT_SIZE_BYTES = MAX_ATTACHMENT_SIZE_MB * 1024 * 1024;

export function formatRecordNumber(num: number): string {
  return String(num).padStart(3, '0');
}

export function getRecordPageLabel(num: number): string {
  const startPage = (num - 1) * 2 + 1;
  const endPage = startPage + 1;
  return `${startPage}–${endPage}`;
}

export function resolveNormalizedAttachmentMime(
  file: File
): 'image/jpeg' | 'application/pdf' | null {
  const lowerName = file.name.toLowerCase();
  const mime = (file.type || '').toLowerCase();

  if (lowerName.endsWith('.jpg') || lowerName.endsWith('.jpeg')) {
    if (mime === '' || mime === 'image/jpeg' || mime === 'image/pjpeg') {
      return 'image/jpeg';
    }
    return null;
  }

  if (lowerName.endsWith('.pdf')) {
    if (mime === '' || mime === 'application/pdf') {
      return 'application/pdf';
    }
    return null;
  }

  return null;
}

export function validateAttachmentFile(file: File): string | null {
  if (!resolveNormalizedAttachmentMime(file)) {
    return `Fail "${file.name}" tidak dibenarkan. Hanya fail JPEG (.jpg/.jpeg) atau PDF (.pdf) sahaja dibenarkan.`;
  }
  if (file.size <= 0) {
    return `Fail "${file.name}" kosong dan tidak boleh dimuat naik.`;
  }
  if (file.size > MAX_ATTACHMENT_SIZE_BYTES) {
    return `Fail "${file.name}" melebihi had maksimum ${MAX_ATTACHMENT_SIZE_MB} MB.`;
  }
  return null;
}
