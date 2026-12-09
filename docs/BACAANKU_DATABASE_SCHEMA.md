# BACAANKU_DATABASE_SCHEMA.md
# SPESIFIKASI PANGKALAN DATA
## BACAANKU – MRSM Kuantan

**Versi:** 1.0  
**Enjin disyorkan:** Supabase PostgreSQL  
**Rujukan utama:** `BACAANKU_MASTER_SPECIFICATION.md`

---

## 1. Prinsip reka bentuk data

1. PostgreSQL ialah sumber data utama.
2. Semua rekod mempunyai primary key UUID kecuali nombor urutan yang khusus untuk paparan buku.
3. Data profil aplikasi diasingkan daripada jadual autentikasi penyedia.
4. Semua jadual sensitif mesti dilindungi RLS.
5. Lampiran disimpan dalam Supabase Storage; pangkalan data menyimpan metadata, bukan binary fail.
6. Rekod semester dikaitkan dengan `academic_years` dan `semesters`.
7. Setiap pelajar mempunyai satu `reading_book` bagi satu semester/tahun.
8. Maksimum 100 rekod aktif bagi satu buku.
9. Rekod yang telah dihantar/disahkan mempunyai sejarah status yang tidak boleh dipadam secara senyap.
10. Nama tema tidak direka. Seed tema hanya selepas senarai rasmi dibekalkan.

## 2. ERD konseptual

```mermaid
erDiagram
  AUTH_USERS ||--|| PROFILES : has
  CLASSES ||--o{ STUDENT_ENROLLMENTS : contains
  PROFILES ||--o{ STUDENT_ENROLLMENTS : enrolled
  ACADEMIC_YEARS ||--o{ SEMESTERS : contains
  ACADEMIC_YEARS ||--o{ READING_BOOKS : groups
  SEMESTERS ||--o{ READING_BOOKS : defines
  PROFILES ||--o{ READING_BOOKS : owns
  READING_BOOKS ||--o{ READING_RECORDS : contains
  THEMES ||--o{ READING_RECORDS : classifies
  READING_RECORDS ||--o{ READING_FOCUS : has
  READING_RECORDS ||--o{ VOCABULARY_ITEMS : has
  READING_RECORDS ||--o{ READING_ATTACHMENTS : has
  PROFILES ||--o{ TEACHER_ACCESS : teacher
  PROFILES ||--o{ TEACHER_ACCESS : student
  READING_RECORDS ||--o{ RECORD_REVIEWS : reviewed
  PROFILES ||--o{ RECORD_REVIEWS : reviewer
  READING_RECORDS ||--o{ RECORD_STATUS_HISTORY : history
  PROFILES ||--o{ AUDIT_LOGS : actor
```

`AUTH_USERS` merujuk kepada `auth.users` Supabase; jangan cipta jadual auth_users sendiri.

## 3. Jadual dan medan

### 3.1 `profiles`

Satu baris bagi setiap pengguna aplikasi.

| Medan | Jenis | Peraturan |
|---|---|---|
| id | uuid | PK, sama dengan `auth.users.id` |
| role | text/enum | `student`, `teacher`, `super_admin` |
| full_name | text | wajib |
| username | citext/text | unik, wajib untuk pelajar |
| email | text | pilihan mengikut kaedah login |
| class_id | uuid | FK classes, pelajar |
| form_level | smallint | 1–5 untuk pelajar |
| account_status | text | `pending`, `active`, `suspended` |
| created_at | timestamptz | default now |
| updated_at | timestamptz | auto-update |

Nota:
- Jangan benarkan pengguna mengubah `role` sendiri.
- Jangan simpan password dalam `profiles`.
- Username unik tanpa mengira huruf besar/kecil. Gunakan `citext` atau unique index pada `lower(username)`.
- Guru tidak memerlukan `class_id` sebagai kelas pelajar; hubungan akses diurus melalui jadual akses.

### 3.2 `classes`

| Medan | Jenis | Peraturan |
|---|---|---|
| id | uuid | PK |
| name | text | contoh nama kelas |
| form_level | smallint | 1–5 |
| academic_year_id | uuid | FK |
| is_active | boolean | default true |
| created_at | timestamptz | default now |

Kelas mesti unik mengikut tahun akademik dan tingkatan.

### 3.3 `academic_years`

| Medan | Jenis |
|---|---|
| id | uuid PK |
| label | text unique |
| start_date | date |
| end_date | date |
| is_active | boolean |
| created_at | timestamptz |

### 3.4 `semesters`

| Medan | Jenis |
|---|---|
| id | uuid PK |
| academic_year_id | uuid FK |
| semester_number | smallint (1 atau 2) |
| name | text |
| start_date | date |
| end_date | date |
| is_active | boolean |
| created_at | timestamptz |

Unique constraint: `(academic_year_id, semester_number)`.

### 3.5 `themes`

| Medan | Jenis |
|---|---|
| id | uuid PK |
| curriculum_code | text nullable |
| sequence_no | smallint |
| name | text |
| description | text nullable |
| applicable_form_levels | smallint[] nullable |
| is_active | boolean |
| effective_from | date nullable |
| effective_to | date nullable |
| created_at | timestamptz |

Peraturan:
- Sistem menyokong 18 tema bagi set yang ditetapkan.
- Nama tema mesti dimasukkan daripada senarai rasmi yang disahkan.
- Jangan seed nama tema rekaan.
- Rekod bacaan menyimpan `theme_id` dan snapshot nama tema supaya sejarah paparan kekal konsisten jika nama tema kemudian dikemas kini.

### 3.6 `student_enrollments`

Menyimpan sejarah kelas pelajar.

| Medan | Jenis |
|---|---|
| id | uuid PK |
| student_id | uuid FK profiles |
| class_id | uuid FK classes |
| academic_year_id | uuid FK academic_years |
| effective_from | date |
| effective_to | date nullable |
| is_current | boolean |

Elakkan bergantung pada `profiles.class_id` sahaja untuk sejarah kelas tahun terdahulu. Jadual enrollment ialah sumber sejarah.

### 3.7 `reading_books`

Satu buku bagi pelajar untuk satu semester.

| Medan | Jenis | Peraturan |
|---|---|---|
| id | uuid PK |
| student_id | uuid FK profiles |
| academic_year_id | uuid FK academic_years |
| semester_id | uuid FK semesters |
| capacity | smallint | default 100; had maksimum 100 |
| status | text | `active`, `archived`, `closed` |
| created_at | timestamptz |
| updated_at | timestamptz |

Unique constraint: `(student_id, academic_year_id, semester_id)`.

Pastikan `semester_id` benar-benar milik `academic_year_id` yang sama. Laksanakan melalui FK komposit atau trigger/constraint yang sesuai.

### 3.8 `reading_records`

| Medan | Jenis | Peraturan |
|---|---|---|
| id | uuid PK |
| reading_book_id | uuid FK reading_books |
| sequence_no | smallint | 1–100 |
| reading_date | date | wajib apabila dihantar |
| theme_id | uuid FK themes |
| theme_name_snapshot | text | snapshot nama tema |
| material_title | text | tajuk bahan |
| source_type | text | kategori sumber |
| source_other | text nullable | jika `other` |
| status | text | status workflow |
| submitted_at | timestamptz nullable |
| created_at | timestamptz |
| updated_at | timestamptz |
| deleted_at | timestamptz nullable |

Unique constraint: `(reading_book_id, sequence_no)`.

Status yang dibenarkan:
- `draft`
- `submitted`
- `in_review`
- `revision_requested`
- `approved`
- `rejected`

Gunakan soft delete untuk rekod yang telah wujud dalam aliran kerja. Jangan hard-delete rekod yang mempunyai sejarah semakan.

**Kawalan kapasiti:** jangan bergantung pada validasi frontend. Gunakan transaksi/trigger atau RPC server-side yang mengunci buku (`SELECT ... FOR UPDATE`) sebelum memperuntukkan `sequence_no`. Pastikan bilangan rekod aktif tidak melebihi 100 dan nombor urutan tidak bertindih.

### 3.9 `reading_focus`

Menyimpan Fokus 1 dan Fokus 2.

| Medan | Jenis |
|---|---|
| id | uuid PK |
| reading_record_id | uuid FK |
| focus_number | smallint (1 atau 2) |
| focus_title | text |
| created_at | timestamptz |
| updated_at | timestamptz |

Unique constraint: `(reading_record_id, focus_number)`.

Isi penting disimpan dalam jadual `reading_focus_items`:

| Medan | Jenis |
|---|---|
| id | uuid PK |
| focus_id | uuid FK reading_focus |
| item_number | smallint (1–5) |
| content | text |
| created_at | timestamptz |

Unique constraint: `(focus_id, item_number)`.

Ini mengekalkan susunan lima isi setiap fokus dan memudahkan validasi.

### 3.10 `vocabulary_items`

| Medan | Jenis |
|---|---|
| id | uuid PK |
| reading_record_id | uuid FK |
| item_number | smallint (1–5) |
| word_or_phrase | text |
| meaning | text |
| created_at | timestamptz |
| updated_at | timestamptz |

Unique constraint: `(reading_record_id, item_number)`. Maksimum lima item setiap rekod.

### 3.11 `reading_attachments`

| Medan | Jenis | Peraturan |
|---|---|---|
| id | uuid PK |
| reading_record_id | uuid FK |
| storage_bucket | text |
| storage_path | text unique |
| original_filename | text |
| mime_type | text |
| file_size_bytes | bigint |
| attachment_type | text |
| display_order | smallint |
| uploaded_by | uuid FK profiles |
| created_at | timestamptz |
| deleted_at | timestamptz nullable |

`attachment_type` boleh merangkumi `book_cover`, `book_page`, `newspaper`, `magazine`, `article`, `pamphlet`, `other`.

Fail disimpan dalam bucket private. Jangan simpan URL awam kekal. Jana signed URL apabila pengguna yang dibenarkan meminta pratonton/muat turun.

### 3.12 `teacher_access`

Mengawal guru yang boleh mengakses pelajar.

| Medan | Jenis |
|---|---|
| id | uuid PK |
| teacher_id | uuid FK profiles |
| student_id | uuid FK profiles nullable |
| class_id | uuid FK classes nullable |
| academic_year_id | uuid FK academic_years nullable |
| granted_by | uuid FK profiles |
| is_active | boolean |
| created_at | timestamptz |
| revoked_at | timestamptz nullable |

Dasar akses:
- Sokong pemberian akses kepada pelajar individu atau kelas.
- Super Admin boleh memberi atau menarik balik akses.
- Guru boleh mengesahkan hanya jika akses aktif wujud.
- Elakkan akses global automatik kepada semua guru.
- Jika polisi sekolah kemudian menetapkan semua guru boleh mengakses semua pelajar, ubah melalui keputusan konfigurasi yang jelas, bukan andaian kod.

### 3.13 `record_reviews`

Menyimpan setiap tindakan semakan guru.

| Medan | Jenis |
|---|---|
| id | uuid PK |
| reading_record_id | uuid FK |
| reviewer_id | uuid FK profiles |
| decision | text (`approved`, `revision_requested`, `rejected`, `in_review`) |
| comment | text nullable |
| reviewer_name_snapshot | text |
| created_at | timestamptz |

Simpan satu baris bagi setiap tindakan; jangan overwrite semakan terdahulu.

### 3.14 `record_status_history`

| Medan | Jenis |
|---|---|
| id | uuid PK |
| reading_record_id | uuid FK |
| previous_status | text nullable |
| new_status | text |
| changed_by | uuid FK profiles |
| reason | text nullable |
| created_at | timestamptz |

### 3.15 `audit_logs`

| Medan | Jenis |
|---|---|
| id | uuid PK |
| actor_id | uuid FK profiles nullable |
| action | text |
| entity_type | text |
| entity_id | uuid nullable |
| metadata | jsonb |
| created_at | timestamptz |

Jangan simpan kata laluan, token, signed URL atau maklumat rahsia dalam metadata audit.

### 3.16 `system_settings`

| Medan | Jenis |
|---|---|
| key | text PK |
| value | jsonb |
| updated_by | uuid FK profiles |
| updated_at | timestamptz |

Contoh tetapan bukan rahsia:
- Kapasiti rekod = 100.
- Had saiz fail.
- Jenis fail dibenarkan.
- Nama institusi.
- Nama unit.

Jangan simpan secret/API key dalam jadual ini.

## 4. Peraturan integriti utama

1. Satu pelajar hanya mempunyai satu buku bagi tahun dan semester yang sama.
2. Setiap buku mempunyai maksimum 100 rekod.
3. Setiap rekod mempunyai satu tema yang sah.
4. Setiap rekod mempunyai maksimum dua fokus.
5. Setiap fokus mempunyai maksimum lima isi.
6. Setiap rekod mempunyai maksimum lima kosa kata.
7. Lampiran mesti dimiliki oleh rekod yang sah.
8. Guru hanya boleh menyemak rekod jika mempunyai akses aktif.
9. Hanya guru aktif atau Super Admin boleh mengubah status pengesahan.
10. Pelajar tidak boleh mengubah rekod selepas dihantar kecuali status pembetulan atau dibuka semula.
11. Rekod yang disahkan tidak boleh dipadam secara senyap.
12. Buku semester terdahulu menjadi arkib dan kekal boleh dibaca.

## 5. RLS – matriks kebenaran

RLS wajib diaktifkan pada semua jadual aplikasi.

| Jadual | Pelajar | Guru | Super Admin |
|---|---|---|---|
| profiles | Baca/ubah medan profil dibenarkan sendiri | Baca profil yang diberi akses | Semua |
| classes | Baca kelas sendiri | Baca kelas dalam skop akses | Semua |
| themes | Baca tema aktif | Baca tema | CRUD |
| reading_books | Buku sendiri | Buku pelajar yang diberi akses | Semua |
| reading_records | Rekod sendiri mengikut status | Baca/semak dalam skop akses | Semua |
| reading_focus | Rekod sendiri | Baca dalam skop akses | Semua |
| vocabulary_items | Rekod sendiri | Baca dalam skop akses | Semua |
| reading_attachments | Lampiran sendiri | Akses dalam skop akses | Semua |
| teacher_access | Tiada | Baca akses sendiri | CRUD |
| record_reviews | Baca semakan rekod sendiri | Cipta semakan bagi rekod dalam skop | Semua |
| audit_logs | Tiada | Tiada secara umum | Baca |

Jangan melaksanakan polisi RLS berdasarkan `user_metadata` yang boleh diubah pengguna. Gunakan role yang ditetapkan server-side dan fungsi helper SQL yang selamat.

## 6. Storan fail

Cadangan bucket:
- `reading-evidence` – private.

Struktur path:
`{student_id}/{academic_year_id}/{semester_id}/{reading_record_id}/{uuid}-{safe_filename}`

Peraturan:
- Fail hanya boleh dibaca oleh pemilik rekod, guru yang diberi akses dan Super Admin.
- Muat naik disahkan melalui polisi storage/RPC yang memeriksa pemilikan dan akses.
- Had saiz fail boleh dikonfigurasi; tetapkan nilai awal selepas persetujuan pemilik projek.
- Benarkan format imej dan PDF yang ditetapkan.
- Jangan percaya extension sahaja; semak MIME type.
- Gunakan nama fail rawak untuk path storan.
- Sediakan pemadaman fail apabila lampiran dipadam, tertakluk pada audit dan retention policy.

## 7. Migration dan seed

Semua perubahan skema mesti dibuat melalui fail SQL migration dalam Git.

Contoh struktur:
```text
supabase/
  migrations/
    0001_initial_schema.sql
    0002_indexes_and_constraints.sql
    0003_rls_policies.sql
    0004_storage_policies.sql
    0005_functions_and_triggers.sql
  seed/
    reference_data.sql
```

Seed:
- Seed peranan dan tetapan asas yang tidak sensitif.
- Seed tahun/semester hanya selepas nilai sebenar diputuskan.
- Jangan seed nama 18 tema sehingga senarai rasmi diberikan.
- Jangan seed akaun guru/pelajar dengan password lalai.

## 8. Indeks disyorkan

Indeks sekurang-kurangnya:
- `profiles(username)` unique case-insensitive.
- `profiles(role, account_status)`.
- `student_enrollments(student_id, academic_year_id)`.
- `reading_books(student_id, academic_year_id, semester_id)` unique.
- `reading_records(reading_book_id, sequence_no)` unique.
- `reading_records(status, submitted_at)`.
- `reading_records(theme_id)`.
- `reading_attachments(reading_record_id, display_order)`.
- `teacher_access(teacher_id, student_id, is_active)`.
- `record_reviews(reading_record_id, created_at)`.
- `audit_logs(actor_id, created_at)`.

## 9. Fungsi/RPC server-side yang dicadangkan

Bina fungsi transaksi untuk:
- `create_reading_record(book_id, ...)` – sahkan pemilik, status buku dan kapasiti; peruntukkan nombor urutan secara selamat.
- `submit_reading_record(record_id)` – sahkan medan wajib dan lampiran mengikut polisi sebelum penghantaran.
- `review_reading_record(record_id, decision, comment)` – sahkan peranan/akses guru, tulis review dan status history dalam satu transaksi.
- `reopen_approved_record(record_id, reason)` – tindakan terhad kepada Super Admin atau peranan yang diberi kuasa, dengan audit.
- `get_book_summary(book_id)` – ringkasan untuk dashboard, dengan semakan akses.

Nama dan tandatangan akhir fungsi boleh disesuaikan oleh pembangun, tetapi semakan keselamatan mesti berlaku di server/database.

## 10. Ujian pangkalan data wajib

- Pelajar A tidak boleh membaca rekod Pelajar B.
- Pelajar tidak boleh mengubah role sendiri.
- Pelajar tidak boleh meluluskan rekod.
- Guru tanpa akses tidak boleh membuka rekod atau lampiran.
- Guru dengan akses boleh menyemak dan menyimpan ulasan.
- Dua permintaan serentak tidak boleh menghasilkan nombor urutan sama.
- Buku tidak boleh melebihi 100 rekod.
- Semester 1 dan Semester 2 tidak bercampur.
- Rekod lama kekal selepas semester ditutup.
- Lampiran private tidak boleh dicapai menggunakan URL tanpa kebenaran.
- Perubahan status menghasilkan audit/history.
- Akaun suspended tidak boleh menggunakan aplikasi.

**Arahan kepada Antigravity:** Bentangkan ERD dan migration plan dahulu. Jangan jalankan migration production sebelum disemak. Semua polisi RLS mesti diuji dengan sekurang-kurangnya satu akaun bagi setiap peranan.
