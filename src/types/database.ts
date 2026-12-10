/**
 * Definisi jenis pangkalan data BACAANKU – MRSM Kuantan.
 * Diselaraskan 100% dengan docs/BACAANKU_DATABASE_SCHEMA.md (Versi 1.0).
 */

export type UserRoleCode = 'student' | 'teacher' | 'super_admin';

export type AccountStatus = 'pending' | 'active' | 'suspended';

export type BookStatus = 'active' | 'archived' | 'closed';

/** Status aliran kerja rasmi (BACAANKU_DATABASE_SCHEMA.md Seksyen 3.8) */
export type RecordStatus =
  | 'draft'
  | 'submitted'
  | 'in_review'
  | 'revision_requested'
  | 'approved'
  | 'rejected';

export type ReviewDecision =
  | 'approved'
  | 'revision_requested'
  | 'rejected'
  | 'in_review';

export type ReadingSourceType =
  | 'akhbar_digital'
  | 'akhbar_bercetak'
  | 'makalah'
  | 'risalah'
  | 'majalah'
  | 'buku'
  | 'other';

export type AttachmentType =
  | 'book_cover'
  | 'book_page'
  | 'newspaper'
  | 'magazine'
  | 'article'
  | 'pamphlet'
  | 'other';

export type TeacherAccessScope = 'all_students' | 'class' | 'student';

export type SemesterNumber = 1 | 2;

export type BookPageMode = 'screen' | 'print' | 'readonly';

export type SaveState = 'idle' | 'saving' | 'saved' | 'error';

/** 3.1 profiles (id = auth.users.id) */
export interface ProfileRow {
  id: string;
  role: UserRoleCode;
  full_name: string;
  username: string;
  email: string | null;
  class_id: string | null;
  form_level: number | null; // 1–5 untuk pelajar
  account_status: AccountStatus;
  created_at: string;
  updated_at: string;
}

/** 3.2 classes */
export interface ClassRow {
  id: string;
  name: string;
  form_level: number; // 1–5
  academic_year_id: string;
  is_active: boolean;
  created_at: string;
}

/** 3.3 academic_years */
export interface AcademicYearRow {
  id: string;
  label: string; // cth: "2027"
  start_date: string;
  end_date: string;
  is_active: boolean;
  created_at: string;
}

/** 3.4 semesters */
export interface SemesterRow {
  id: string;
  academic_year_id: string;
  semester_number: SemesterNumber;
  name: string; // "Semester 1" | "Semester 2"
  start_date: string;
  end_date: string;
  is_active: boolean;
  created_at: string;
}

/** 3.5 themes */
export interface ThemeRow {
  id: string;
  curriculum_code: string | null;
  sequence_no: number;
  name: string;
  description: string | null;
  applicable_form_levels: number[] | null;
  is_active: boolean;
  effective_from: string | null;
  effective_to: string | null;
  created_at: string;
}

/** 3.6 student_enrollments */
export interface StudentEnrollmentRow {
  id: string;
  student_id: string;
  class_id: string;
  academic_year_id: string;
  effective_from: string;
  effective_to: string | null;
  is_current: boolean;
}

/** 3.7 reading_books */
export interface ReadingBookRow {
  id: string;
  student_id: string;
  academic_year_id: string;
  semester_id: string;
  capacity: number; // default 100; had maksimum 100
  status: BookStatus;
  created_at: string;
  updated_at: string;
}

/** 3.8 reading_records */
export interface ReadingRecordRow {
  id: string;
  reading_book_id: string;
  sequence_no: number; // 1–100
  reading_date: string | null;
  theme_id: string | null;
  theme_name_snapshot: string | null;
  material_title: string;
  source_type: ReadingSourceType | '';
  source_other: string | null;
  synopsis?: string | null;
  status: RecordStatus;
  submitted_at: string | null;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
}

/** 3.9a reading_focus */
export interface ReadingFocusRow {
  id: string;
  reading_record_id: string;
  focus_number: 1 | 2;
  focus_title: string;
  created_at: string;
  updated_at: string;
}

/** 3.9b reading_focus_items */
export interface ReadingFocusItemRow {
  id: string;
  focus_id: string;
  item_number: 1 | 2 | 3 | 4 | 5;
  content: string;
  created_at: string;
}

/** 3.10 vocabulary_items */
export interface VocabularyItemRow {
  id: string;
  reading_record_id: string;
  item_number: 1 | 2 | 3 | 4 | 5;
  word_or_phrase: string;
  meaning: string;
  created_at: string;
  updated_at: string;
}

/** 3.11 reading_attachments */
export interface ReadingAttachmentRow {
  id: string;
  reading_record_id: string;
  storage_bucket: string; // 'reading-evidence'
  storage_path: string;
  original_filename: string;
  mime_type: string;
  file_size_bytes: number;
  attachment_type: AttachmentType;
  display_order: number;
  uploaded_by: string;
  created_at: string;
  deleted_at: string | null;
}

/** 3.12 teacher_access */
export interface TeacherAccessRow {
  id: string;
  teacher_id: string;
  scope_type: TeacherAccessScope;
  student_id: string | null;
  class_id: string | null;
  academic_year_id: string | null;
  granted_by: string;
  is_active: boolean;
  created_at: string;
  revoked_at: string | null;
}

/** 3.13 record_reviews */
export interface RecordReviewRow {
  id: string;
  reading_record_id: string;
  reviewer_id: string;
  decision: ReviewDecision;
  comment: string | null;
  reviewer_name_snapshot: string;
  created_at: string;
}

/** 3.14 record_status_history */
export interface RecordStatusHistoryRow {
  id: string;
  reading_record_id: string;
  previous_status: RecordStatus | null;
  new_status: RecordStatus;
  changed_by: string;
  reason: string | null;
  created_at: string;
}

/** 3.15 audit_logs */
export interface AuditLogRow {
  id: string;
  actor_id: string | null;
  action: string;
  entity_type: string;
  entity_id: string | null;
  metadata: Record<string, unknown>;
  created_at: string;
}

/** 3.16 system_settings */
export interface SystemSettingsRow {
  key: string;
  value: unknown;
  updated_by: string | null;
  updated_at: string;
}

/** Model gabungan UI bagi halaman Rekod Bacaan & Lampiran */
export interface SessionAttachmentItem {
  id: string;
  sequenceNo: number;
  storagePath?: string;
  originalFilename: string;
  mimeType: string;
  fileSizeBytes: number;
  attachmentType: AttachmentType;
  previewUrl: string;
  displayOrder: number;
}

export interface SessionFocusInput {
  focusNumber: 1 | 2;
  focusTitle: string;
  items: [string, string, string, string, string];
}

export interface SessionVocabularyInput {
  itemNumber: 1 | 2 | 3 | 4 | 5;
  wordOrPhrase: string;
  meaning: string;
}

export interface SessionReadingRecord {
  id?: string;
  sequenceNo: number; // 1..100
  readingDate: string;
  themeSequenceNo: number | '';
  themeNameSnapshot: string;
  materialTitle: string;
  sourceType: ReadingSourceType | '';
  sourceOther: string;
  synopsis: string;
  status: RecordStatus;
  submittedAt: string | null;
  focuses: [SessionFocusInput, SessionFocusInput];
  vocabularies: [
    SessionVocabularyInput,
    SessionVocabularyInput,
    SessionVocabularyInput,
    SessionVocabularyInput,
    SessionVocabularyInput,
  ];
  attachments: SessionAttachmentItem[];
  reviews: RecordReviewRow[];
}

export interface BookCoverIdentity {
  fullName: string;
  nickname: string;
  formLevel: string;
  className: string;
  semesterNumber: SemesterNumber;
  academicYear: string;
}
