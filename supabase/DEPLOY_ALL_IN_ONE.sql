-- BACAANKU MRSM Kuantan - Skrip Gabungan Penuh (0001..0005 + Seed 2027)
-- Jalankan sekali dalam Supabase SQL Editor pada projek baharu.

-- ============================================================================
-- BACAANKU â€“ MRSM Kuantan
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

ALTER TABLE public.reading_records
  ADD COLUMN IF NOT EXISTS synopsis TEXT NOT NULL DEFAULT '';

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


-- ============================================================================
-- BACAANKU â€“ MRSM Kuantan
-- Migration 0002: Indeks & Kekangan Integriti Tambahan
-- Rujukan: docs/BACAANKU_DATABASE_SCHEMA.md Seksyen 8
-- ============================================================================

-- Profil & keselamatan username unik tanpa mengira huruf besar/kecil
CREATE UNIQUE INDEX IF NOT EXISTS idx_profiles_username_lower
  ON public.profiles (lower(username::text));

CREATE INDEX IF NOT EXISTS idx_profiles_role_status
  ON public.profiles (role, account_status);

-- Kelas unik mengikut tahun akademik, tingkatan dan nama
CREATE UNIQUE INDEX IF NOT EXISTS idx_classes_year_form_name_unique
  ON public.classes (academic_year_id, form_level, lower(name));

CREATE INDEX IF NOT EXISTS idx_classes_active_form
  ON public.classes (academic_year_id, form_level, is_active);

-- Tema DSKP
CREATE UNIQUE INDEX IF NOT EXISTS idx_themes_sequence_active
  ON public.themes (sequence_no)
  WHERE is_active = TRUE;

-- Sejarah pendaftaran kelas pelajar
CREATE INDEX IF NOT EXISTS idx_student_enrollments_student_year
  ON public.student_enrollments (student_id, academic_year_id);

CREATE UNIQUE INDEX IF NOT EXISTS idx_student_enrollments_one_current
  ON public.student_enrollments (student_id, academic_year_id)
  WHERE is_current = TRUE;

-- Rekod bacaan & penapisan guru/dashboard
CREATE INDEX IF NOT EXISTS idx_reading_records_status_submitted
  ON public.reading_records (status, submitted_at DESC)
  WHERE deleted_at IS NULL;

CREATE INDEX IF NOT EXISTS idx_reading_records_theme
  ON public.reading_records (theme_id)
  WHERE deleted_at IS NULL;

CREATE INDEX IF NOT EXISTS idx_reading_records_book_active
  ON public.reading_records (reading_book_id, sequence_no)
  WHERE deleted_at IS NULL;

-- Lampiran
CREATE INDEX IF NOT EXISTS idx_reading_attachments_record_order
  ON public.reading_attachments (reading_record_id, display_order)
  WHERE deleted_at IS NULL;

-- Akses guru (teacher_access)
CREATE INDEX IF NOT EXISTS idx_teacher_access_teacher_student
  ON public.teacher_access (teacher_id, student_id, is_active);

CREATE INDEX IF NOT EXISTS idx_teacher_access_teacher_class
  ON public.teacher_access (teacher_id, class_id, is_active);

CREATE INDEX IF NOT EXISTS idx_teacher_access_teacher_scope
  ON public.teacher_access (teacher_id, scope_type, is_active);

-- Semakan, sejarah status & audit log
CREATE INDEX IF NOT EXISTS idx_record_reviews_record_created
  ON public.record_reviews (reading_record_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_record_status_history_record
  ON public.record_status_history (reading_record_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_audit_logs_actor_created
  ON public.audit_logs (actor_id, created_at DESC);


-- ============================================================================
-- BACAANKU â€“ MRSM Kuantan
-- Migration 0003: Row Level Security (RLS) & Fungsi Helper Server-Side
-- Rujukan: docs/BACAANKU_DATABASE_SCHEMA.md Seksyen 5
-- PENTING: Polisi TIDAK bergantung pada user_metadata klien.
-- ============================================================================

-- Fungsi helper keselamatan (SECURITY DEFINER dengan search_path tetap)
CREATE OR REPLACE FUNCTION public.current_user_role()
RETURNS TEXT
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT role
  FROM public.profiles
  WHERE id = auth.uid()
    AND account_status = 'active'
  LIMIT 1;
$$;

CREATE OR REPLACE FUNCTION public.is_super_admin()
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles
    WHERE id = auth.uid()
      AND role = 'super_admin'
      AND account_status = 'active'
  );
$$;

CREATE OR REPLACE FUNCTION public.is_active_teacher()
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles
    WHERE id = auth.uid()
      AND role = 'teacher'
      AND account_status = 'active'
  );
$$;

-- Semak sama ada guru semasa mempunyai akses aktif kepada pelajar sasaran
CREATE OR REPLACE FUNCTION public.teacher_can_access_student(target_student_id UUID)
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    public.is_super_admin()
    OR (
      public.is_active_teacher()
      AND EXISTS (
        SELECT 1
        FROM public.teacher_access ta
        LEFT JOIN public.profiles sp ON sp.id = target_student_id
        WHERE ta.teacher_id = auth.uid()
          AND ta.is_active = TRUE
          AND ta.revoked_at IS NULL
          AND (
            ta.scope_type = 'all_students'
            OR (ta.scope_type = 'student' AND ta.student_id = target_student_id)
            OR (
              ta.scope_type = 'class'
              AND (
                sp.class_id = ta.class_id
                OR EXISTS (
                  SELECT 1
                  FROM public.student_enrollments se
                  WHERE se.student_id = target_student_id
                    AND se.class_id = ta.class_id
                )
              )
            )
          )
      )
    );
$$;

CREATE OR REPLACE FUNCTION public.can_access_record(target_record_id UUID)
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.reading_records rr
    JOIN public.reading_books rb ON rb.id = rr.reading_book_id
    WHERE rr.id = target_record_id
      AND (
        (rb.student_id = auth.uid() AND public.current_user_role() = 'student')
        OR public.teacher_can_access_student(rb.student_id)
      )
  );
$$;

-- Aktifkan RLS pada semua 17 jadual
ALTER TABLE public.academic_years ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.semesters ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.classes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.themes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.student_enrollments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reading_books ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reading_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reading_focus ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reading_focus_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.vocabulary_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reading_attachments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.teacher_access ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.record_reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.record_status_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.system_settings ENABLE ROW LEVEL SECURITY;

-- 1. academic_years & semesters (baca untuk semua pengguna disahkan + anon untuk pendaftaran; tulis Super Admin)
DROP POLICY IF EXISTS academic_years_select ON public.academic_years;
CREATE POLICY academic_years_select ON public.academic_years
  FOR SELECT USING (TRUE);
DROP POLICY IF EXISTS academic_years_admin_all ON public.academic_years;
CREATE POLICY academic_years_admin_all ON public.academic_years
  FOR ALL USING (public.is_super_admin()) WITH CHECK (public.is_super_admin());

DROP POLICY IF EXISTS semesters_select ON public.semesters;
CREATE POLICY semesters_select ON public.semesters
  FOR SELECT USING (TRUE);
DROP POLICY IF EXISTS semesters_admin_all ON public.semesters;
CREATE POLICY semesters_admin_all ON public.semesters
  FOR ALL USING (public.is_super_admin()) WITH CHECK (public.is_super_admin());

-- 2. classes (anon boleh baca kelas aktif bagi borang pendaftaran pelajar; Super Admin CRUD)
DROP POLICY IF EXISTS classes_select_active ON public.classes;
CREATE POLICY classes_select_active ON public.classes
  FOR SELECT USING (is_active = TRUE OR public.is_super_admin());
DROP POLICY IF EXISTS classes_admin_all ON public.classes;
CREATE POLICY classes_admin_all ON public.classes
  FOR ALL USING (public.is_super_admin()) WITH CHECK (public.is_super_admin());

-- 3. themes (pelajar baca tema aktif; guru & admin baca semua; Super Admin CRUD)
DROP POLICY IF EXISTS themes_select ON public.themes;
CREATE POLICY themes_select ON public.themes
  FOR SELECT USING (
    is_active = TRUE
    OR public.is_active_teacher()
    OR public.is_super_admin()
  );
DROP POLICY IF EXISTS themes_admin_all ON public.themes;
CREATE POLICY themes_admin_all ON public.themes
  FOR ALL USING (public.is_super_admin()) WITH CHECK (public.is_super_admin());

-- 4. profiles
DROP POLICY IF EXISTS profiles_select_own ON public.profiles;
CREATE POLICY profiles_select_own ON public.profiles
  FOR SELECT USING (id = auth.uid());
DROP POLICY IF EXISTS profiles_select_teacher ON public.profiles;
CREATE POLICY profiles_select_teacher ON public.profiles
  FOR SELECT USING (role = 'student' AND public.teacher_can_access_student(id));
DROP POLICY IF EXISTS profiles_select_admin ON public.profiles;
CREATE POLICY profiles_select_admin ON public.profiles
  FOR SELECT USING (public.is_super_admin());
DROP POLICY IF EXISTS profiles_update_own ON public.profiles;
CREATE POLICY profiles_update_own ON public.profiles
  FOR UPDATE USING (id = auth.uid() AND account_status = 'active')
  WITH CHECK (id = auth.uid());
DROP POLICY IF EXISTS profiles_admin_all ON public.profiles;
CREATE POLICY profiles_admin_all ON public.profiles
  FOR ALL USING (public.is_super_admin()) WITH CHECK (public.is_super_admin());

-- 5. student_enrollments
DROP POLICY IF EXISTS enrollments_select ON public.student_enrollments;
CREATE POLICY enrollments_select ON public.student_enrollments
  FOR SELECT USING (
    student_id = auth.uid()
    OR public.teacher_can_access_student(student_id)
  );
DROP POLICY IF EXISTS enrollments_admin_all ON public.student_enrollments;
CREATE POLICY enrollments_admin_all ON public.student_enrollments
  FOR ALL USING (public.is_super_admin()) WITH CHECK (public.is_super_admin());

-- 6. reading_books
DROP POLICY IF EXISTS books_select ON public.reading_books;
CREATE POLICY books_select ON public.reading_books
  FOR SELECT USING (
    (student_id = auth.uid() AND public.current_user_role() = 'student')
    OR public.teacher_can_access_student(student_id)
  );
DROP POLICY IF EXISTS books_student_insert ON public.reading_books;
CREATE POLICY books_student_insert ON public.reading_books
  FOR INSERT WITH CHECK (
    student_id = auth.uid()
    AND public.current_user_role() = 'student'
    AND capacity <= 500
  );
DROP POLICY IF EXISTS books_admin_all ON public.reading_books;
CREATE POLICY books_admin_all ON public.reading_books
  FOR ALL USING (public.is_super_admin()) WITH CHECK (public.is_super_admin());

-- 7. reading_records
DROP POLICY IF EXISTS records_select ON public.reading_records;
CREATE POLICY records_select ON public.reading_records
  FOR SELECT USING (public.can_access_record(id));

DROP POLICY IF EXISTS records_student_update_editable ON public.reading_records;
CREATE POLICY records_student_update_editable ON public.reading_records
  FOR UPDATE USING (
    deleted_at IS NULL
    AND status IN ('draft', 'revision_requested')
    AND EXISTS (
      SELECT 1 FROM public.reading_books rb
      WHERE rb.id = reading_book_id
        AND rb.student_id = auth.uid()
        AND rb.status = 'active'
        AND public.current_user_role() = 'student'
    )
  )
  WITH CHECK (
    status IN ('draft', 'revision_requested')
  );

DROP POLICY IF EXISTS records_admin_all ON public.reading_records;
CREATE POLICY records_admin_all ON public.reading_records
  FOR ALL USING (public.is_super_admin()) WITH CHECK (public.is_super_admin());

-- 8. reading_focus, reading_focus_items & vocabulary_items
DROP POLICY IF EXISTS focus_select ON public.reading_focus;
CREATE POLICY focus_select ON public.reading_focus
  FOR SELECT USING (public.can_access_record(reading_record_id));
DROP POLICY IF EXISTS focus_student_write ON public.reading_focus;
CREATE POLICY focus_student_write ON public.reading_focus
  FOR ALL USING (
    EXISTS (
      SELECT 1
      FROM public.reading_records rr
      JOIN public.reading_books rb ON rb.id = rr.reading_book_id
      WHERE rr.id = reading_record_id
        AND rb.student_id = auth.uid()
        AND rr.status IN ('draft', 'revision_requested')
        AND rr.deleted_at IS NULL
        AND public.current_user_role() = 'student'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1
      FROM public.reading_records rr
      JOIN public.reading_books rb ON rb.id = rr.reading_book_id
      WHERE rr.id = reading_record_id
        AND rb.student_id = auth.uid()
        AND rr.status IN ('draft', 'revision_requested')
        AND rr.deleted_at IS NULL
        AND public.current_user_role() = 'student'
    )
  );
DROP POLICY IF EXISTS focus_admin_all ON public.reading_focus;
CREATE POLICY focus_admin_all ON public.reading_focus
  FOR ALL USING (public.is_super_admin()) WITH CHECK (public.is_super_admin());

DROP POLICY IF EXISTS focus_items_select ON public.reading_focus_items;
CREATE POLICY focus_items_select ON public.reading_focus_items
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.reading_focus rf
      WHERE rf.id = focus_id AND public.can_access_record(rf.reading_record_id)
    )
  );
DROP POLICY IF EXISTS focus_items_student_write ON public.reading_focus_items;
CREATE POLICY focus_items_student_write ON public.reading_focus_items
  FOR ALL USING (
    EXISTS (
      SELECT 1
      FROM public.reading_focus rf
      JOIN public.reading_records rr ON rr.id = rf.reading_record_id
      JOIN public.reading_books rb ON rb.id = rr.reading_book_id
      WHERE rf.id = focus_id
        AND rb.student_id = auth.uid()
        AND rr.status IN ('draft', 'revision_requested')
        AND rr.deleted_at IS NULL
        AND public.current_user_role() = 'student'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1
      FROM public.reading_focus rf
      JOIN public.reading_records rr ON rr.id = rf.reading_record_id
      JOIN public.reading_books rb ON rb.id = rr.reading_book_id
      WHERE rf.id = focus_id
        AND rb.student_id = auth.uid()
        AND rr.status IN ('draft', 'revision_requested')
        AND rr.deleted_at IS NULL
        AND public.current_user_role() = 'student'
    )
  );
DROP POLICY IF EXISTS focus_items_admin_all ON public.reading_focus_items;
CREATE POLICY focus_items_admin_all ON public.reading_focus_items
  FOR ALL USING (public.is_super_admin()) WITH CHECK (public.is_super_admin());

DROP POLICY IF EXISTS vocab_select ON public.vocabulary_items;
CREATE POLICY vocab_select ON public.vocabulary_items
  FOR SELECT USING (public.can_access_record(reading_record_id));
DROP POLICY IF EXISTS vocab_student_write ON public.vocabulary_items;
CREATE POLICY vocab_student_write ON public.vocabulary_items
  FOR ALL USING (
    EXISTS (
      SELECT 1
      FROM public.reading_records rr
      JOIN public.reading_books rb ON rb.id = rr.reading_book_id
      WHERE rr.id = reading_record_id
        AND rb.student_id = auth.uid()
        AND rr.status IN ('draft', 'revision_requested')
        AND rr.deleted_at IS NULL
        AND public.current_user_role() = 'student'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1
      FROM public.reading_records rr
      JOIN public.reading_books rb ON rb.id = rr.reading_book_id
      WHERE rr.id = reading_record_id
        AND rb.student_id = auth.uid()
        AND rr.status IN ('draft', 'revision_requested')
        AND rr.deleted_at IS NULL
        AND public.current_user_role() = 'student'
    )
  );
DROP POLICY IF EXISTS vocab_admin_all ON public.vocabulary_items;
CREATE POLICY vocab_admin_all ON public.vocabulary_items
  FOR ALL USING (public.is_super_admin()) WITH CHECK (public.is_super_admin());

-- 9. reading_attachments
DROP POLICY IF EXISTS attachments_select ON public.reading_attachments;
CREATE POLICY attachments_select ON public.reading_attachments
  FOR SELECT USING (public.can_access_record(reading_record_id));
DROP POLICY IF EXISTS attachments_student_write ON public.reading_attachments;
CREATE POLICY attachments_student_write ON public.reading_attachments
  FOR ALL USING (
    uploaded_by = auth.uid()
    AND EXISTS (
      SELECT 1
      FROM public.reading_records rr
      JOIN public.reading_books rb ON rb.id = rr.reading_book_id
      WHERE rr.id = reading_record_id
        AND rb.student_id = auth.uid()
        AND rr.status IN ('draft', 'revision_requested')
        AND rr.deleted_at IS NULL
        AND public.current_user_role() = 'student'
    )
  )
  WITH CHECK (
    uploaded_by = auth.uid()
    AND EXISTS (
      SELECT 1
      FROM public.reading_records rr
      JOIN public.reading_books rb ON rb.id = rr.reading_book_id
      WHERE rr.id = reading_record_id
        AND rb.student_id = auth.uid()
        AND rr.status IN ('draft', 'revision_requested')
        AND rr.deleted_at IS NULL
        AND public.current_user_role() = 'student'
    )
  );
DROP POLICY IF EXISTS attachments_admin_all ON public.reading_attachments;
CREATE POLICY attachments_admin_all ON public.reading_attachments
  FOR ALL USING (public.is_super_admin()) WITH CHECK (public.is_super_admin());

-- 10. teacher_access
DROP POLICY IF EXISTS teacher_access_select_own ON public.teacher_access;
CREATE POLICY teacher_access_select_own ON public.teacher_access
  FOR SELECT USING (teacher_id = auth.uid() AND public.is_active_teacher());
DROP POLICY IF EXISTS teacher_access_admin_all ON public.teacher_access;
CREATE POLICY teacher_access_admin_all ON public.teacher_access
  FOR ALL USING (public.is_super_admin()) WITH CHECK (public.is_super_admin());

-- 11. record_reviews & record_status_history (hanya dibaca pihak dibenarkan; tulis melalui RPC server-side)
DROP POLICY IF EXISTS reviews_select ON public.record_reviews;
CREATE POLICY reviews_select ON public.record_reviews
  FOR SELECT USING (public.can_access_record(reading_record_id));
DROP POLICY IF EXISTS reviews_admin_all ON public.record_reviews;
CREATE POLICY reviews_admin_all ON public.record_reviews
  FOR ALL USING (public.is_super_admin()) WITH CHECK (public.is_super_admin());

DROP POLICY IF EXISTS status_history_select ON public.record_status_history;
CREATE POLICY status_history_select ON public.record_status_history
  FOR SELECT USING (public.can_access_record(reading_record_id));
DROP POLICY IF EXISTS status_history_admin_all ON public.record_status_history;
CREATE POLICY status_history_admin_all ON public.record_status_history
  FOR ALL USING (public.is_super_admin()) WITH CHECK (public.is_super_admin());

-- 12. audit_logs (Super Admin sahaja boleh baca)
DROP POLICY IF EXISTS audit_logs_admin_select ON public.audit_logs;
CREATE POLICY audit_logs_admin_select ON public.audit_logs
  FOR SELECT USING (public.is_super_admin());

-- 13. system_settings (baca untuk semua pengguna disahkan; tulis Super Admin)
DROP POLICY IF EXISTS settings_select ON public.system_settings;
CREATE POLICY settings_select ON public.system_settings
  FOR SELECT TO authenticated USING (TRUE);
DROP POLICY IF EXISTS settings_admin_all ON public.system_settings;
CREATE POLICY settings_admin_all ON public.system_settings
  FOR ALL USING (public.is_super_admin()) WITH CHECK (public.is_super_admin());



-- ============================================================================
-- BACAANKU â€“ MRSM Kuantan
-- Migration 0004: Storan Fail Peribadi Supabase Storage (`reading-evidence`)
-- Rujukan: docs/BACAANKU_DATABASE_SCHEMA.md Seksyen 6
-- Ketetapan pemilik: PDF atau JPEG sahaja, maksimum 100 MB (104857600 bytes)
-- Path: {student_id}/{academic_year_id}/{semester_id}/{reading_record_id}/{uuid}-{safe_filename}
-- ============================================================================

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'reading-evidence',
  'reading-evidence',
  FALSE,
  104857600,
  ARRAY['image/jpeg', 'application/pdf']
)
ON CONFLICT (id) DO UPDATE
SET
  public = FALSE,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

-- Pelajar boleh memuat naik hanya ke folder {student_id}/ miliknya sendiri
DROP POLICY IF EXISTS "Pelajar muat naik bukti milik sendiri" ON storage.objects;
CREATE POLICY "Pelajar muat naik bukti milik sendiri"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'reading-evidence'
  AND public.current_user_role() = 'student'
  AND (storage.foldername(name))[1] = auth.uid()::text
);

-- Baca fail: pemilik sendiri, guru yang mempunyai teacher_access aktif, atau Super Admin
DROP POLICY IF EXISTS "Capaian baca terkawal untuk bukti bacaan" ON storage.objects;
CREATE POLICY "Capaian baca terkawal untuk bukti bacaan"
ON storage.objects
FOR SELECT
TO authenticated
USING (
  bucket_id = 'reading-evidence'
  AND (
    (
      public.current_user_role() = 'student'
      AND (storage.foldername(name))[1] = auth.uid()::text
    )
    OR (
      (storage.foldername(name))[1] ~* '^[0-9a-f-]{36}$'
      AND public.teacher_can_access_student(((storage.foldername(name))[1])::uuid)
    )
    OR public.is_super_admin()
  )
);

DROP POLICY IF EXISTS "Pelajar kemas kini bukti milik sendiri" ON storage.objects;
CREATE POLICY "Pelajar kemas kini bukti milik sendiri"
ON storage.objects
FOR UPDATE
TO authenticated
USING (
  bucket_id = 'reading-evidence'
  AND public.current_user_role() = 'student'
  AND (storage.foldername(name))[1] = (select auth.uid())::text
)
WITH CHECK (
  bucket_id = 'reading-evidence'
  AND public.current_user_role() = 'student'
  AND (storage.foldername(name))[1] = (select auth.uid())::text
);

DROP POLICY IF EXISTS "Pelajar padam bukti milik sendiri" ON storage.objects;
CREATE POLICY "Pelajar padam bukti milik sendiri"
ON storage.objects
FOR DELETE
TO authenticated
USING (
  bucket_id = 'reading-evidence'
  AND (
    (
      public.current_user_role() = 'student'
      AND (storage.foldername(name))[1] = auth.uid()::text
    )
    OR public.is_super_admin()
  )
);


-- ============================================================================
-- BACAANKU â€“ MRSM Kuantan
-- Migration 0005: Trigger Keselamatan & Fungsi/RPC Transaksi Server-Side
-- Rujukan: docs/BACAANKU_DATABASE_SCHEMA.md Seksyen 9
-- ============================================================================

-- 1. Trigger auto-kemas kini updated_at
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at := NOW();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_profiles_updated_at ON public.profiles;
CREATE TRIGGER trg_profiles_updated_at BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_reading_books_updated_at ON public.reading_books;
CREATE TRIGGER trg_reading_books_updated_at BEFORE UPDATE ON public.reading_books
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_reading_records_updated_at ON public.reading_records;
CREATE TRIGGER trg_reading_records_updated_at BEFORE UPDATE ON public.reading_records
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_reading_focus_updated_at ON public.reading_focus;
CREATE TRIGGER trg_reading_focus_updated_at BEFORE UPDATE ON public.reading_focus
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_vocabulary_items_updated_at ON public.vocabulary_items;
CREATE TRIGGER trg_vocabulary_items_updated_at BEFORE UPDATE ON public.vocabulary_items
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 2. Trigger sekat pengguna daripada menaik taraf role atau account_status sendiri
CREATE OR REPLACE FUNCTION public.prevent_profile_privilege_escalation()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT public.is_super_admin() AND auth.uid() IS NOT NULL THEN
    IF NEW.role <> OLD.role THEN
      RAISE EXCEPTION 'Pengguna tidak dibenarkan mengubah peranan (role) sendiri.';
    END IF;
    IF NEW.account_status <> OLD.account_status THEN
      RAISE EXCEPTION 'Pengguna tidak dibenarkan mengubah status akaun sendiri.';
    END IF;
    IF NEW.class_id IS DISTINCT FROM OLD.class_id OR NEW.form_level IS DISTINCT FROM OLD.form_level THEN
      RAISE EXCEPTION 'Pertukaran kelas atau tingkatan hanya boleh dibuat oleh Super Admin.';
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_profiles_prevent_escalation ON public.profiles;
CREATE TRIGGER trg_profiles_prevent_escalation
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.prevent_profile_privilege_escalation();

-- 3. Trigger pendaftaran automatik pelajar apabila akaun baharu dicipta dalam auth.users
-- Peranan sentiasa dikunci sebagai 'student' di server-side.
CREATE OR REPLACE FUNCTION public.handle_new_auth_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_full_name TEXT;
  v_username TEXT;
  v_class_id UUID;
  v_form_level SMALLINT;
  v_year_id UUID;
  v_semester_id UUID;
BEGIN
  v_full_name := COALESCE(NULLIF(trim(NEW.raw_user_meta_data->>'full_name'), ''), 'Pengguna Baharu');
  v_username := lower(COALESCE(
    NULLIF(trim(NEW.raw_user_meta_data->>'username'), ''),
    split_part(COALESCE(NEW.email, 'user'), '@', 1) || '_' || substr(NEW.id::text, 1, 6)
  ));

  IF (NEW.raw_user_meta_data->>'class_id') ~* '^[0-9a-f-]{36}$' THEN
    v_class_id := (NEW.raw_user_meta_data->>'class_id')::uuid;
    SELECT c.form_level, c.academic_year_id INTO v_form_level, v_year_id
    FROM public.classes c WHERE c.id = v_class_id;
  END IF;

  IF v_year_id IS NULL THEN
    SELECT id INTO v_year_id FROM public.academic_years WHERE is_active = TRUE ORDER BY created_at DESC LIMIT 1;
  END IF;

  INSERT INTO public.profiles (id, role, full_name, username, email, class_id, form_level, account_status)
  VALUES (NEW.id, 'student', v_full_name, v_username, NEW.email, v_class_id, v_form_level, 'active')
  ON CONFLICT (id) DO NOTHING;

  IF v_class_id IS NOT NULL AND v_year_id IS NOT NULL THEN
    INSERT INTO public.student_enrollments (student_id, class_id, academic_year_id, is_current)
    VALUES (NEW.id, v_class_id, v_year_id, TRUE)
    ON CONFLICT DO NOTHING;
  END IF;

  IF v_year_id IS NOT NULL THEN
    SELECT id INTO v_semester_id
    FROM public.semesters
    WHERE academic_year_id = v_year_id AND is_active = TRUE
    ORDER BY semester_number ASC
    LIMIT 1;

    IF v_semester_id IS NOT NULL THEN
      INSERT INTO public.reading_books (student_id, academic_year_id, semester_id, capacity, status)
      VALUES (NEW.id, v_year_id, v_semester_id, 500, 'active')
      ON CONFLICT DO NOTHING;
    END IF;
  END IF;

  INSERT INTO public.audit_logs (actor_id, action, entity_type, entity_id, metadata)
  VALUES (NEW.id, 'student_registered', 'profiles', NEW.id, jsonb_build_object('username', v_username));

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_auth_user();

-- 3b. Trigger auto-sahkan email_confirmed_at apabila Super Admin mengaktifkan akaun
-- Membolehkan pelajar mendaftar dengan username sahaja tanpa pengesahan e-mel.
CREATE OR REPLACE FUNCTION public.confirm_auth_user_on_activation()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth
AS $$
BEGIN
  IF NEW.account_status = 'active' AND (OLD.account_status IS DISTINCT FROM 'active') THEN
    UPDATE auth.users
    SET email_confirmed_at = COALESCE(email_confirmed_at, NOW())
    WHERE id = NEW.id;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_profiles_confirm_auth_on_active ON public.profiles;
CREATE TRIGGER trg_profiles_confirm_auth_on_active
  AFTER UPDATE OF account_status ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.confirm_auth_user_on_activation();

-- 4. RPC: create_reading_record (kunci buku FOR UPDATE, had keras 500, urutan selamat)
CREATE OR REPLACE FUNCTION public.create_reading_record(
  p_book_id UUID,
  p_reading_date DATE DEFAULT CURRENT_DATE,
  p_theme_id UUID DEFAULT NULL,
  p_material_title TEXT DEFAULT '',
  p_source_type TEXT DEFAULT '',
  p_source_other TEXT DEFAULT NULL
)
RETURNS public.reading_records
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_book public.reading_books;
  v_next_seq SMALLINT;
  v_active_count INTEGER;
  v_theme_name TEXT;
  v_created public.reading_records;
BEGIN
  SELECT * INTO v_book
  FROM public.reading_books
  WHERE id = p_book_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Buku rekod tidak dijumpai.';
  END IF;

  IF v_book.student_id <> auth.uid() AND NOT public.is_super_admin() THEN
    RAISE EXCEPTION 'Akses tidak dibenarkan kepada buku rekod ini.';
  END IF;

  IF v_book.status <> 'active' THEN
    RAISE EXCEPTION 'Buku rekod semester ini telah diarkib atau ditutup.';
  END IF;

  SELECT COUNT(*) INTO v_active_count
  FROM public.reading_records
  WHERE reading_book_id = p_book_id AND deleted_at IS NULL;

  IF v_active_count >= v_book.capacity THEN
    RAISE EXCEPTION 'Kapasiti maksimum % rekod bagi semester ini telah dicapai.', v_book.capacity;
  END IF;

  SELECT COALESCE(MAX(sequence_no), 0) + 1 INTO v_next_seq
  FROM public.reading_records
  WHERE reading_book_id = p_book_id;

  IF v_next_seq > 500 THEN
    RAISE EXCEPTION 'Nombor urutan maksimum 500 bagi buku ini telah dipenuhi.';
  END IF;

  IF p_theme_id IS NOT NULL THEN
    SELECT name INTO v_theme_name FROM public.themes WHERE id = p_theme_id;
  END IF;

  INSERT INTO public.reading_records (
    reading_book_id, sequence_no, reading_date, theme_id, theme_name_snapshot,
    material_title, source_type, source_other, status
  )
  VALUES (
    p_book_id, v_next_seq, p_reading_date, p_theme_id, v_theme_name,
    COALESCE(p_material_title, ''), COALESCE(p_source_type, ''), p_source_other, 'draft'
  )
  RETURNING * INTO v_created;

  INSERT INTO public.record_status_history (reading_record_id, previous_status, new_status, changed_by, reason)
  VALUES (v_created.id, NULL, 'draft', auth.uid(), 'Rekod baharu dicipta');

  RETURN v_created;
END;
$$;

-- 5. RPC: submit_reading_record
CREATE OR REPLACE FUNCTION public.submit_reading_record(p_record_id UUID)
RETURNS public.reading_records
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_rec public.reading_records;
  v_book public.reading_books;
  v_prev_status TEXT;
BEGIN
  SELECT * INTO v_rec FROM public.reading_records WHERE id = p_record_id FOR UPDATE;
  IF NOT FOUND OR v_rec.deleted_at IS NOT NULL THEN
    RAISE EXCEPTION 'Rekod bacaan tidak dijumpai.';
  END IF;

  SELECT * INTO v_book FROM public.reading_books WHERE id = v_rec.reading_book_id;
  IF v_book.student_id <> auth.uid() THEN
    RAISE EXCEPTION 'Hanya pemilik rekod boleh menghantar rekod ini.';
  END IF;

  IF v_rec.status NOT IN ('draft', 'revision_requested') THEN
    RAISE EXCEPTION 'Rekod dalam status % tidak boleh dihantar semula.', v_rec.status;
  END IF;

  IF v_rec.reading_date IS NULL OR v_rec.theme_id IS NULL OR char_length(trim(v_rec.material_title)) = 0 THEN
    RAISE EXCEPTION 'Medan wajib (Tarikh, Tema dan Tajuk Bahan) mesti dilengkapkan sebelum penghantaran.';
  END IF;

  v_prev_status := v_rec.status;

  UPDATE public.reading_records
  SET status = 'submitted', submitted_at = NOW()
  WHERE id = p_record_id
  RETURNING * INTO v_rec;

  INSERT INTO public.record_status_history (reading_record_id, previous_status, new_status, changed_by, reason)
  VALUES (p_record_id, v_prev_status, 'submitted', auth.uid(), 'Dihantar oleh pelajar untuk semakan guru');

  RETURN v_rec;
END;
$$;

-- 6. RPC: review_reading_record (hanya guru berdaftar dengan teacher_access aktif atau Super Admin)
CREATE OR REPLACE FUNCTION public.review_reading_record(
  p_record_id UUID,
  p_decision TEXT,
  p_comment TEXT DEFAULT NULL
)
RETURNS public.record_reviews
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_rec public.reading_records;
  v_book public.reading_books;
  v_reviewer public.profiles;
  v_review public.record_reviews;
BEGIN
  IF p_decision NOT IN ('approved', 'revision_requested', 'rejected', 'in_review') THEN
    RAISE EXCEPTION 'Keputusan semakan tidak sah: %', p_decision;
  END IF;

  SELECT * INTO v_reviewer FROM public.profiles WHERE id = auth.uid() AND account_status = 'active';
  IF NOT FOUND OR v_reviewer.role NOT IN ('teacher', 'super_admin') THEN
    RAISE EXCEPTION 'Hanya akaun guru aktif atau Super Admin boleh membuat semakan dan perakuan.';
  END IF;

  SELECT * INTO v_rec FROM public.reading_records WHERE id = p_record_id FOR UPDATE;
  IF NOT FOUND OR v_rec.deleted_at IS NOT NULL THEN
    RAISE EXCEPTION 'Rekod bacaan tidak dijumpai.';
  END IF;

  SELECT * INTO v_book FROM public.reading_books WHERE id = v_rec.reading_book_id;
  IF NOT public.teacher_can_access_student(v_book.student_id) THEN
    RAISE EXCEPTION 'Anda tidak mempunyai kebenaran teacher_access bagi pelajar ini.';
  END IF;

  INSERT INTO public.record_reviews (
    reading_record_id, reviewer_id, decision, comment, reviewer_name_snapshot
  )
  VALUES (
    p_record_id, auth.uid(), p_decision, p_comment, v_reviewer.full_name
  )
  RETURNING * INTO v_review;

  UPDATE public.reading_records
  SET status = p_decision
  WHERE id = p_record_id;

  INSERT INTO public.record_status_history (reading_record_id, previous_status, new_status, changed_by, reason)
  VALUES (p_record_id, v_rec.status, p_decision, auth.uid(), p_comment);

  INSERT INTO public.audit_logs (actor_id, action, entity_type, entity_id, metadata)
  VALUES (
    auth.uid(),
    'record_reviewed',
    'reading_records',
    p_record_id,
    jsonb_build_object('decision', p_decision, 'student_id', v_book.student_id)
  );

  RETURN v_review;
END;
$$;

-- 7. RPC: reopen_approved_record (Super Admin sahaja, diaudit penuh)
CREATE OR REPLACE FUNCTION public.reopen_approved_record(
  p_record_id UUID,
  p_reason TEXT
)
RETURNS public.reading_records
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_rec public.reading_records;
BEGIN
  IF NOT public.is_super_admin() THEN
    RAISE EXCEPTION 'Hanya Super Admin boleh membuka semula rekod yang telah disahkan.';
  END IF;

  IF p_reason IS NULL OR char_length(trim(p_reason)) < 5 THEN
    RAISE EXCEPTION 'Sebab rasmi pembukaan semula mesti dinyatakan.';
  END IF;

  SELECT * INTO v_rec FROM public.reading_records WHERE id = p_record_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Rekod bacaan tidak dijumpai.';
  END IF;

  UPDATE public.reading_records
  SET status = 'revision_requested'
  WHERE id = p_record_id
  RETURNING * INTO v_rec;

  INSERT INTO public.record_status_history (reading_record_id, previous_status, new_status, changed_by, reason)
  VALUES (p_record_id, 'approved', 'revision_requested', auth.uid(), p_reason);

  INSERT INTO public.audit_logs (actor_id, action, entity_type, entity_id, metadata)
  VALUES (auth.uid(), 'reopen_approved_record', 'reading_records', p_record_id, jsonb_build_object('reason', p_reason));

  RETURN v_rec;
END;
$$;

-- 8. RPC: get_book_summary (ringkasan statistik sebenar bagi dashboard)
CREATE OR REPLACE FUNCTION public.get_book_summary(p_book_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_book public.reading_books;
  v_result JSONB;
BEGIN
  SELECT * INTO v_book FROM public.reading_books WHERE id = p_book_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Buku rekod tidak dijumpai.';
  END IF;

  IF NOT (
    (v_book.student_id = auth.uid() AND public.current_user_role() = 'student')
    OR public.teacher_can_access_student(v_book.student_id)
  ) THEN
    RAISE EXCEPTION 'Akses tidak dibenarkan kepada ringkasan buku ini.';
  END IF;

  SELECT jsonb_build_object(
    'book_id', v_book.id,
    'capacity', v_book.capacity,
    'total_records', COUNT(*) FILTER (WHERE deleted_at IS NULL),
    'draft_count', COUNT(*) FILTER (WHERE deleted_at IS NULL AND status = 'draft'),
    'submitted_count', COUNT(*) FILTER (WHERE deleted_at IS NULL AND status = 'submitted'),
    'in_review_count', COUNT(*) FILTER (WHERE deleted_at IS NULL AND status = 'in_review'),
    'revision_requested_count', COUNT(*) FILTER (WHERE deleted_at IS NULL AND status = 'revision_requested'),
    'approved_count', COUNT(*) FILTER (WHERE deleted_at IS NULL AND status = 'approved'),
    'rejected_count', COUNT(*) FILTER (WHERE deleted_at IS NULL AND status = 'rejected'),
    'remaining_capacity', GREATEST(0, v_book.capacity - COUNT(*) FILTER (WHERE deleted_at IS NULL))
  )
  INTO v_result
  FROM public.reading_records
  WHERE reading_book_id = p_book_id;

  RETURN v_result;
END;
$$;

-- 9. Sekat akses PUBLIC & anon pada semua RPC SECURITY DEFINER (Checklist Keselamatan Supabase)
REVOKE ALL ON FUNCTION public.create_reading_record(UUID, DATE, UUID, TEXT, TEXT, TEXT) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.create_reading_record(UUID, DATE, UUID, TEXT, TEXT, TEXT) TO authenticated;

REVOKE ALL ON FUNCTION public.submit_reading_record(UUID) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.submit_reading_record(UUID) TO authenticated;

REVOKE ALL ON FUNCTION public.review_reading_record(UUID, TEXT, TEXT) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.review_reading_record(UUID, TEXT, TEXT) TO authenticated;

REVOKE ALL ON FUNCTION public.reopen_approved_record(UUID, TEXT) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.reopen_approved_record(UUID, TEXT) TO authenticated;

REVOKE ALL ON FUNCTION public.get_book_summary(UUID) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_book_summary(UUID) TO authenticated;


-- ============================================================================
-- BACAANKU â€“ MRSM Kuantan
-- Seed Data Rujukan Rasmi (Tahun Akademik 2027, 30 Kelas, 17 Tema Disahkan)
-- PENTING: Tiada kata laluan lalai atau akaun palsu dimasukkan di sini.
-- ============================================================================

-- 1. Tetapan asas sistem bukan rahsia
INSERT INTO public.system_settings (key, value)
VALUES
  ('institution_name', '"MAKTAB RENDAH SAINS MARA KUANTAN"'::jsonb),
  ('unit_name', '"UNIT BAHASA MELAYU MRSM KUANTAN"'::jsonb),
  ('max_records_per_semester', '500'::jsonb),
  ('max_attachment_size_bytes', '104857600'::jsonb),
  ('allowed_attachment_mime_types', '["image/jpeg", "application/pdf"]'::jsonb),
  ('default_teacher_access_scope', '"all_students"'::jsonb)
ON CONFLICT (key) DO UPDATE
SET value = EXCLUDED.value, updated_at = NOW();

-- 2. Tahun Akademik 2027 + Semester 1 & Semester 2 (tarikh boleh diubah melalui Date Picker oleh Super Admin)
INSERT INTO public.academic_years (label, start_date, end_date, is_active)
VALUES ('2027', DATE '2027-01-01', DATE '2027-12-31', TRUE)
ON CONFLICT (label) DO NOTHING;

DO $$
DECLARE
  v_year_id UUID;
  v_form SMALLINT;
  v_stream TEXT;
  v_streams TEXT[] := ARRAY['Amanah', 'Bestari', 'Cemerlang', 'Dinamik', 'Efisyen', 'Fasih'];
BEGIN
  SELECT id INTO v_year_id FROM public.academic_years WHERE label = '2027';

  INSERT INTO public.semesters (academic_year_id, semester_number, name, start_date, end_date, is_active)
  VALUES
    (v_year_id, 1, 'Semester 1', DATE '2027-01-04', DATE '2027-06-30', TRUE),
    (v_year_id, 2, 'Semester 2', DATE '2027-07-01', DATE '2027-12-15', FALSE)
  ON CONFLICT (academic_year_id, semester_number) DO NOTHING;

  -- 3. 30 Kelas rasmi MRSM Kuantan bagi Tahun 2027 (Tingkatan 1â€“5 Ã— 6 aliran kelas)
  FOR v_form IN 1..5 LOOP
    FOREACH v_stream IN ARRAY v_streams LOOP
      INSERT INTO public.classes (name, form_level, academic_year_id, is_active)
      VALUES (v_form::text || ' ' || v_stream, v_form, v_year_id, TRUE)
      ON CONFLICT DO NOTHING;
    END LOOP;
  END LOOP;
END $$;

-- 4. Senarai Tema DSKP KSSM yang disahkan oleh pemilik projek MRSM Kuantan (17 tema)
INSERT INTO public.themes (sequence_no, name, applicable_form_levels, is_active)
VALUES
  (1, 'Kebersihan dan Kesihatan', ARRAY[1,2,3,4,5]::smallint[], TRUE),
  (2, 'Sukan dan Rekreasi', ARRAY[1,2,3,4,5]::smallint[], TRUE),
  (3, 'Kerjaya', ARRAY[1,2,3,4,5]::smallint[], TRUE),
  (4, 'Perpaduan', ARRAY[1,2,3,4,5]::smallint[], TRUE),
  (5, 'Jati Diri dan Kewarganegaraan', ARRAY[1,2,3,4,5]::smallint[], TRUE),
  (6, 'Alam Sekitar dan Teknologi Hijau', ARRAY[1,2,3,4,5]::smallint[], TRUE),
  (7, 'Sains, Teknologi dan Inovasi', ARRAY[1,2,3,4,5]::smallint[], TRUE),
  (8, 'Bahasa, Kebudayaan dan Kesusasteraan', ARRAY[1,2,3,4,5]::smallint[], TRUE),
  (9, 'Pelancongan', ARRAY[1,2,3,4,5]::smallint[], TRUE),
  (10, 'Ekonomi dan Pengurusan Kewangan', ARRAY[1,2,3,4,5]::smallint[], TRUE),
  (11, 'Pertanian, Penternakan dan Perikanan', ARRAY[1,2,3,4,5]::smallint[], TRUE),
  (12, 'Keselamatan', ARRAY[1,2,3,4,5]::smallint[], TRUE),
  (13, 'Perindustrian', ARRAY[1,2,3,4,5]::smallint[], TRUE),
  (14, 'Pendidikan', ARRAY[1,2,3,4,5]::smallint[], TRUE),
  (15, 'Integriti', ARRAY[1,2,3,4,5]::smallint[], TRUE),
  (16, 'Sejarah dan Warisan', ARRAY[1,2,3,4,5]::smallint[], TRUE),
  (17, 'Pentadbiran dan Politik', ARRAY[1,2,3,4,5]::smallint[], TRUE)
ON CONFLICT DO NOTHING;

