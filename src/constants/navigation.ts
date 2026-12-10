import type { UserRoleCode } from '../types/database';

export interface NavItemConfig {
  id: string;
  label: string;
  shortLabel: string;
  path: string;
  icon:
    | 'layout-dashboard'
    | 'book-open'
    | 'list-ordered'
    | 'file-pen'
    | 'paperclip'
    | 'award'
    | 'file-down'
    | 'user'
    | 'users'
    | 'search'
    | 'check-circle'
    | 'bar-chart'
    | 'shield'
    | 'layers'
    | 'calendar'
    | 'settings'
    | 'history';
  phaseTag?: string;
}

/**
 * Struktur navigasi rasmi mengikut Bahagian 6 & Bahagian 9 Spesifikasi Induk BACAANKU.
 * Paparan Kulit Buku Rekod hanya disediakan dalam navigasi Pelajar.
 */
export const ROLE_NAVIGATION: Record<UserRoleCode, NavItemConfig[]> = {
  student: [
    {
      id: 'student-dashboard',
      label: 'Dashboard Pelajar',
      shortLabel: 'Utama',
      path: '/pelajar/dashboard',
      icon: 'layout-dashboard',
    },
    {
      id: 'book-cover',
      label: 'Kulit Buku Rekod',
      shortLabel: 'Kulit',
      path: '/buku/kulit',
      icon: 'book-open',
    },
    {
      id: 'book-toc',
      label: 'Daftar Kandungan',
      shortLabel: 'Kandungan',
      path: '/buku/daftar-kandungan',
      icon: 'list-ordered',
    },
    {
      id: 'book-record',
      label: 'Rekod Bacaan',
      shortLabel: 'Rekod',
      path: '/buku/rekod/1',
      icon: 'file-pen',
    },
    {
      id: 'book-attachment',
      label: 'Lampiran Bahan',
      shortLabel: 'Lampiran',
      path: '/buku/lampiran/1',
      icon: 'paperclip',
    },
    {
      id: 'student-achievements',
      label: 'Pencapaian',
      shortLabel: 'Capai',
      path: '/pelajar/pencapaian',
      icon: 'award',
    },
    {
      id: 'student-pdf',
      label: 'Muat Turun PDF',
      shortLabel: 'PDF',
      path: '/pelajar/eksport-pdf',
      icon: 'file-down',
    },
    {
      id: 'student-profile',
      label: 'Profil Pelajar',
      shortLabel: 'Profil',
      path: '/pelajar/profil',
      icon: 'user',
    },
  ],
  teacher: [
    {
      id: 'teacher-dashboard',
      label: 'Dashboard Guru',
      shortLabel: 'Utama',
      path: '/guru/dashboard',
      icon: 'layout-dashboard',
    },
    {
      id: 'teacher-students',
      label: 'Senarai & Carian Pelajar',
      shortLabel: 'Pelajar',
      path: '/guru/pelajar',
      icon: 'search',
    },
    {
      id: 'teacher-reviews',
      label: 'Semakan & Perakuan',
      shortLabel: 'Semakan',
      path: '/guru/semakan',
      icon: 'check-circle',
    },
    {
      id: 'teacher-analytics',
      label: 'Analisis Tema & Kelas',
      shortLabel: 'Analisis',
      path: '/guru/analisis',
      icon: 'bar-chart',
    },
    {
      id: 'teacher-reports',
      label: 'Laporan PDF & Excel',
      shortLabel: 'Laporan',
      path: '/guru/laporan',
      icon: 'file-down',
    },
  ],
  super_admin: [
    {
      id: 'admin-dashboard',
      label: 'Dashboard Admin',
      shortLabel: 'Utama',
      path: '/admin/dashboard',
      icon: 'layout-dashboard',
    },
    {
      id: 'admin-users',
      label: 'Pengurusan Pengguna',
      shortLabel: 'Pengguna',
      path: '/admin/pengguna',
      icon: 'users',
    },
    {
      id: 'admin-classes',
      label: 'Kelas & Tingkatan',
      shortLabel: 'Kelas',
      path: '/admin/kelas',
      icon: 'layers',
    },
    {
      id: 'admin-themes',
      label: 'Tema DSKP KSSM',
      shortLabel: 'Tema',
      path: '/admin/tema',
      icon: 'list-ordered',
    },
    {
      id: 'admin-semesters',
      label: 'Tahun & Semester',
      shortLabel: 'Semester',
      path: '/admin/semester',
      icon: 'calendar',
    },
    {
      id: 'admin-access',
      label: 'Kebenaran Akses',
      shortLabel: 'Akses',
      path: '/admin/akses',
      icon: 'shield',
    },
    {
      id: 'admin-reports',
      label: 'Laporan Keseluruhan',
      shortLabel: 'Laporan',
      path: '/admin/laporan',
      icon: 'bar-chart',
    },
    {
      id: 'admin-settings',
      label: 'Tetapan & Audit Log',
      shortLabel: 'Tetapan',
      path: '/admin/tetapan',
      icon: 'settings',
    },
  ],
};

export const ROLE_LABELS: Record<UserRoleCode, string> = {
  student: 'Pelajar',
  teacher: 'Guru',
  super_admin: 'Super Admin',
};
