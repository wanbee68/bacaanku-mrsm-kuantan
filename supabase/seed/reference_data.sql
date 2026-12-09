-- ============================================================================
-- BACAANKU – MRSM Kuantan
-- Seed Data Rujukan Rasmi (Tahun Akademik 2027, 30 Kelas, 17 Tema Disahkan)
-- PENTING: Tiada kata laluan lalai atau akaun palsu dimasukkan di sini.
-- ============================================================================

-- 1. Tetapan asas sistem bukan rahsia
INSERT INTO public.system_settings (key, value)
VALUES
  ('institution_name', '"MAKTAB RENDAH SAINS MARA KUANTAN"'::jsonb),
  ('unit_name', '"UNIT BAHASA MELAYU MRSM KUANTAN"'::jsonb),
  ('max_records_per_semester', '100'::jsonb),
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

  -- 3. 30 Kelas rasmi MRSM Kuantan bagi Tahun 2027 (Tingkatan 1–5 × 6 aliran kelas)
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
