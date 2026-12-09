import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppLayout } from './components/layout/AppLayout';
import { AppShellProvider } from './context/AppShellContext';
import { LandingPage } from './pages/LandingPage';
import { ForgotPasswordPage } from './pages/auth/ForgotPasswordPage';
import { HelpFaqPage } from './pages/HelpFaqPage';
import { LoginPage } from './pages/auth/LoginPage';
import { RegisterStudentPage } from './pages/auth/RegisterStudentPage';
import { BookCoverPage } from './pages/book/BookCoverPage';
import { ReadingAttachmentPage } from './pages/book/ReadingAttachmentPage';
import { ReadingRecordPage } from './pages/book/ReadingRecordPage';
import { TableOfContentsPage } from './pages/book/TableOfContentsPage';
import {
  StudentAchievementsPage,
  StudentDashboardPage,
  StudentExportPdfPage,
  StudentProfilePage,
} from './pages/student/StudentWorkspacePage';
import {
  TeacherAnalyticsPage,
  TeacherDashboardPage,
  TeacherReportsPage,
  TeacherReviewsPage,
  TeacherStudentsPage,
} from './pages/teacher/TeacherWorkspacePage';
import {
  AdminAccessPage,
  AdminClassesPage,
  AdminDashboardPage,
  AdminReportsPage,
  AdminSemestersPage,
  AdminSettingsPage,
  AdminThemesPage,
  AdminUsersPage,
} from './pages/admin/AdminWorkspacePage';

export function App() {
  return (
    <AppShellProvider>
      <BrowserRouter>
        <Routes>
          {/* Portal Utama & Borang Autentikasi (Sedia Fasa 2) */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/log-masuk" element={<LoginPage />} />
          <Route path="/daftar-pelajar" element={<RegisterStudentPage />} />
          <Route path="/lupa-kata-laluan" element={<ForgotPasswordPage />} />
          <Route path="/bantuan" element={<HelpFaqPage />} />

          {/* Rangka Aplikasi Responsif bagi Pelajar, Guru & Super Admin */}
          <Route element={<AppLayout />}>
            {/* Modul Buku Rekod Digital (Fasa 1 – Interaktif & Susun Atur Asal) */}
            <Route path="/buku/kulit" element={<BookCoverPage />} />
            <Route path="/buku/daftar-kandungan" element={<TableOfContentsPage />} />
            <Route path="/buku/rekod/:recordNumber" element={<ReadingRecordPage />} />
            <Route path="/buku/lampiran/:recordNumber" element={<ReadingAttachmentPage />} />

            {/* Modul Pelajar (Struktur Sedia Integrasi Fasa 2–6) */}
            <Route path="/pelajar/dashboard" element={<StudentDashboardPage />} />
            <Route path="/pelajar/pencapaian" element={<StudentAchievementsPage />} />
            <Route path="/pelajar/eksport-pdf" element={<StudentExportPdfPage />} />
            <Route path="/pelajar/profil" element={<StudentProfilePage />} />

            {/* Modul Guru (Struktur Sedia Integrasi Fasa 5–6) */}
            <Route path="/guru/dashboard" element={<TeacherDashboardPage />} />
            <Route path="/guru/pelajar" element={<TeacherStudentsPage />} />
            <Route path="/guru/semakan" element={<TeacherReviewsPage />} />
            <Route path="/guru/analisis" element={<TeacherAnalyticsPage />} />
            <Route path="/guru/laporan" element={<TeacherReportsPage />} />

            {/* Modul Super Admin (Struktur Sedia Integrasi Fasa 2–6) */}
            <Route path="/admin/dashboard" element={<AdminDashboardPage />} />
            <Route path="/admin/pengguna" element={<AdminUsersPage />} />
            <Route path="/admin/kelas" element={<AdminClassesPage />} />
            <Route path="/admin/tema" element={<AdminThemesPage />} />
            <Route path="/admin/semester" element={<AdminSemestersPage />} />
            <Route path="/admin/akses" element={<AdminAccessPage />} />
            <Route path="/admin/laporan" element={<AdminReportsPage />} />
            <Route path="/admin/tetapan" element={<AdminSettingsPage />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AppShellProvider>
  );
}

export default App;
