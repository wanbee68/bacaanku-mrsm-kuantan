-- ============================================================================
-- BACAANKU – MRSM Kuantan
-- Migration 0001: Skema Awal Pangkalan Data (17 Jadual Rasmi)
-- Rujukan: docs/BACAANKU_DATABASE_SCHEMA.md (Versi 1.0)
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;
CREATE EXTENSION IF NOT EXISTS citext;

-- 1. academic_years
CREATE TABLE IF NOT EXISTS public.academic_years (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  label TEXT NOT NULL UNIQUE,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT academic_years_date_order CHECK (end_date >= start_date)
);

-- 2. semesters
CREATE TABLE IF NOT EXISTS public.semesters (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  academic_year_id UUID NOT NULL REFERENCES public.academic_years(id) ON DELETE RESTRICT,
  semester_number SMALLINT NOT NULL CHECK (semester_number IN (1, 2)),
  name TEXT NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT semesters_year_number_unique UNIQUE (academic_year_id, semester_number),
  CONSTRAINT semesters_id_year_unique UNIQUE (id, academic_year_id),
  CONSTRAINT semesters_date_order CHECK (end_date >= start_date)
);

-- 3. classes
CREATE TABLE IF NOT EXISTS public.classes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  form_level SMALLINT NOT NULL CHECK (form_level BETWEEN 1 AND 5),
  academic_year_id UUID NOT NULL REFERENCES public.academic_years(id) ON DELETE RESTRICT,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. profiles (id = auth.users.id; tiada password disimpan di sini)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  role TEXT NOT NULL DEFAULT 'student' CHECK (role IN ('student', 'teacher', 'super_admin')),
  full_name TEXT NOT NULL CHECK (char_length(trim(full_name)) >= 2),
  username CITEXT NOT NULL UNIQUE,
  email TEXT,
  class_id UUID REFERENCES public.classes(id) ON DELETE SET NULL,
  form_level SMALLINT CHECK (form_level IS NULL OR form_level BETWEEN 1 AND 5),
  account_status TEXT NOT NULL DEFAULT 'pending' CHECK (account_status IN ('pending', 'active', 'suspended')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. themes (DSKP KSSM - diurus oleh Super Admin, tiada tema rekaan)
CREATE TABLE IF NOT EXISTS public.themes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  curriculum_code TEXT,
  sequence_no SMALLINT NOT NULL CHECK (sequence_no > 0),
  name TEXT NOT NULL,
  description TEXT,
  applicable_form_levels SMALLINT[],
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  effective_from DATE,
  effective_to DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. student_enrollments (sejarah kelas pelajar merentas tahun akademik)
CREATE TABLE IF NOT EXISTS public.student_enrollments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  class_id UUID NOT NULL REFERENCES public.classes(id) ON DELETE RESTRICT,
  academic_year_id UUID NOT NULL REFERENCES public.academic_years(id) ON DELETE RESTRICT,
  effective_from DATE NOT NULL DEFAULT CURRENT_DATE,
  effective_to DATE,
  is_current BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. reading_books (1 buku bagi setiap pelajar bagi setiap semester; kapasiti 500)
CREATE TABLE IF NOT EXISTS public.reading_books (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  academic_year_id UUID NOT NULL REFERENCES public.academic_years(id) ON DELETE RESTRICT,
  semester_id UUID NOT NULL,
  capacity SMALLINT NOT NULL DEFAULT 500 CHECK (capacity BETWEEN 1 AND 500),
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'archived', 'closed')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT reading_books_student_year_sem_unique UNIQUE (student_id, academic_year_id, semester_id),
  CONSTRAINT reading_books_semester_matches_year FOREIGN KEY (semester_id, academic_year_id)
    REFERENCES public.semesters(id, academic_year_id) ON DELETE RESTRICT
);

-- 8. reading_records (1 hingga 500 per buku; soft delete melalui deleted_at)
CREATE TABLE IF NOT EXISTS public.reading_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reading_book_id UUID NOT NULL REFERENCES public.reading_books(id) ON DELETE CASCADE,
  sequence_no SMALLINT NOT NULL CHECK (sequence_no BETWEEN 1 AND 500),
  reading_date DATE,
  theme_id UUID REFERENCES public.themes(id) ON DELETE RESTRICT,
  theme_name_snapshot TEXT,
  material_title TEXT NOT NULL DEFAULT '',
  source_type TEXT NOT NULL DEFAULT '' CHECK (
    source_type IN ('', 'akhbar_digital', 'akhbar_bercetak', 'makalah', 'risalah', 'majalah', 'buku', 'other')
  ),
  source_other TEXT,
  synopsis TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'draft' CHECK (
    status IN ('draft', 'submitted', 'in_review', 'revision_requested', 'approved', 'rejected')
  ),
  submitted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  deleted_at TIMESTAMPTZ,
  CONSTRAINT reading_records_book_seq_unique UNIQUE (reading_book_id, sequence_no)
);

-- 9. reading_focus (Fokus 1 & Fokus 2)
CREATE TABLE IF NOT EXISTS public.reading_focus (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reading_record_id UUID NOT NULL REFERENCES public.reading_records(id) ON DELETE CASCADE,
  focus_number SMALLINT NOT NULL CHECK (focus_number IN (1, 2)),
  focus_title TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT reading_focus_record_num_unique UNIQUE (reading_record_id, focus_number)
);

-- 10. reading_focus_items (5 isi penting bagi setiap fokus)
CREATE TABLE IF NOT EXISTS public.reading_focus_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  focus_id UUID NOT NULL REFERENCES public.reading_focus(id) ON DELETE CASCADE,
  item_number SMALLINT NOT NULL CHECK (item_number BETWEEN 1 AND 5),
  content TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT reading_focus_items_unique UNIQUE (focus_id, item_number)
);

-- 11. vocabulary_items (Maksimum 5 kosa kata per rekod)
CREATE TABLE IF NOT EXISTS public.vocabulary_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reading_record_id UUID NOT NULL REFERENCES public.reading_records(id) ON DELETE CASCADE,
  item_number SMALLINT NOT NULL CHECK (item_number BETWEEN 1 AND 5),
  word_or_phrase TEXT NOT NULL DEFAULT '',
  meaning TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT vocabulary_items_unique UNIQUE (reading_record_id, item_number)
);

-- 12. reading_attachments (metadata bukti dalam bucket private reading-evidence)
CREATE TABLE IF NOT EXISTS public.reading_attachments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reading_record_id UUID NOT NULL REFERENCES public.reading_records(id) ON DELETE CASCADE,
  storage_bucket TEXT NOT NULL DEFAULT 'reading-evidence',
  storage_path TEXT NOT NULL UNIQUE,
  original_filename TEXT NOT NULL,
  mime_type TEXT NOT NULL CHECK (mime_type IN ('image/jpeg', 'application/pdf')),
  file_size_bytes BIGINT NOT NULL CHECK (file_size_bytes > 0 AND file_size_bytes <= 104857600),
  attachment_type TEXT NOT NULL DEFAULT 'other' CHECK (
    attachment_type IN ('book_cover', 'book_page', 'newspaper', 'magazine', 'article', 'pamphlet', 'other')
  ),
  display_order SMALLINT NOT NULL DEFAULT 1 CHECK (display_order > 0),
  uploaded_by UUID NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  deleted_at TIMESTAMPTZ
);

-- 13. teacher_access (akses lalai guru: all_students, class atau student individu)
CREATE TABLE IF NOT EXISTS public.teacher_access (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  teacher_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  scope_type TEXT NOT NULL DEFAULT 'all_students' CHECK (scope_type IN ('all_students', 'class', 'student')),
  student_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  class_id UUID REFERENCES public.classes(id) ON DELETE CASCADE,
  academic_year_id UUID REFERENCES public.academic_years(id) ON DELETE SET NULL,
  granted_by UUID NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  revoked_at TIMESTAMPTZ,
  CONSTRAINT teacher_access_scope_check CHECK (
    (scope_type = 'all_students' AND student_id IS NULL AND class_id IS NULL) OR
    (scope_type = 'class' AND class_id IS NOT NULL AND student_id IS NULL) OR
    (scope_type = 'student' AND student_id IS NOT NULL AND class_id IS NULL)
  )
);

-- 14. record_reviews (sejarah tidak boleh ditimpa bagi setiap tindakan semakan guru)
CREATE TABLE IF NOT EXISTS public.record_reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reading_record_id UUID NOT NULL REFERENCES public.reading_records(id) ON DELETE CASCADE,
  reviewer_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  decision TEXT NOT NULL CHECK (decision IN ('approved', 'revision_requested', 'rejected', 'in_review')),
  comment TEXT,
  reviewer_name_snapshot TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 15. record_status_history
CREATE TABLE IF NOT EXISTS public.record_status_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reading_record_id UUID NOT NULL REFERENCES public.reading_records(id) ON DELETE CASCADE,
  previous_status TEXT,
  new_status TEXT NOT NULL,
  changed_by UUID NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  reason TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 16. audit_logs
CREATE TABLE IF NOT EXISTS public.audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id UUID,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 17. system_settings (tetapan bukan rahsia sahaja)
CREATE TABLE IF NOT EXISTS public.system_settings (
  key TEXT PRIMARY KEY,
  value JSONB NOT NULL,
  updated_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
