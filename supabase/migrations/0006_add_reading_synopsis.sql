-- ============================================================================
-- BACAANKU – MRSM Kuantan
-- Migration 0006: Tambah lajur `synopsis` (Ringkasan Bahan Bacaan 80–150 patah perkataan)
-- pada jadual `public.reading_records`.
-- Selamat dijalankan berulang kali (idempotent, tiada kehilangan data).
-- ============================================================================

ALTER TABLE public.reading_records
  ADD COLUMN IF NOT EXISTS synopsis TEXT NOT NULL DEFAULT '';

COMMENT ON COLUMN public.reading_records.synopsis IS
  'Sinopsis atau ringkasan bahan bacaan oleh pelajar (sasaran 80 hingga 150 patah perkataan).';
