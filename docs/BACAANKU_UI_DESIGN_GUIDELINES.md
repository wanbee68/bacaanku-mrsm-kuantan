# BACAANKU_UI_DESIGN_GUIDELINES.md
# PANDUAN REKA BENTUK ANTARA MUKA
## BACAANKU – Sistem Rekod Bacaan Digital MRSM Kuantan

**Versi:** 1.0  
**Rujukan:** `BACAANKU_MASTER_SPECIFICATION.md` dan `BACAANKU_DATABASE_SCHEMA.md`

---

## 1. Matlamat reka bentuk

Antara muka BACAANKU mesti:
- Mengekalkan rupa dan susunan buku rekod rujukan yang diberikan.
- Menjadikan tulisan tangan sebagai medan input digital.
- Mudah digunakan oleh pelajar melalui telefon.
- Selesa untuk semakan guru pada komputer dan tablet.
- Profesional, kemas dan konsisten.
- Mengutamakan kandungan buku rekod berbanding hiasan dashboard.

Jangan mereka semula struktur tiga halaman asal. Penambahbaikan visual boleh dibuat pada warna, tipografi, kemasan, ikon dan interaksi, tetapi kedudukan serta hierarki medan asal mesti dikekalkan.

## 2. Identiti visual

### 2.1 Palet warna

Cadangan token:
- Emerald: `#087A55`
- Deep Emerald: `#064B3B`
- Navy: `#102A43`
- Gold: `#D6A63A`
- Turquoise: `#20B7A5`
- White: `#FFFFFF`
- Background: `#F4F7F5`
- Text primary: `#172B3A`
- Text secondary: `#657786`
- Border: `#D8E1E8`
- Success: `#21865B`
- Warning: `#B7791F`
- Danger: `#C0392B`

Gunakan warna status secara konsisten. Jangan menggunakan warna terang secara berlebihan.

### 2.2 Tipografi
- Gunakan font sans-serif yang jelas dan menyokong Bahasa Melayu.
- Cadangan: Inter atau font sistem yang setara.
- Tajuk kulit boleh menggunakan berat tebal.
- Kandungan borang mesti mudah dibaca pada skrin telefon.
- Elakkan tulisan hiasan untuk label, arahan dan kandungan rekod.

### 2.3 Bentuk dan komponen
- Kad dengan radius sederhana.
- Garis pemisah halus.
- Butang utama jelas.
- Label sentiasa kelihatan; jangan bergantung pada placeholder sahaja.
- Ruang input mempunyai keadaan fokus, ralat, disabled dan read-only.
- Gunakan ikon yang konsisten dan disertai label bagi tindakan penting.

## 3. Reka bentuk responsif

### Desktop
- Sidebar navigasi.
- Kandungan utama di tengah.
- Panel maklumat/status di sebelah jika berguna.
- Paparan buku rekod boleh menggunakan lebar halaman A4/B5 digital dengan ruang sekeliling.

### Tablet
- Sidebar boleh diringkaskan.
- Borang kekal satu atau dua lajur mengikut kesesuaian.
- Butang tindakan kekal mudah dicapai.

### Telefon
- Navigasi bawah atau menu ringkas.
- Borang satu lajur.
- Butang tindakan lebar penuh jika sesuai.
- Jadual Daftar Kandungan boleh menjadi senarai responsif atau jadual dengan skrol mendatar yang terkawal.
- Lampiran dipaparkan sebagai grid kecil dengan pratonton.
- Jangan mengecilkan keseluruhan halaman A4 sehingga teks tidak boleh dibaca.

## 4. Peta navigasi

### Umum
- Login.
- Daftar Pelajar.
- Lupa Kata Laluan.
- Profil.
- Bantuan/FAQ.

### Pelajar
- Dashboard.
- Buku Rekod Saya.
- Pilih Tahun/Semester.
- Daftar Kandungan.
- Tambah Rekod Bacaan.
- Rekod Bacaan.
- Lampiran.
- Status Semakan.
- Pencapaian.
- Muat Turun Buku Rekod.

### Guru
- Dashboard Guru.
- Senarai Semakan.
- Carian Pelajar.
- Buku Rekod Pelajar.
- Butiran Rekod.
- Lampiran.
- Sejarah Semakan.
- Analisis.
- Laporan.

### Super Admin
- Dashboard Admin.
- Pengguna.
- Pelajar.
- Guru.
- Kelas.
- Tingkatan.
- Tahun Akademik.
- Semester.
- Tema DSKP.
- Akses Guru.
- Laporan.
- Audit Log.
- Tetapan.

Menu mesti ditapis mengikut role. Jangan sekadar menyembunyikan menu; backend tetap wajib menguatkuasakan kebenaran.

## 5. Kulit utama BACAANKU

### 5.1 Komposisi
Kulit potret dengan susunan:
1. Bahagian atas: logo rasmi MRSM dan MARA yang dibekalkan.
2. Nama institusi: MAKTAB RENDAH SAINS MARA KUANTAN.
3. Visual utama: pelajar membaca di perpustakaan atau suasana pembelajaran.
4. Tajuk utama: BACAANKU.
5. Tagline: AMALAN MEMBACA, NADI ILMU.
6. Panel maklumat pelajar:
   - Nama Penuh.
   - Nama Timangan.
   - Kelas.
   - Tingkatan.
   - Tahun.
   - Semester.
7. Footer: UNIT BAHASA MELAYU MRSM KUANTAN.

### 5.2 Peraturan aset
- Logo rasmi mesti dimasukkan sebagai fail imej asal yang dibekalkan.
- Jika logo belum tersedia, gunakan ruang placeholder bertanda “LOGO RASMI” dalam pembangunan; jangan cipta logo.
- Visual AI boleh digunakan sebagai ilustrasi sokongan, bukan sebagai logo atau bukti identiti rasmi.
- Nama MRSM Taiping tidak boleh muncul di mana-mana.

### 5.3 Data dinamik
Nama, username, kelas, tingkatan, tahun dan semester diambil daripada profil/enrollment/buku rekod. Jangan minta pelajar menaip semula maklumat yang sudah ada, kecuali untuk pembetulan profil yang dibenarkan.

## 6. Halaman Daftar Kandungan

### 6.1 Rujukan susun atur
Kekalkan struktur jadual asal dengan lajur:
- BIL.
- TARIKH.
- TEMA.
- TAJUK BAHAN.
- M/S.

Tajuk halaman:
- SEMESTER 1 atau SEMESTER 2.
- DAFTAR KANDUNGAN.

### 6.2 Tingkah laku
- Paparkan sehingga 100 rekod.
- Nombor rekod ditetapkan sistem.
- Tarikh, tema dan tajuk bahan dipautkan kepada rekod.
- M/S ialah nombor halaman/rujukan digital yang konsisten.
- Klik satu baris membuka rekod bacaan berkenaan.
- Rekod draf boleh ditandakan sebagai Draf.
- Rekod yang dihantar/disahkan menunjukkan status secara ringkas tanpa memenuhi jadual dengan terlalu banyak warna.
- Sediakan penapis/carian di luar kawasan halaman bercetak.
- Untuk paparan cetak/PDF, kekalkan jadual formal dan elakkan kawalan interaktif.

### 6.3 Paparan telefon
Gunakan sama ada:
- Jadual dengan skrol mendatar yang jelas, atau
- Kad ringkas setiap rekod yang mengekalkan semua maklumat.

Jangan buang mana-mana lajur daripada data.

## 7. Halaman Rekod Bacaan

### 7.1 Rujukan susun atur
Kekalkan hierarki:
1. Tajuk “REKOD BACAAN”.
2. Jadual maklumat:
   - TARIKH.
   - TEMA / TAJUK.
   - SUMBER.
3. Tajuk bahagian “ISI-ISI PENTING”.
4. FOKUS 1 dengan lima isi.
5. FOKUS 2 dengan lima isi.
6. Bahagian “KOSA KATA BERDAULAT TINGGI / UNGKAPAN MENARIK (RUJUK KAMUS DEWAN / PRPM)”.
7. Jadual kosa kata tiga lajur:
   - BIL.
   - KOSA KATA SUKAR.
   - MAKSUD.
8. Ruang perakuan guru digital di bahagian yang tidak mengganggu struktur kandungan asal. Jika perlu, sambung sebagai panel pengesahan selepas kandungan rekod dalam paparan digital.

### 7.2 Medan input
- Tarikh: date picker.
- Tema: dropdown daripada senarai tema aktif yang sah.
- Tajuk bahan: text input.
- Sumber: dropdown.
- Sumber lain: input bersyarat.
- Tajuk Fokus 1 dan Fokus 2: text input.
- Isi penting: lima text area bagi setiap fokus.
- Kosa kata: lima baris dengan input perkataan dan maksud.

### 7.3 Interaksi
- Autosave dengan status yang jelas.
- Butang Simpan Draf.
- Butang Pratonton.
- Butang Hantar untuk Semakan.
- Amaran jika medan wajib belum lengkap.
- Selepas dihantar, medan pelajar read-only sehingga rekod dipulangkan untuk pembetulan.
- Selepas disahkan, paparkan rekod dalam keadaan read-only.

Jangan gunakan autosave yang senyap. Paparkan “Menyimpan…”, “Disimpan” atau “Gagal menyimpan – cuba lagi”.

## 8. Halaman Lampiran Bahan Bacaan

### 8.1 Rujukan susun atur
- Tajuk di bahagian atas: LAMPIRAN BAHAN BACAAN.
- Ruang utama berbentuk bingkai besar seperti halaman asal.
- Di bawah/di dalam bingkai, paparkan bukti yang dimuat naik.
- Kekalkan rupa halaman dokumen, bukan halaman galeri sosial.

### 8.2 Kawalan muat naik
- Butang Tambah Lampiran.
- Seret dan lepas pada desktop jika disokong.
- Pilih gambar/PDF daripada peranti.
- Pratonton sebelum simpan.
- Susun semula.
- Padam atau gantikan sebelum rekod dihantar.
- Paparkan nama fail, jenis dan saiz.
- Paparkan kemajuan muat naik dan ralat.

### 8.3 Pratonton
- Imej boleh diperbesar.
- PDF mempunyai pratonton atau butang buka.
- Gunakan thumbnail untuk senarai.
- Fail mesti dimuatkan daripada storan peribadi melalui akses yang sah.
- Jangan dedahkan URL storage awam.

### 8.4 Status
- Draf: pelajar boleh mengurus lampiran.
- Menunggu semakan: lampiran dikunci untuk pelajar.
- Perlu pembetulan: pelajar boleh mengganti atau menambah lampiran.
- Disahkan: lampiran read-only kecuali rekod dibuka semula secara rasmi.

## 9. Perakuan digital guru

Paparkan panel yang kemas dengan:
- Status semakan.
- Nama guru.
- Tarikh dan masa.
- Ulasan.
- Keputusan.
- Sejarah tindakan.

Butang guru:
- MULA SEMAKAN.
- SAHKAN.
- PERLU PEMBETULAN.
- TOLAK.

Sebelum tindakan akhir, paparkan dialog pengesahan yang menyatakan rekod dan keputusan yang akan dibuat.

Pelajar tidak boleh melihat butang pengesahan guru. Guru tidak boleh mengesahkan rekod tanpa identiti akaun yang sah.

## 10. Dashboard pelajar

Susunan dicadangkan:
1. Header BACAANKU dan profil ringkas.
2. Kad ringkasan:
   - Jumlah rekod.
   - Disahkan.
   - Menunggu.
   - Perlu pembetulan.
   - Baki daripada 100.
3. Kemajuan tema.
4. Rekod terkini.
5. Tindakan pantas: Tambah Bacaan, Buka Buku Rekod, Lihat Semakan.

Jangan paparkan statistik palsu. Jika tiada rekod, gunakan empty state dengan arahan tindakan pertama.

## 11. Dashboard guru

Susunan:
1. Ringkasan tugasan semakan.
2. Senarai rekod menunggu.
3. Carian pelajar.
4. Penapis kelas, tingkatan, semester dan tema.
5. Statistik pengesahan.
6. Analisis kelas/tema dalam skop akses guru.

Setiap item semakan perlu menunjukkan nama pelajar, kelas, tarikh rekod, tajuk bahan, tema dan status.

## 12. Dashboard Super Admin

Susunan:
1. Ringkasan sistem.
2. Pengguna aktif.
3. Rekod mengikut status.
4. Statistik semester.
5. Analisis tema.
6. Pengurusan pengguna.
7. Pengurusan kelas/tingkatan.
8. Pengurusan tema.
9. Pengurusan tahun/semester.
10. Pengurusan akses guru.
11. Audit log.

Tindakan kritikal seperti menyahaktif akaun, memadam atau membuka semula rekod mesti mempunyai dialog pengesahan dan audit.

## 13. Komponen UI yang perlu dibina

Gunakan komponen boleh guna semula:
- `AppShell`
- `RoleNavigation`
- `PageHeader`
- `StudentProfileSummary`
- `SemesterSelector`
- `ReadingBookCover`
- `ContentsRegister`
- `ReadingRecordPage`
- `FocusSection`
- `VocabularyTable`
- `AttachmentUploader`
- `AttachmentPreview`
- `RecordStatusBadge`
- `TeacherReviewPanel`
- `ReviewHistory`
- `EmptyState`
- `LoadingState`
- `ErrorState`
- `ConfirmDialog`
- `SaveIndicator`
- `ReportExportControls`

Komponen halaman buku rekod mesti mempunyai mod:
- `screen` – interaktif.
- `print` – format cetakan/PDF.
- `readonly` – paparan rekod yang telah dihantar/disahkan.

## 14. Cetakan dan PDF

- Gunakan susun atur potret.
- Sediakan margin cetakan yang konsisten.
- Elakkan memotong jadual, isi penting atau gambar.
- Daftar Kandungan boleh berpecah kepada beberapa halaman jika perlu.
- Satu rekod dan lampirannya mesti dikenal pasti dengan nombor rekod yang sama.
- Paparkan nama pelajar, kelas, semester dan tahun dalam header/footer yang sesuai.
- Jangan cetak butang, navigasi, input kosong yang tidak perlu atau elemen dashboard.
- Uji PDF dengan rekod yang mempunyai teks panjang dan beberapa lampiran.

## 15. Keadaan UI wajib

Setiap halaman/modul mesti mempunyai:
- Loading state.
- Empty state.
- Error state.
- Success feedback.
- Disabled state.
- Validation state.
- Unauthorized state.
- Offline/network failure state jika rangkaian terputus.

Jangan paparkan skrin kosong apabila permintaan gagal.

## 16. Bahasa dan kandungan

Gunakan Bahasa Melayu yang betul dan konsisten:
- Daftar Kandungan.
- Rekod Bacaan.
- Lampiran Bahan Bacaan.
- Isi-isi Penting.
- Kosa Kata Sukar.
- Maksud.
- Hantar untuk Semakan.
- Perlu Pembetulan.
- Disahkan Guru.

Jangan gunakan teks placeholder bahasa Inggeris pada aplikasi akhir kecuali istilah teknikal yang sesuai.

## 17. Ujian UI dan penerimaan

Uji sekurang-kurangnya:
- Telefon lebar 360–390 px.
- Tablet.
- Desktop.
- Borang dengan teks panjang.
- 100 rekod dalam Daftar Kandungan.
- Rekod tanpa lampiran.
- Rekod dengan banyak lampiran.
- Status Draf, Menunggu, Pembetulan dan Disahkan.
- Paparan print/PDF.
- Navigasi mengikut role.

Penerimaan visual:
1. Kulit menunjukkan MRSM Kuantan, bukan MRSM Taiping.
2. Tiga halaman rekod mengekalkan struktur asal.
3. Semua ruang tulisan tangan menjadi input digital.
4. Lampiran mempunyai ruang bukti yang jelas.
5. Perakuan guru kelihatan tetapi tidak mengganggu halaman asal.
6. Paparan telefon boleh digunakan tanpa teks terlalu kecil.
7. Semua status dan tindakan jelas.

## 18. Arahan kepada Antigravity

Sebelum melaksanakan perubahan UI:
- Rujuk spesifikasi induk.
- Rujuk skema pangkalan data.
- Gunakan komponen dan token reka bentuk yang konsisten.
- Jangan mereka kandungan 18 tema.
- Jangan gunakan logo rekaan.
- Jangan menggantikan template buku rekod dengan borang generik.
- Jangan jadikan imej halaman asal sebagai satu imej latar yang tidak boleh ditaip. Bina semula halaman menggunakan HTML/CSS dan medan input sebenar.
- Kekalkan struktur halaman pada paparan skrin dan PDF.
- Laporkan sebarang konflik antara reka bentuk, data dan fungsi sebelum mengubahnya.

**Prinsip akhir:** Buku rekod digital mesti terasa seperti buku rekod asal yang boleh diisi secara digital, bukan dashboard generik yang hanya menyimpan borang.
