-- ============================================================================
-- BACAANKU – MRSM Kuantan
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
  VALUES (NEW.id, 'student', v_full_name, v_username, NEW.email, v_class_id, v_form_level, 'pending')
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
      VALUES (NEW.id, v_year_id, v_semester_id, 100, 'active')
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

-- 4. RPC: create_reading_record (kunci buku FOR UPDATE, had keras 100, urutan selamat)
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

  IF v_next_seq > 100 THEN
    RAISE EXCEPTION 'Nombor urutan maksimum 100 bagi buku ini telah dipenuhi.';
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
