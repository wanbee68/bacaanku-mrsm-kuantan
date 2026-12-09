-- ============================================================================
-- BACAANKU – MRSM Kuantan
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
