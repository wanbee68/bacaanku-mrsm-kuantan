-- ============================================================================
-- BACAANKU – MRSM Kuantan
-- Migration 0007: Naik taraf kapasiti rekod bacaan daripada 100 kepada 500
--                 rekod bagi setiap pelajar bagi setiap semester (Pilihan A).
-- 100% SELAMAT & IDEMPOTENT: Tiada data, akaun, rekod atau lampiran dipadam.
-- ============================================================================

-- 1. Longgarkan had CHECK & ubah nilai lalai capacity pada public.reading_books (1..500)
ALTER TABLE public.reading_books
  DROP CONSTRAINT IF EXISTS reading_books_capacity_check;

ALTER TABLE public.reading_books
  ALTER COLUMN capacity SET DEFAULT 500;

ALTER TABLE public.reading_books
  ADD CONSTRAINT reading_books_capacity_check CHECK (capacity BETWEEN 1 AND 500);

-- Naik taraf buku rekod sedia ada yang masih berkapasiti < 500
UPDATE public.reading_books
SET capacity = 500, updated_at = NOW()
WHERE capacity < 500;

-- 2. Longgarkan had CHECK sequence_no pada public.reading_records (1..500)
ALTER TABLE public.reading_records
  DROP CONSTRAINT IF EXISTS reading_records_sequence_no_check;

ALTER TABLE public.reading_records
  ADD CONSTRAINT reading_records_sequence_no_check CHECK (sequence_no BETWEEN 1 AND 500);

-- 3. Kemas kini polisi RLS books_student_insert agar membenarkan capacity <= 500
DROP POLICY IF EXISTS books_student_insert ON public.reading_books;
CREATE POLICY books_student_insert ON public.reading_books
  FOR INSERT WITH CHECK (
    student_id = auth.uid()
    AND public.current_user_role() = 'student'
    AND capacity <= 500
  );

-- 4. Kemas kini trigger pendaftaran pelajar supaya buku baharu dicipta dengan kapasiti 500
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

-- 5. Kemas kini RPC create_reading_record dengan had urutan maksimum 500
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

REVOKE EXECUTE ON FUNCTION public.create_reading_record(UUID, DATE, UUID, TEXT, TEXT, TEXT) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.create_reading_record(UUID, DATE, UUID, TEXT, TEXT, TEXT) TO authenticated;

-- 6. Kemas kini tetapan sistem max_records_per_semester = 500
INSERT INTO public.system_settings (key, value)
VALUES ('max_records_per_semester', '500'::jsonb)
ON CONFLICT (key) DO UPDATE
SET value = EXCLUDED.value, updated_at = NOW();

NOTIFY pgrst, 'reload schema';
