import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ProtectedRoute } from './components/auth/ProtectedRoute';
import { AppLayout } from './components/layout/AppLayout';
import { AppShellProvider } from './context/AppShellContext';
import { BookPortalGatePage } from './pages/BookPortalGatePage';
import { HelpFaqPage } from './pages/HelpFaqPage';
import { LandingPage } from './pages/LandingPage';
import { ForgotPasswordPage } from './pages/auth/ForgotPasswordPage';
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
      <BrowserRouter basename={import.meta.env.BASE_URL}>
        <Routes>
          {/* Portal Utama (Kulit Rasmi + Pilihan Peranan Berkawal) & Autentikasi */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/log-masuk" element={<LoginPage />} />
          <Route path="/daftar-pelajar" element={<RegisterStudentPage />} />
          <Route path="/lupa-kata-laluan" element={<ForgotPasswordPage />} />
          <Route path="/bantuan" element={<HelpFaqPage />} />

          {/* Gerbang Kulit Buku Selepas Log Masuk */}
          <Route
            path="/gerbang"
            element={
              <ProtectedRoute allowedRoles={['student', 'teacher', 'super_admin']}>
                <BookPortalGatePage />
              </ProtectedRoute>
            }
          />

          {/* Rangka Aplikasi Responsif dengan Pengawal Laluan RBAC Berlapis */}
          <Route element={<AppLayout />}>
            {/* Buku Rekod Digital (Pelajar pemilik, Guru dibenarkan & Super Admin) */}
            <Route
              path="/buku/kulit"
              element={
                <ProtectedRoute allowedRoles={['student', 'teacher', 'super_admin']}>
                  <BookCoverPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/buku/daftar-kandungan"
              element={
                <ProtectedRoute allowedRoles={['student', 'teacher', 'super_admin']}>
                  <TableOfContentsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/buku/rekod/:recordNumber"
              element={
                <ProtectedRoute allowedRoles={['student', 'teacher', 'super_admin']}>
                  <ReadingRecordPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/buku/lampiran/:recordNumber"
              element={
                <ProtectedRoute allowedRoles={['student', 'teacher', 'super_admin']}>
                  <ReadingAttachmentPage />
                </ProtectedRoute>
              }
            />

            {/* Portal Pelajar (Pelajar & Super Admin sahaja) */}
            <Route
              path="/pelajar/dashboard"
              element={
                <ProtectedRoute allowedRoles={['student', 'super_admin']}>
                  <StudentDashboardPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/pelajar/pencapaian"
              element={
                <ProtectedRoute allowedRoles={['student', 'super_admin']}>
                  <StudentAchievementsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/pelajar/eksport-pdf"
              element={
                <ProtectedRoute allowedRoles={['student', 'super_admin']}>
                  <StudentExportPdfPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/pelajar/profil"
              element={
                <ProtectedRoute allowedRoles={['student', 'super_admin']}>
                  <StudentProfilePage />
                </ProtectedRoute>
              }
            />

            {/* Portal Guru (Guru aktif & Super Admin sahaja — Pelajar disekat) */}
            <Route
              path="/guru/dashboard"
              element={
                <ProtectedRoute allowedRoles={['teacher', 'super_admin']}>
                  <TeacherDashboardPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/guru/pelajar"
              element={
                <ProtectedRoute allowedRoles={['teacher', 'super_admin']}>
                  <TeacherStudentsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/guru/semakan"
              element={
                <ProtectedRoute allowedRoles={['teacher', 'super_admin']}>
                  <TeacherReviewsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/guru/analisis"
              element={
                <ProtectedRoute allowedRoles={['teacher', 'super_admin']}>
                  <TeacherAnalyticsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/guru/laporan"
              element={
                <ProtectedRoute allowedRoles={['teacher', 'super_admin']}>
                  <TeacherReportsPage />
                </ProtectedRoute>
              }
            />

            {/* Portal Super Admin (Super Admin sahaja — Pelajar & Guru disekat) */}
            <Route
              path="/admin/dashboard"
              element={
                <ProtectedRoute allowedRoles={['super_admin']}>
                  <AdminDashboardPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/pengguna"
              element={
                <ProtectedRoute allowedRoles={['super_admin']}>
                  <AdminUsersPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/kelas"
              element={
                <ProtectedRoute allowedRoles={['super_admin']}>
                  <AdminClassesPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/tema"
              element={
                <ProtectedRoute allowedRoles={['super_admin']}>
                  <AdminThemesPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/semester"
              element={
                <ProtectedRoute allowedRoles={['super_admin']}>
                  <AdminSemestersPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/akses"
              element={
                <ProtectedRoute allowedRoles={['super_admin']}>
                  <AdminAccessPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/laporan"
              element={
                <ProtectedRoute allowedRoles={['super_admin']}>
                  <AdminReportsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/tetapan"
              element={
                <ProtectedRoute allowedRoles={['super_admin']}>
                  <AdminSettingsPage />
                </ProtectedRoute>
              }
            />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AppShellProvider>
  );
}

export default App;
