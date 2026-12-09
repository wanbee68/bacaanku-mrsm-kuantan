-- ============================================================================
-- BACAANKU – MRSM Kuantan
-- Skrip Senarai Semak Ujian RLS & Integriti Pangkalan Data (12 Kes Wajib)
-- Rujukan: docs/BACAANKU_DATABASE_SCHEMA.md Seksyen 10
-- Jalankan pada projek Supabase staging/test selepas migrations 0001–0005 & seed.
-- ============================================================================

-- 1. Sahkan RLS diaktifkan pada semua 17 jadual rasmi
SELECT tablename, rowsecurity
FROM pg_tables
WHERE schemaname = 'public'
  AND tablename IN (
    'academic_years', 'semesters', 'classes', 'profiles', 'themes',
    'student_enrollments', 'reading_books', 'reading_records',
    'reading_focus', 'reading_focus_items', 'vocabulary_items',
    'reading_attachments', 'teacher_access', 'record_reviews',
    'record_status_history', 'audit_logs', 'system_settings'
  )
ORDER BY tablename;

-- 2. Sahkan seed rujukan: Tahun 2027 (2 semester), 30 kelas, 17 tema disahkan
SELECT 'academic_years_2027' AS check_item, COUNT(*) AS total FROM public.academic_years WHERE label = '2027'
UNION ALL
SELECT 'semesters_2027', COUNT(*) FROM public.semesters s JOIN public.academic_years y ON y.id = s.academic_year_id WHERE y.label = '2027'
UNION ALL
SELECT 'classes_2027_expected_30', COUNT(*) FROM public.classes c JOIN public.academic_years y ON y.id = c.academic_year_id WHERE y.label = '2027'
UNION ALL
SELECT 'themes_active_expected_17', COUNT(*) FROM public.themes WHERE is_active = TRUE;

-- 3. Sahkan bucket reading-evidence adalah PRIVATE (public = false), had 100 MB, MIME JPEG & PDF sahaja
SELECT id, public, file_size_limit, allowed_mime_types
FROM storage.buckets
WHERE id = 'reading-evidence';

-- 4. Senarai kes ujian manual dengan JWT 3 peranan (Pelajar A, Pelajar B, Guru tanpa akses, Guru dengan teacher_access, Super Admin):
--    [ ] Pelajar A tidak boleh SELECT/UPDATE reading_records milik Pelajar B
--    [ ] Pelajar A gagal UPDATE profiles.role = 'super_admin' (disekat trigger prevent_profile_privilege_escalation)
--    [ ] Pelajar A gagal memanggil review_reading_record(...)
--    [ ] Guru tanpa rekod teacher_access aktif gagal SELECT profil/rekod pelajar
--    [ ] Guru dengan teacher_access (scope_type='all_students' / 'class' / 'student') berjaya review_reading_record(...)
--    [ ] Dua panggilan serentak create_reading_record(...) tidak pernah menghasilkan sequence_no sama
--    [ ] Rekod ke-101 dalam satu reading_book ditolak oleh create_reading_record(...)
--    [ ] Semester 1 dan Semester 2 diasingkan dalam reading_books berbeza
--    [ ] Akaun dengan account_status = 'suspended' gagal melepasi fungsi current_user_role()
