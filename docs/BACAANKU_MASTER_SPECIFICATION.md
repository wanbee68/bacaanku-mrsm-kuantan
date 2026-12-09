# BACAANKU_MASTER_SPECIFICATION.md
# DOKUMEN SPESIFIKASI INDUK
## BACAANKU – Sistem Rekod Bacaan Digital MRSM Kuantan

**Pemilik:** Unit Bahasa Melayu, MRSM Kuantan  
**Platform pembangunan:** Google Antigravity  
**Status dokumen:** Spesifikasi induk pembangunan  
**Versi:** 1.0  
**Bahasa aplikasi:** Bahasa Melayu  
**Jenis aplikasi:** Responsive Web Application / Progressive Web App (PWA)

---

## 1. Tujuan dokumen

Dokumen ini ialah sumber keperluan utama (single source of truth) bagi pembangunan BACAANKU. Semua keputusan seni bina, fungsi, pangkalan data dan antara muka hendaklah mematuhi dokumen ini serta dua dokumen berkaitan:

- `BACAANKU_DATABASE_SCHEMA.md`
- `BACAANKU_UI_DESIGN_GUIDELINES.md`

Jika terdapat percanggahan, jangan membuat andaian atau mengubah keperluan secara senyap. Catat percanggahan dan minta keputusan pemilik projek.

## 2. Ringkasan produk

BACAANKU ialah sistem rekod bacaan digital untuk pelajar MRSM Kuantan. Sistem membolehkan pelajar mendaftar, mengisi rekod bacaan berdasarkan tema DSKP KSSM Bahasa Melayu, memuat naik bukti bahan bacaan dan menghantar rekod kepada guru untuk semakan serta perakuan digital.

Sistem bukan sekadar paparan PDF atau prototaip frontend. Ia mesti mempunyai autentikasi, pangkalan data, storan fail, kawalan akses, audit trail dan aliran kerja yang benar-benar berfungsi.

### 2.1 Identiti

- Nama: **BACAANKU**
- Tagline: **AMALAN MEMBACA, NADI ILMU**
- Institusi: **MAKTAB RENDAH SAINS MARA KUANTAN**
- Unit: **UNIT BAHASA MELAYU MRSM KUANTAN**
- Warna utama: hijau zamrud, biru navy, emas dan putih.
- Logo MRSM/MARA: gunakan aset rasmi yang dibekalkan. Jangan cipta semula, meneka atau menggantikan logo rasmi dengan logo AI.
- Dilarang menggunakan nama, logo atau identiti MRSM Taiping dalam produk akhir.

### 2.2 Platform dan peranti

Aplikasi mesti responsif dan boleh digunakan pada:
- Telefon pintar Android dan iPhone melalui pelayar moden.
- Tablet.
- Komputer riba dan desktop.

PWA boleh disediakan untuk pemasangan pada peranti. Fungsi luar talian tidak boleh dijanjikan melainkan benar-benar dibangunkan, diuji dan disegerakkan dengan selamat.

## 3. Keputusan produk yang telah dimuktamadkan

| Perkara | Keputusan |
|---|---|
| Institusi | MRSM Kuantan |
| Kapasiti rekod | 100 rekod bagi setiap pelajar bagi setiap semester |
| Tempoh | Semester 1 dan Semester 2 |
| Tahun akademik | Diurus oleh Super Admin |
| Perakuan guru | Mana-mana guru berdaftar yang diberi akses boleh menyemak dan memperakukan |
| Peranan | Pelajar, Guru, Super Admin |
| Format rekod | Daftar Kandungan + Rekod Bacaan + Lampiran |
| Bukti | Imej dan dokumen yang dibenarkan |
| Arkib | Rekod semester terdahulu dikekalkan |
| Pengisian | Pelajar menaip terus dalam sistem |

Seorang pelajar boleh mempunyai maksimum 100 rekod dalam Semester 1 dan maksimum 100 rekod dalam Semester 2 bagi tahun akademik yang sama. Rekod tahun terdahulu kekal sebagai arkib.

## 4. Matlamat dan hasil

### 4.1 Objektif
1. Mendigitalkan buku rekod bacaan pelajar.
2. Merekod bahan bacaan daripada akhbar digital/bercetak, makalah, risalah, majalah, buku dan bahan lain yang dibenarkan.
3. Menghubungkan setiap rekod dengan satu daripada 18 tema DSKP yang ditetapkan.
4. Menyimpan bukti bacaan bagi setiap rekod.
5. Membolehkan guru membuat semakan dan perakuan digital.
6. Menyediakan analisis mengikut pelajar, kelas, tingkatan, semester dan tema.
7. Menjana laporan PDF dan eksport data yang dibenarkan.

### 4.2 Hasil yang bukan dalam skop fasa awal
- OCR automatik atau pengesahan kandungan bahan bacaan menggunakan AI.
- Pengesahan bahawa pelajar benar-benar membaca keseluruhan bahan.
- Sistem ganjaran, mata atau ranking awam.
- Integrasi dengan sistem pengurusan murid sekolah yang belum disediakan API/aksesnya.
- Tandatangan digital berasaskan sijil kriptografi. Pengesahan akaun guru dan audit trail ialah kaedah perakuan awal.

Jangan membina fungsi luar skop ini tanpa kelulusan.

## 5. Peranan dan kebenaran

### 5.1 Pelajar
Boleh:
- Mendaftar akaun dan login.
- Melengkapkan profil sendiri.
- Melihat buku rekod sendiri mengikut tahun dan semester.
- Mencipta, menyunting dan memadam draf sendiri.
- Memuat naik, melihat dan menggantikan lampiran bagi rekod sendiri selagi dibenarkan oleh status.
- Menghantar rekod untuk semakan.
- Melihat ulasan, status dan sejarah rekod sendiri.
- Memuat turun buku rekod/laporan sendiri jika fungsi eksport tersedia.

Tidak boleh:
- Melihat atau mengubah rekod pelajar lain.
- Meluluskan rekod sendiri.
- Mengubah keputusan pengesahan guru.
- Mengubah kelas/tingkatan yang dikawal pentadbir.

### 5.2 Guru
Boleh:
- Login melalui akaun guru yang diaktifkan.
- Mencari pelajar yang dibenarkan untuk diakses.
- Membuka rekod dan lampiran pelajar tersebut.
- Menambah ulasan.
- Mengembalikan rekod untuk pembetulan.
- Memperakukan atau menolak rekod.
- Melihat sejarah pengesahan.
- Menjana laporan dalam skop aksesnya.

Dasar akses: mana-mana guru yang mempunyai akaun aktif dan kebenaran akses yang diberikan oleh Super Admin boleh membuat semakan. Jangan anggap semua guru secara automatik mempunyai akses kepada semua pelajar.

### 5.3 Super Admin
Boleh:
- Mengurus pengguna, peranan dan status akaun.
- Mengurus guru dan pemberian akses.
- Mengurus pelajar, kelas dan tingkatan.
- Mengurus tahun akademik dan semester.
- Mengurus senarai 18 tema.
- Mengurus konfigurasi dan had rekod.
- Melihat semua rekod dan laporan.
- Melihat audit log.
- Mengurus tetapan sistem.

Akaun Super Admin pertama mesti diwujudkan melalui proses bootstrap yang selamat atau konfigurasi pentadbiran terkawal. Jangan sediakan kata laluan lalai yang diketahui umum.

## 6. Pendaftaran, login dan profil

### 6.1 Pendaftaran pelajar
Medan wajib:
- Nama penuh.
- Username/nama timangan (unik).
- Kelas.
- Tingkatan.
- Kata laluan.
- Pengesahan kata laluan.

Peraturan:
- Username dinormalisasi untuk mengelakkan perbezaan huruf besar/kecil menghasilkan akaun berganda.
- Nama penuh ialah nama paparan rasmi dalam buku rekod.
- Kata laluan diproses oleh penyedia autentikasi; jangan simpan kata laluan mentah dalam jadual profil.
- Akaun baharu mempunyai status menunggu pengaktifan/semakan mengikut konfigurasi.
- Profil tidak boleh menetapkan peranan sendiri.
- Kelas dan tingkatan dipilih daripada data yang ditetapkan Super Admin.

### 6.2 Akaun guru
Medan minimum:
- Nama penuh.
- E-mel atau ID login yang ditetapkan.
- Status akaun.
- Peranan Guru.
- Akses pelajar/kelas yang diberikan.

Guru mesti diaktifkan oleh Super Admin sebelum fungsi semakan digunakan.

### 6.3 Pemulihan akaun
Sediakan aliran pemulihan kata laluan melalui kaedah yang disokong penyedia autentikasi. Jangan dedahkan sama ada username/e-mel tertentu wujud dalam sistem melalui mesej ralat yang terlalu terperinci.

## 7. Struktur buku rekod digital

Setiap pelajar mempunyai satu buku bagi setiap gabungan tahun akademik dan semester.

Setiap buku mempunyai:
1. Kulit utama.
2. Daftar Kandungan sebagai indeks kepada maksimum 100 rekod.
3. Rekod Bacaan 001 hingga 100.
4. Lampiran bagi setiap rekod.

Paparan digital mengikut urutan:
- Kulit utama.
- Daftar Kandungan.
- Rekod Bacaan 001.
- Lampiran 001.
- Rekod Bacaan 002.
- Lampiran 002.
- ... sehingga rekod 100.

Daftar Kandungan ialah satu indeks yang memaparkan semua rekod. Ia bukan 100 halaman daftar kandungan yang berulang. Sistem boleh memecahkan indeks kepada beberapa paparan/halaman cetakan jika perlu, tanpa mengubah konsep asal.

Setiap rekod yang dicipta menerima nombor urutan unik dalam buku tersebut. Nombor tidak boleh digunakan semula selepas rekod dipadam; rekod yang dipadam hendaklah ditandakan sebagai dipadam/diarkib untuk mengekalkan jejak audit.

## 8. Kandungan halaman

### 8.1 Kulit utama
Paparkan:
- Logo rasmi MRSM/MARA yang dibekalkan.
- Nama MRSM Kuantan.
- Tajuk BACAANKU.
- Tagline.
- Nama penuh pelajar.
- Nama timangan.
- Kelas.
- Tingkatan.
- Tahun akademik.
- Semester.
- Unit Bahasa Melayu MRSM Kuantan.

### 8.2 Daftar Kandungan
Lajur:
- Bil.
- Tarikh.
- Tema.
- Tajuk Bahan.
- M/S.

Nilai tarikh, tema dan tajuk diselaraskan daripada rekod bacaan. M/S ialah nombor halaman digital/rujukan rekod yang dijana sistem dan mesti konsisten dalam paparan serta eksport.

### 8.3 Rekod Bacaan
Medan:
- Tarikh.
- Tema/Tajuk.
- Sumber.
- Fokus 1: tajuk fokus dan lima isi.
- Fokus 2: tajuk fokus dan lima isi.
- Kosa kata sukar/ungkapan menarik: maksimum lima item, setiap item mempunyai perkataan dan maksud.

Kategori sumber:
- Akhbar digital.
- Akhbar bercetak.
- Makalah.
- Risalah.
- Majalah.
- Buku.
- Lain-lain (nyatakan).

### 8.4 Lampiran Bahan Bacaan
Menyokong bukti:
- Kulit buku.
- Halaman buku.
- Keratan akhbar.
- Artikel akhbar digital.
- Majalah.
- Makalah.
- Risalah.
- Bahan lain yang berkaitan.

Satu rekod boleh mempunyai lebih daripada satu fail. Lampiran mesti dihubungkan dengan rekod yang tepat.

## 9. Pengurusan 18 tema DSKP

Sediakan jadual tema yang boleh diurus Super Admin. Sistem mesti menyokong 18 tema aktif bagi set tema yang ditetapkan untuk tahun/tingkatan berkenaan.

PENTING:
- Jangan cipta nama tema secara automatik.
- Jangan masukkan tema rekaan sebagai data sebenar.
- Gunakan senarai tema yang dibekalkan dan disahkan oleh pemilik projek.
- Setiap tema mempunyai nama, nombor turutan, status aktif dan metadata kurikulum jika disediakan.
- Rekod lama mesti mengekalkan tema yang dipilih walaupun senarai tema dikemas kini kemudian.
- Jika tema berbeza mengikut tingkatan/tahun, sokong pemetaan tema mengikut set kurikulum.

## 10. Aliran kerja rekod dan perakuan

Status minimum:
- Draf.
- Menunggu Semakan.
- Dalam Semakan.
- Perlu Pembetulan.
- Disahkan.
- Ditolak.

Aliran:
1. Pelajar mencipta rekod sebagai Draf.
2. Pelajar melengkapkan maklumat dan lampiran.
3. Pelajar menghantar rekod.
4. Sistem merekod masa penghantaran dan mengunci medan pelajar daripada suntingan biasa.
5. Guru yang mempunyai akses membuka rekod.
6. Guru memilih Disahkan, Perlu Pembetulan atau Ditolak serta memberikan ulasan yang sesuai.
7. Jika perlu pembetulan, rekod dibuka semula kepada pelajar.
8. Apabila dihantar semula, sejarah penghantaran dan semakan terdahulu kekal.
9. Apabila disahkan, rekod menjadi read-only untuk pelajar. Sebarang pembetulan selepas itu mesti melalui proses buka semula yang diaudit.

Perakuan digital mesti dibuat melalui akaun guru yang sah. Simpan ID guru, nama snapshot, masa, keputusan dan ulasan. Jangan benarkan pelajar menaip nama guru sebagai ganti pengesahan sebenar.

## 11. Dashboard

### 11.1 Pelajar
Paparkan:
- Rekod keseluruhan semester.
- Rekod draf.
- Menunggu semakan.
- Perlu pembetulan.
- Rekod disahkan.
- Baki kapasiti daripada 100.
- Kemajuan mengikut tema.
- Rekod terkini.
- Menu Buku Rekod, Tambah Bacaan, Lampiran, Pencapaian, Profil dan Muat Turun.

### 11.2 Guru
Paparkan:
- Rekod menunggu semakan.
- Rekod dalam semakan.
- Rekod perlu pembetulan.
- Rekod disahkan.
- Carian pelajar.
- Penapis tahun, semester, tingkatan, kelas, tema dan status.
- Analisis dalam skop akses.
- Laporan.

### 11.3 Super Admin
Paparkan:
- Jumlah pelajar dan guru aktif.
- Jumlah kelas.
- Jumlah rekod mengikut status.
- Statistik tahun/semester.
- Analisis tema.
- Aktiviti sistem.
- Pengurusan pengguna, kelas, tema, semester, akses dan laporan.

Angka dashboard mesti dikira daripada data sebenar, bukan nilai hardcoded atau data demo.

## 12. Laporan dan eksport

Sediakan:
- Buku rekod individu mengikut semester (PDF).
- Laporan rekod individu.
- Laporan kelas.
- Laporan tingkatan.
- Laporan semester.
- Laporan status pengesahan.
- Analisis tema.
- Eksport data yang dibenarkan ke CSV/XLSX.

Eksport mesti menghormati kebenaran akses. PDF buku rekod hendaklah mengikut susunan kulit, indeks, rekod dan lampiran. Jika fail terlalu besar, sediakan proses penjanaan yang stabil dan maklumkan kemajuan kepada pengguna.

## 13. Keperluan bukan fungsian

- Responsif pada skrin kecil dan besar.
- Aksesibiliti asas: label medan, kontras, fokus papan kekunci dan mesej ralat jelas.
- Prestasi munasabah untuk senarai rekod besar.
- Pagination atau lazy loading bagi lampiran dan senarai panjang.
- Simpanan automatik dengan indikator status (Menyimpan, Disimpan, Gagal).
- Pengendalian rangkaian terputus tanpa kehilangan input secara senyap.
- Validasi frontend dan backend.
- Audit log untuk tindakan sensitif.
- Sandaran dan pemulihan pangkalan data.
- Pemantauan ralat.
- Tiada data sensitif dalam log frontend.

## 14. Keselamatan dan privasi

- Gunakan Supabase Auth atau penyedia autentikasi yang diluluskan.
- Aktifkan RLS pada semua jadual yang mengandungi data pengguna.
- Gunakan bucket storan peribadi.
- Akses fail melalui signed URL berjangka pendek atau kaedah akses terkawal.
- Sahkan pemilik rekod pada server/database, bukan berdasarkan ID yang dihantar frontend sahaja.
- Role tidak boleh ditetapkan sendiri oleh pengguna.
- Service-role key tidak boleh dimasukkan ke frontend.
- Hadkan jenis dan saiz fail.
- Periksa MIME type dan extension; jangan mempercayai nama fail sahaja.
- Elakkan public bucket untuk lampiran pelajar.
- Sediakan proses nyahaktif akaun dan pengekalan rekod.
- Hadkan percubaan login dan gunakan mekanisme keselamatan penyedia autentikasi.
- Simpan audit bagi pengesahan, perubahan peranan, perubahan akses dan tindakan pentadbir.

## 15. Seni bina teknikal yang disyorkan

Frontend:
- React + TypeScript.
- Vite atau rangka kerja setara yang dipilih selepas penilaian Antigravity.
- Tailwind CSS.
- Komponen UI yang konsisten.
- React Router atau penyelesaian routing setara.

Backend:
- Supabase PostgreSQL.
- Supabase Auth.
- Supabase Storage.
- RLS dan SQL migrations.
- Edge Functions hanya apabila operasi server-side diperlukan.

Deployment:
- GitHub sebagai kawalan versi.
- Netlify atau hosting setara.
- Environment variables berasingan untuk development, staging dan production.

Jangan menganggap hosting frontend sebagai backend. Semua data kekal mesti disimpan dalam backend sebenar.

## 16. Fasa pembangunan

**Fasa 0 – Penemuan dan perancangan**
- Semak dokumen induk.
- Sahkan aset logo dan rujukan visual.
- Bentangkan seni bina, struktur folder, ERD dan pelan ujian.
- Kenal pasti maklumat yang belum diberikan.

**Fasa 1 – Design system dan template**
- Identiti visual.
- Kulit utama.
- Daftar Kandungan.
- Rekod Bacaan.
- Lampiran.
- Responsive layout.

**Fasa 2 – Backend dan autentikasi**
- Projek Supabase.
- Migrations.
- Profil dan peranan.
- Pendaftaran/login.
- RLS.
- Pengurusan kelas dan semester.

**Fasa 3 – Buku rekod**
- Buku individu.
- Had 100 rekod setiap semester.
- Borang rekod.
- Autosave.
- Daftar Kandungan.

**Fasa 4 – Lampiran**
- Upload, preview, delete/replace.
- Private storage.
- Polisi akses fail.

**Fasa 5 – Semakan guru**
- Queue semakan.
- Ulasan.
- Perakuan.
- Sejarah status.
- Reopen dan resubmission.

**Fasa 6 – Dashboard dan laporan**
- Statistik sebenar.
- Penapis.
- PDF dan eksport.

**Fasa 7 – Hardening dan pelancaran**
- Ujian keselamatan.
- Ujian beban asas.
- Ujian backup/restore.
- UAT dengan pengguna terpilih.
- Deployment production.

## 17. Kriteria penerimaan

Sistem tidak boleh dianggap siap sehingga:
1. Pelajar boleh mendaftar dan login.
2. Guru dan Super Admin mempunyai akses berasingan.
3. Pelajar tidak boleh membaca data pelajar lain.
4. Guru hanya boleh menyemak pelajar yang diberi akses.
5. Setiap pelajar boleh mempunyai 100 rekod bagi setiap semester.
6. Rekod Semester 1 dan Semester 2 diasingkan.
7. Daftar Kandungan dijana daripada rekod sebenar.
8. Semua medan rekod boleh ditaip, disimpan dan dibuka semula.
9. Lampiran boleh dimuat naik dan hanya diakses pihak dibenarkan.
10. Guru boleh memperakukan atau memulangkan rekod.
11. Sejarah perakuan boleh diaudit.
12. Rekod semester terdahulu kekal sebagai arkib.
13. PDF dan eksport berfungsi.
14. RLS diuji menggunakan akaun daripada peranan berlainan.
15. Aplikasi diuji pada telefon, tablet dan desktop.

## 18. Arahan wajib kepada Google Antigravity

- Baca ketiga-tiga dokumen induk sebelum mengubah kod.
- Jangan bina dashboard demo sebagai pengganti sistem sebenar.
- Jangan gunakan localStorage sebagai pangkalan data utama.
- Jangan hardcode statistik, pengguna atau keputusan pengesahan.
- Jangan reka 18 nama tema yang belum diberikan.
- Jangan reka logo MRSM/MARA.
- Jangan ubah struktur halaman buku rekod tanpa kelulusan.
- Jangan tandakan modul siap sebelum diuji.
- Jangan jalankan migration destruktif tanpa sandaran dan kelulusan.
- Jangan dedahkan secret atau service-role key.
- Setiap fasa mesti disertakan ringkasan fail diubah, migration, ujian dan isu yang belum selesai.
- Jika maklumat belum cukup, senaraikan soalan/andaian dan tunggu keputusan untuk perkara yang memberi kesan kepada data atau aliran kerja.

**Prinsip akhir:** Bina sistem yang boleh digunakan dan diselenggara, bukan sekadar UI yang kelihatan siap.
