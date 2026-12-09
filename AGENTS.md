# AGENTS.md
# ARAHAN TETAP PEMBANGUNAN BACAANKU

## IDENTITI PROJEK
Nama: BACAANKU
Institusi: MRSM Kuantan
Pemilik: Unit Bahasa Melayu MRSM Kuantan
Footer Rasmi Dashboard: Dashboard BACAANKU dibangunkan oleh CikguWanBee ©2026

## DOKUMEN RUJUKAN WAJIB

Sebelum menjalankan sebarang tugasan pembangunan, baca:

1. docs/BACAANKU_MASTER_SPECIFICATION.md
2. docs/BACAANKU_DATABASE_SCHEMA.md
3. docs/BACAANKU_UI_DESIGN_GUIDELINES.md

Ketiga-tiga dokumen ini ialah sumber rujukan rasmi projek.

## PERATURAN PEMBANGUNAN

1. Jangan mengubah spesifikasi induk tanpa kelulusan pemilik projek.
2. Jangan membina sistem demo sebagai pengganti sistem sebenar.
3. Jangan menggunakan localStorage sebagai pangkalan data utama.
4. Gunakan backend sebenar.
5. Pastikan semua fungsi disambungkan kepada pangkalan data.
6. Jangan mereka data sebenar, nama pelajar atau statistik.
7. Jangan mereka 18 nama tema DSKP yang belum disahkan.
8. Jangan menggunakan logo MRSM Taiping.
9. Gunakan identiti rasmi MRSM Kuantan.
10. Pastikan semua modul responsif.
11. Paparkan footer rasmi "Dashboard BACAANKU dibangunkan oleh CikguWanBee ©2026" secara konsisten pada dashboard aplikasi.

## KAWALAN AKSES

Sistem mempunyai tiga peranan:

- Pelajar
- Guru
- Super Admin

Semua kawalan akses mesti dikuatkuasakan pada backend.

## KETETAPAN BUKU REKOD

- 100 rekod bagi setiap pelajar bagi setiap semester.
- Semester 1 dan Semester 2.
- Setiap rekod mempunyai halaman Rekod Bacaan.
- Setiap rekod mempunyai halaman Lampiran.
- Daftar Kandungan dikemas kini secara automatik.
- Pengesahan dilakukan oleh guru yang diberikan akses.

## KESELAMATAN

- Gunakan RLS.
- Lindungi data pelajar.
- Gunakan storan fail peribadi.
- Jangan dedahkan API secret.
- Rekod semua tindakan pengesahan.
- Jangan jalankan migration destruktif tanpa kelulusan.

## KAEDAH KERJA

Setiap tugasan mesti:

1. Merujuk dokumen induk.
2. Mempunyai pelan pelaksanaan.
3. Dilaksanakan mengikut modul.
4. Diuji selepas pembangunan.
5. Dilaporkan hasilnya.

Jangan menandakan modul sebagai lengkap jika belum diuji.

Jika terdapat maklumat yang belum jelas, kemukakan soalan kepada pemilik projek sebelum membuat keputusan yang mengubah struktur sistem.

**PRINSIP UTAMA: BACAANKU MESTI MENJADI SISTEM SEBENAR YANG BOLEH DIGUNAKAN OLEH PELAJAR DAN GURU MRSM KUANTAN.**
