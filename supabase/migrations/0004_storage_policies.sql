-- ============================================================================
-- BACAANKU – MRSM Kuantan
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
