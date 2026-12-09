# Panduan Konfigurasi Supabase & Penerbitan Netlify – BACAANKU MRSM Kuantan

## 1. Menjalankan SQL Migrations pada Projek Supabase

1. Cipta projek baharu di [Supabase Dashboard](https://supabase.com/dashboard).
2. Buka **SQL Editor** dan jalankan fail migration mengikut urutan tepat:
   1. `supabase/migrations/0001_initial_schema.sql`
   2. `supabase/migrations/0002_indexes_and_constraints.sql`
   3. `supabase/migrations/0003_rls_policies.sql`
   4. `supabase/migrations/0004_storage_policies.sql`
   5. `supabase/migrations/0005_functions_and_triggers.sql`
3. Jalankan `supabase/seed/reference_data.sql` untuk memasukkan Tahun Akademik **2027** (Semester 1 & 2), **30 kelas** MRSM Kuantan (Tingkatan 1–5 × Amanah/Bestari/Cemerlang/Dinamik/Efisyen/Fasih), **17 tema DSKP rasmi**, serta tetapan sistem asas.

## 2. Konfigurasi Supabase Auth (Akses Dinamik Username & Kata Laluan Pelajar)

- Di **Authentication → Providers → Email**:
  - Aktifkan Email/Password sign-in.
  - Bagi pendaftaran pelajar yang menggunakan *username dinamik* (dipetakan ke domain dalaman `@pelajar.bacaanku.mrsmkuantan.edu.my`), nyahaktifkan *Confirm email* kerana pengaktifan akaun dikawal melalui `profiles.account_status` oleh Super Admin.
- **Mewujudkan Akaun Super Admin Pertama (Bootstrap Selamat):**
  1. Cipta pengguna pertama melalui **Supabase Dashboard → Authentication → Users → Add User** dengan e-mel rasmi pentadbir dan kata laluan kuat.
  2. Jalankan SQL berikut dalam SQL Editor (gantikan `<USER_UUID>` dengan UUID pengguna tersebut):
     ```sql
     UPDATE public.profiles
     SET role = 'super_admin', account_status = 'active', full_name = 'Super Admin Unit BM MRSM Kuantan'
     WHERE id = '<USER_UUID>';
     ```

## 3. Nota Had 100 MB Storage Supabase
- `0004_storage_policies.sql` menetapkan had **100 MB** (`104857600` bytes) dan jenis fail `image/jpeg` + `application/pdf`.
- Pastikan pelan projek Supabase anda menyokong had saiz fail 100 MB (Supabase Pro; jika menggunakan Free Tier, laraskan had dalam Dashboard → Storage → Settings kepada ≤ 50 MB).

## 4. Pemboleh Ubah Persekitaran Netlify (`netlify.toml` sudah tersedia)
Di **Netlify → Site configuration → Environment variables**, masukkan:
- `VITE_SUPABASE_URL` = Project URL Supabase anda
- `VITE_SUPABASE_ANON_KEY` = `anon` / `publishable` key Supabase anda *(JANGAN masukkan `service_role` key)*
