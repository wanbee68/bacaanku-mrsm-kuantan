# BACAANKU – Sistem Rekod Bacaan Digital MRSM Kuantan

**Tagline:** Amalan Membaca, Nadi Ilmu  
**Pemilik Sistem:** Unit Bahasa Melayu, Maktab Rendah Sains MARA Kuantan  
**Kapasiti:** 100 rekod bacaan bagi setiap pelajar bagi setiap semester (Semester 1 & Semester 2 + arkib)

---

## Status Semasa: Fasa 1 (Asas Sistem & Templat Buku Rekod)

Fasa 1 menyediakan struktur aplikasi produksi menggunakan **React + TypeScript + Tailwind CSS (Vite)** yang bersedia untuk integrasi **Supabase** (PostgreSQL, Auth, Storage, RLS) dalam Fasa 2 hingga Fasa 6:

- Identiti visual **Konsep A – Emerald Academic** (Hijau Zamrud, Biru Navy, Emas, Putih) khusus untuk MRSM Kuantan.
- Slot logo rasmi **MARA** dan **MRSM** tanpa ilustrasi tiruan (`public/assets/logo-mara.png` & `public/assets/logo-mrsm.png`).
- **Kulit Utama Buku Rekod Digital** (`BookCoverPage`).
- **Tiga Template Halaman Asal** yang interaktif sepenuhnya:
  1. **Daftar Kandungan** (`TableOfContentsPage`) – tepat 5 lajur (`Bil.`, `Tarikh`, `Tema`, `Tajuk Bahan`, `M/S`), kapasiti 1–100 rekod per semester.
  2. **Rekod Bacaan** (`ReadingRecordPage`) – Bahagian A (Maklumat Bahan), Bahagian B (Fokus 1 & Fokus 2, masing-masing 5 isi penting), Bahagian C (Jadual 5 kosa kata sukar & maksud), serta Ruang Perakuan Digital Guru (baca sahaja bagi pelajar).
  3. **Lampiran Bahan Bacaan** (`ReadingAttachmentPage`) – terikat kepada nombor rekod (`#001`–`#100`), sokongan pratonton imej/PDF, susun semula, tukar dan padam.
- Navigasi responsif (telefon, tablet, komputer) untuk **Pelajar**, **Guru**, dan **Super Admin**.
- Kontrak jenis TypeScript penuh bagi kesemua **17 jadual Supabase** (`src/types/database.ts`), klien Supabase (`src/lib/supabase.ts`), dan lapisan servis (`src/services/`).

> **Nota Integriti Fasa 1:** Tiada `localStorage` digunakan sebagai pangkalan data, tiada simulasi login palsu, dan tiada angka statistik demo rekaan pada modul Fasa 2–6.

---

## Arahan Menjalankan Projek

```powershell
cd C:\Users\buana\.gemini\antigravity\scratch\bacaanku
npm install
npm run dev
```

Semakan jenis TypeScript dan binaan produksi:

```powershell
npm run typecheck
npm run build
```

## Logo Rasmi MARA & MRSM

Letakkan fail logo rasmi yang dibekalkan oleh pihak sekolah di:
- `public/assets/logo-mara.png`
- `public/assets/logo-mrsm.png`
