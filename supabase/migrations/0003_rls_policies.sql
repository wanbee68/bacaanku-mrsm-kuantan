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
    AND capacity <= 100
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
  FOR SELECT USING (auth.role() = 'authenticated' OR public.is_super_admin());
DROP POLICY IF EXISTS settings_admin_all ON public.system_settings;
CREATE POLICY settings_admin_all ON public.system_settings
  FOR ALL USING (public.is_super_admin()) WITH CHECK (public.is_super_admin());

