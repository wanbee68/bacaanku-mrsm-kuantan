import { useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  Calendar,
  CheckCircle2,
  FileSpreadsheet,
  Info,
  Printer,
  Shield,
  Trash2,
  UserCheck,
  Users,
} from 'lucide-react';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { EmptyState, ErrorState, LoadingState } from '../../components/common/UiStates';
import {
  DEFAULT_ACADEMIC_YEAR,
  FORM_LEVEL_NUMBERS,
  MRSM_KUANTAN_CLASSES,
} from '../../constants/classes';
import { DSKP_KSSM_THEMES } from '../../constants/dskpThemes';
import { RECORD_STATUS_META } from '../../constants/readingSources';
import { useAppShell } from '../../context/AppShellContext';
import { isSupabaseConfigured } from '../../lib/supabase';
import { adminService, type AdminOverviewStats } from '../../services/adminService';
import { downloadRecordsCsv } from '../../services/reportService';
import { verificationService, type ReviewQueueItem } from '../../services/verificationService';
import type {
  AccountStatus,
  AuditLogRow,
  ProfileRow,
  SemesterRow,
  SystemSettingsRow,
  TeacherAccessRow,
  TeacherAccessScope,
} from '../../types/database';

/** Dashboard Super Admin Sebenar */
export function AdminDashboardPage() {
  const [stats, setStats] = useState<AdminOverviewStats | null>(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const loadStats = async () => {
    if (!isSupabaseConfigured) return;
    setLoading(true);
    setErrorMsg(null);
    const res = await adminService.fetchOverviewStats();
    setLoading(false);
    if (res.error) setErrorMsg(res.error);
    if (res.data) setStats(res.data);
  };

  useEffect(() => {
    void loadStats();
  }, []);

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="rounded-2xl border border-[#D8E1E8] bg-gradient-to-r from-[#102A43] to-[#064B3B] p-6 text-white shadow-sm">
        <p className="text-xs font-bold uppercase tracking-widest text-[#F2DC9B]">
          Portal Super Admin · Unit Bahasa Melayu MRSM Kuantan
        </p>
        <h1 className="mt-1 text-2xl font-extrabold">
          Pusat Kawalan Sistem BACAANKU ({DEFAULT_ACADEMIC_YEAR})
        </h1>
        <p className="mt-1 text-xs text-[#D2EFE4]">
          Pengurusan akaun pengguna, 30 kelas, {DSKP_KSSM_THEMES.length} tema DSKP rasmi,
          takwim semester 2027, akses lalai guru (`teacher_access`) dan audit keselamatan.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Link
            to="/admin/pengguna"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#087A55] px-4 py-2 text-xs font-bold text-white hover:bg-[#076849]"
          >
            <Users className="h-4 w-4" />
            Aktifkan Akaun Pengguna
          </Link>
          <Link
            to="/admin/akses"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#D6A63A] px-4 py-2 text-xs font-bold text-[#102A43] hover:bg-[#E2B854]"
          >
            <Shield className="h-4 w-4" />
            Urus Akses Lalai Guru
          </Link>
          <Link
            to="/admin/semester"
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/25 bg-white/10 px-4 py-2 text-xs font-semibold text-white hover:bg-white/15"
          >
            <Calendar className="h-4 w-4" />
            Takwim Semester 2027
          </Link>
        </div>
      </div>

      {!isSupabaseConfigured ? (
        <EmptyState
          title="Menunggu Sambungan Supabase"
          description="Dashboard Super Admin tidak memaparkan angka rekaan. Sambungkan projek Supabase (.env) untuk melihat bilangan sebenar pelajar, guru aktif, akaun menunggu pengaktifan dan pecahan status rekod bacaan seluruh MRSM Kuantan."
        />
      ) : loading ? (
        <LoadingState label="Memuatkan statistik keseluruhan MRSM Kuantan…" />
      ) : errorMsg ? (
        <ErrorState message={errorMsg} onRetry={() => void loadStats()} />
      ) : stats ? (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-5">
          <div className="rounded-xl border border-[#D8E1E8] bg-white p-4">
            <p className="text-xs font-semibold text-[#657786]">Pelajar Aktif</p>
            <p className="mt-1 font-mono text-2xl font-extrabold text-[#102A43]">
              {stats.activeStudents} / {stats.totalStudents}
            </p>
          </div>
          <div className="rounded-xl border border-[#F2DC9B] bg-[#FDF8EC] p-4">
            <p className="text-xs font-semibold text-[#975A16]">Menunggu Aktif</p>
            <p className="mt-1 font-mono text-2xl font-extrabold text-[#B7791F]">
              {stats.pendingAccounts}
            </p>
          </div>
          <div className="rounded-xl border border-[#A5DFC9] bg-[#EDF7F3] p-4">
            <p className="text-xs font-semibold text-[#064B3B]">Guru Aktif</p>
            <p className="mt-1 font-mono text-2xl font-extrabold text-[#087A55]">
              {stats.activeTeachers}
            </p>
          </div>
          <div className="rounded-xl border border-[#D8E1E8] bg-white p-4">
            <p className="text-xs font-semibold text-[#657786]">Kelas Aktif</p>
            <p className="mt-1 font-mono text-2xl font-extrabold text-[#102A43]">
              {stats.totalClasses}
            </p>
          </div>
          <div className="rounded-xl border border-[#A5DFC9] bg-[#EDF7F3] p-4 col-span-2 md:col-span-1">
            <p className="text-xs font-semibold text-[#064B3B]">Rekod Disahkan</p>
            <p className="mt-1 font-mono text-2xl font-extrabold text-[#21865B]">
              {stats.recordsByStatus.approved}
            </p>
          </div>
        </div>
      ) : null}
    </div>
  );
}

/** Pengurusan Pengguna Sebenar (Aktifkan / Gantung Akaun dengan ConfirmDialog) */
export function AdminUsersPage() {
  const { authProfile } = useAppShell();
  const [profiles, setProfiles] = useState<ProfileRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [pendingAction, setPendingAction] = useState<{
    profile: ProfileRow;
    actionType: 'status' | 'promote_teacher';
    nextStatus?: AccountStatus;
  } | null>(null);
  const [busy, setBusy] = useState(false);

  const loadProfiles = async () => {
    if (!isSupabaseConfigured) return;
    setLoading(true);
    setErrorMsg(null);
    const res = await adminService.fetchAllProfiles();
    setLoading(false);
    if (res.error) setErrorMsg(res.error);
    if (res.data) setProfiles(res.data);
  };

  useEffect(() => {
    void loadProfiles();
  }, []);

  const executeStatusUpdate = async () => {
    if (!pendingAction) return;
    setBusy(true);
    const res =
      pendingAction.actionType === 'promote_teacher'
        ? await adminService.promoteToTeacherWithDefaultAccess(
            pendingAction.profile.id,
            authProfile?.id ?? ''
          )
        : await adminService.updateAccountStatus(
            pendingAction.profile.id,
            pendingAction.nextStatus ?? 'active'
          );
    setBusy(false);
    setPendingAction(null);
    if (res.error) {
      setErrorMsg(res.error);
      return;
    }
    await loadProfiles();
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="rounded-2xl border border-[#D8E1E8] bg-white p-6 shadow-sm">
        <h1 className="text-2xl font-bold text-[#102A43]">
          Pengurusan Pengguna (Pelajar, Guru &amp; Super Admin)
        </h1>
        <p className="mt-1 text-sm text-[#657786]">
          Aktifkan akaun pelajar baharu selepas semakan pendaftaran atau gantung akaun
          tanpa memadam rekod bacaan sedia ada.
        </p>
      </div>

      {!isSupabaseConfigured ? (
        <EmptyState
          title="Menunggu Sambungan Supabase"
          description="Senarai akaun pengguna sebenar daripada jadual profiles akan dipaparkan di sini selepas Supabase disambungkan."
        />
      ) : loading ? (
        <LoadingState label="Memuatkan senarai akaun pengguna…" />
      ) : errorMsg ? (
        <ErrorState message={errorMsg} onRetry={() => void loadProfiles()} />
      ) : profiles.length === 0 ? (
        <EmptyState
          title="Belum Ada Pengguna Berdaftar"
          description="Akaun pelajar baharu yang mendaftar akan muncul di sini dengan status pending."
        />
      ) : (
        <div className="rounded-2xl border border-[#D8E1E8] bg-white overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#102A43] text-white text-xs uppercase">
                <tr>
                  <th className="px-4 py-3">Nama Penuh</th>
                  <th className="px-4 py-3">Username</th>
                  <th className="px-4 py-3">Peranan</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Tindakan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#D8E1E8]">
                {profiles.map((p) => (
                  <tr key={p.id} className="hover:bg-[#F4F7F5]">
                    <td className="px-4 py-3 font-semibold text-[#102A43]">{p.full_name}</td>
                    <td className="px-4 py-3 font-mono text-xs text-[#657786]">@{p.username}</td>
                    <td className="px-4 py-3 text-xs font-semibold uppercase">{p.role}</td>
                    <td className="px-4 py-3">
                      <span className="rounded-full border border-[#D8E1E8] bg-[#F4F7F5] px-2.5 py-0.5 text-xs font-bold text-[#102A43]">
                        {p.account_status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right space-x-2">
                      {p.account_status !== 'active' && (
                        <button
                          type="button"
                          onClick={() =>
                            setPendingAction({
                              profile: p,
                              actionType: 'status',
                              nextStatus: 'active',
                            })
                          }
                          className="btn-primary py-1 px-2.5 text-xs"
                        >
                          Aktifkan
                        </button>
                      )}
                      {p.role === 'student' && (
                        <button
                          type="button"
                          onClick={() =>
                            setPendingAction({
                              profile: p,
                              actionType: 'promote_teacher',
                            })
                          }
                          className="btn-gold py-1 px-2.5 text-xs"
                        >
                          Lantik Guru + Akses
                        </button>
                      )}
                      {p.account_status !== 'suspended' && p.role !== 'super_admin' && (
                        <button
                          type="button"
                          onClick={() =>
                            setPendingAction({
                              profile: p,
                              actionType: 'status',
                              nextStatus: 'suspended',
                            })
                          }
                          className="btn-danger py-1 px-2.5 text-xs"
                        >
                          Gantung
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(pendingAction)}
        title={
          pendingAction?.actionType === 'promote_teacher'
            ? 'Lantik Sebagai Guru & Aktifkan Akses Lalai?'
            : 'Sahkan Perubahan Status Akaun'
        }
        message={
          pendingAction
            ? pendingAction.actionType === 'promote_teacher'
              ? `Lantik "${pendingAction.profile.full_name}" (@${pendingAction.profile.username}) sebagai GURU AKTIF dengan Akses Lalai (Semua Pelajar) supaya boleh menyemak laporan bacaan individu murid?`
              : `Tukarkan status akaun "${pendingAction.profile.full_name}" (@${pendingAction.profile.username}) kepada "${pendingAction.nextStatus}"?`
            : ''
        }
        tone={pendingAction?.nextStatus === 'suspended' ? 'danger' : 'primary'}
        busy={busy}
        onConfirm={() => void executeStatusUpdate()}
        onCancel={() => setPendingAction(null)}
      />
    </div>
  );
}

export function AdminClassesPage() {
  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="rounded-2xl border border-[#D8E1E8] bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h1 className="text-2xl font-bold text-[#102A43]">
              Pengurusan Kelas &amp; Tingkatan ({DEFAULT_ACADEMIC_YEAR})
            </h1>
            <p className="mt-1 text-sm text-[#657786]">
              30 kelas rasmi MRSM Kuantan: Tingkatan 1 hingga Tingkatan 5 bagi aliran
              Amanah, Bestari, Cemerlang, Dinamik, Efisyen dan Fasih.
            </p>
          </div>
          <span className="rounded-full border border-[#A5DFC9] bg-[#EDF7F3] px-3 py-1 font-mono text-xs font-bold text-[#064B3B]">
            {MRSM_KUANTAN_CLASSES.length} Kelas Rasmi
          </span>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-5">
          {FORM_LEVEL_NUMBERS.map((formLevel) => (
            <div
              key={formLevel}
              className="rounded-xl border border-[#D8E1E8] bg-[#F4F7F5]/70 p-3.5"
            >
              <h2 className="text-xs font-extrabold uppercase tracking-wider text-[#064B3B] border-b border-[#D8E1E8] pb-2 mb-2.5">
                Tingkatan {formLevel}
              </h2>
              <ul className="space-y-1.5 text-sm">
                {MRSM_KUANTAN_CLASSES.filter((c) => c.formLevel === formLevel).map(
                  (cls) => (
                    <li
                      key={cls.code}
                      className="rounded-md border border-[#D8E1E8] bg-white px-2.5 py-1.5 font-medium text-[#102A43]"
                    >
                      {cls.displayName}
                    </li>
                  )
                )}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function AdminThemesPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="rounded-2xl border border-[#D8E1E8] bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h1 className="text-2xl font-bold text-[#102A43]">
              Pengurusan Tema DSKP KSSM Rasmi
            </h1>
            <p className="mt-1 text-sm text-[#657786]">
              Senarai tema yang telah disahkan oleh pemilik projek MRSM Kuantan dan
              dimasukkan dalam <code className="font-mono">supabase/seed/reference_data.sql</code>.
            </p>
          </div>
          <span className="rounded-full border border-[#A5DFC9] bg-[#EDF7F3] px-3 py-1 font-mono text-xs font-bold text-[#064B3B]">
            {DSKP_KSSM_THEMES.length} Tema Disahkan
          </span>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-2 sm:grid-cols-2">
          {DSKP_KSSM_THEMES.map((theme) => (
            <div
              key={theme.sequenceNo}
              className="flex items-center gap-3 rounded-lg border border-[#D8E1E8] bg-[#F4F7F5]/60 px-3 py-2 text-sm"
            >
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[#087A55] font-mono text-xs font-bold text-white">
                {theme.sequenceNo}
              </span>
              <span className="font-medium text-[#102A43]">{theme.name}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function AdminSemestersPage() {
  const [semesters, setSemesters] = useState<SemesterRow[]>([]);
  const [sem1Start, setSem1Start] = useState('2027-01-04');
  const [sem1End, setSem1End] = useState('2027-06-30');
  const [sem2Start, setSem2Start] = useState('2027-07-01');
  const [sem2End, setSem2End] = useState('2027-12-15');
  const [activeSem, setActiveSem] = useState<1 | 2>(1);
  const [notice, setNotice] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    void (async () => {
      const res = await adminService.fetchSemesters();
      if (res.data && res.data.semesters.length > 0) {
        setSemesters(res.data.semesters);
        const s1 = res.data.semesters.find((s) => s.semester_number === 1);
        const s2 = res.data.semesters.find((s) => s.semester_number === 2);
        if (s1) {
          setSem1Start(s1.start_date);
          setSem1End(s1.end_date);
          if (s1.is_active) setActiveSem(1);
        }
        if (s2) {
          setSem2Start(s2.start_date);
          setSem2End(s2.end_date);
          if (s2.is_active) setActiveSem(2);
        }
      }
    })();
  }, []);

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setNotice(null);

    if (sem1End < sem1Start || sem2End < sem2Start) {
      setNotice('Tarikh tamat semester tidak boleh lebih awal daripada tarikh mula.');
      return;
    }

    if (!isSupabaseConfigured) {
      setNotice(
        'Tarikh Semester 1 & 2 (2027) telah disahkan di borang. Sambungkan projek Supabase (.env) untuk menyimpan perubahan ini ke jadual `semesters`.'
      );
      return;
    }

    const s1 = semesters.find((s) => s.semester_number === 1);
    const s2 = semesters.find((s) => s.semester_number === 2);
    if (!s1 || !s2) {
      setNotice('Rekod semester 2027 belum dijumpai dalam pangkalan data. Jalankan seed terlebih dahulu.');
      return;
    }

    setSaving(true);
    const [r1, r2] = await Promise.all([
      adminService.updateSemesterDates({
        semesterId: s1.id,
        startDate: sem1Start,
        endDate: sem1End,
        isActive: activeSem === 1,
      }),
      adminService.updateSemesterDates({
        semesterId: s2.id,
        startDate: sem2Start,
        endDate: sem2End,
        isActive: activeSem === 2,
      }),
    ]);
    setSaving(false);

    if (r1.error || r2.error) {
      setNotice(r1.error ?? r2.error);
      return;
    }
    setNotice('Tarikh Semester 1 & Semester 2 (2027) berjaya disimpan ke Supabase.');
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="rounded-2xl border border-[#D8E1E8] bg-white p-6 shadow-sm">
        <div className="flex items-center gap-3 mb-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EDF7F3] text-[#087A55]">
            <Calendar className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-[#102A43]">
              Pengurusan Tahun Akademik {DEFAULT_ACADEMIC_YEAR} &amp; Semester
            </h1>
            <p className="text-xs text-[#657786]">
              Tetapkan tarikh mula dan tamat Semester 1 &amp; Semester 2 menggunakan Date
              Picker. Rekod semester terdahulu dikekalkan sebagai arkib tanpa pemadaman.
            </p>
          </div>
        </div>

        <form onSubmit={handleSave} className="space-y-5">
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <div className="rounded-xl border border-[#D8E1E8] bg-[#F4F7F5]/60 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-[#102A43]">Semester 1 · 2027</h2>
                <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#064B3B]">
                  <input
                    type="radio"
                    name="active-sem"
                    checked={activeSem === 1}
                    onChange={() => setActiveSem(1)}
                  />
                  Semester Aktif
                </label>
              </div>
              <div>
                <label className="block text-xs font-bold text-[#657786] mb-1">
                  Tarikh Mula Semester 1
                </label>
                <input
                  type="date"
                  value={sem1Start}
                  onChange={(e) => setSem1Start(e.target.value)}
                  className="book-input font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#657786] mb-1">
                  Tarikh Tamat Semester 1
                </label>
                <input
                  type="date"
                  value={sem1End}
                  onChange={(e) => setSem1End(e.target.value)}
                  className="book-input font-mono"
                />
              </div>
            </div>

            <div className="rounded-xl border border-[#D8E1E8] bg-[#F4F7F5]/60 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-[#102A43]">Semester 2 · 2027</h2>
                <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#064B3B]">
                  <input
                    type="radio"
                    name="active-sem"
                    checked={activeSem === 2}
                    onChange={() => setActiveSem(2)}
                  />
                  Semester Aktif
                </label>
              </div>
              <div>
                <label className="block text-xs font-bold text-[#657786] mb-1">
                  Tarikh Mula Semester 2
                </label>
                <input
                  type="date"
                  value={sem2Start}
                  onChange={(e) => setSem2Start(e.target.value)}
                  className="book-input font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#657786] mb-1">
                  Tarikh Tamat Semester 2
                </label>
                <input
                  type="date"
                  value={sem2End}
                  onChange={(e) => setSem2End(e.target.value)}
                  className="book-input font-mono"
                />
              </div>
            </div>
          </div>

          {notice && (
            <div className="rounded-xl border border-[#F2DC9B] bg-[#FDF8EC] p-3 text-xs text-[#975A16] flex items-start gap-2">
              <Info className="h-4 w-4 shrink-0 mt-0.5 text-[#B7791F]" />
              <span>{notice}</span>
            </div>
          )}

          <div className="flex justify-end">
            <button type="submit" disabled={saving} className="btn-primary">
              <CheckCircle2 className="h-4 w-4" />
              {saving ? 'Menyimpan…' : 'Simpan Takwim Semester 2027'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function AdminAccessPage() {
  const { authProfile } = useAppShell();
  const [teachers, setTeachers] = useState<ProfileRow[]>([]);
  const [accesses, setAccesses] = useState<TeacherAccessRow[]>([]);
  const [teacherId, setTeacherId] = useState('');
  const [scopeType, setScopeType] = useState<TeacherAccessScope>('all_students');
  const [classId, setClassId] = useState('');
  const [notice, setNotice] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const loadData = async () => {
    const res = await adminService.fetchTeacherAccessList();
    if (res.data) {
      setTeachers(res.data.teachers);
      setAccesses(res.data.accesses);
    }
  };

  useEffect(() => {
    void loadData();
  }, []);

  const handleGrant = async (e: FormEvent) => {
    e.preventDefault();
    setNotice(null);

    if (!isSupabaseConfigured) {
      setNotice(
        'Sambungkan Supabase (.env) untuk menyimpan kebenaran teacher_access secara terus ke PostgreSQL.'
      );
      return;
    }

    if (!teacherId) {
      setNotice('Sila pilih guru terlebih dahulu.');
      return;
    }

    setSaving(true);
    const res = await adminService.grantTeacherAccess({
      teacherId,
      scopeType,
      classId: scopeType === 'class' ? classId : null,
      grantedBy: authProfile?.id ?? '',
    });
    setSaving(false);

    if (res.error) {
      setNotice(res.error);
      return;
    }
    setNotice('Kebenaran teacher_access berjaya diaktifkan.');
    await loadData();
  };

  const handleRevoke = async (accessId: string) => {
    const res = await adminService.revokeTeacherAccess(accessId);
    if (res.error) {
      setNotice(res.error);
      return;
    }
    await loadData();
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="rounded-2xl border border-[#D8E1E8] bg-white p-6 shadow-sm">
        <div className="flex items-center gap-3 mb-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EDF7F3] text-[#087A55]">
            <Shield className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-[#102A43]">
              Akses Lalai Guru (<code className="font-mono text-lg">teacher_access</code>)
            </h1>
            <p className="text-xs text-[#657786]">
              Berikan akses semakan laporan bacaan individu murid kepada guru aktif MRSM
              Kuantan secara menyeluruh (Semua Pelajar), mengikut kelas, atau pelajar tertentu.
            </p>
          </div>
        </div>

        <form onSubmit={handleGrant} className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wide text-[#102A43] mb-1.5">
              Pilih Guru Berdaftar
            </label>
            <select
              value={teacherId}
              onChange={(e) => setTeacherId(e.target.value)}
              className="book-input"
            >
              <option value="">— Pilih Guru —</option>
              {teachers.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.full_name} ({t.email ?? t.username})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wide text-[#102A43] mb-1.5">
              Skop Akses Guru
            </label>
            <select
              value={scopeType}
              onChange={(e) => setScopeType(e.target.value as TeacherAccessScope)}
              className="book-input"
            >
              <option value="all_students">
                Akses Lalai – Semua Pelajar MRSM Kuantan
              </option>
              <option value="class">Mengikut Kelas Tertentu</option>
              <option value="student">Pelajar Individu</option>
            </select>
          </div>

          <div className="flex items-end">
            <button type="submit" disabled={saving} className="btn-primary w-full">
              <UserCheck className="h-4 w-4" />
              {saving ? 'Menyimpan…' : 'Aktifkan Akses Guru'}
            </button>
          </div>

          {scopeType === 'class' && (
            <div className="md:col-span-3">
              <label className="block text-xs font-bold uppercase tracking-wide text-[#102A43] mb-1.5">
                ID / Nama Kelas Sasaran
              </label>
              <input
                type="text"
                value={classId}
                onChange={(e) => setClassId(e.target.value)}
                placeholder="UUID kelas daripada jadual classes"
                className="book-input font-mono"
              />
            </div>
          )}
        </form>

        {notice && (
          <div className="mt-4 rounded-xl border border-[#F2DC9B] bg-[#FDF8EC] p-3 text-xs text-[#975A16]">
            {notice}
          </div>
        )}
      </div>

      <div className="rounded-2xl border border-[#D8E1E8] bg-white p-6 shadow-sm">
        <h2 className="text-sm font-bold uppercase tracking-wider text-[#102A43] mb-4">
          Senarai Rekod Akses Guru Aktif ({accesses.length})
        </h2>
        {!isSupabaseConfigured ? (
          <EmptyState
            title="Menunggu Sambungan Supabase"
            description="Senarai sebenar rekod teacher_access aktif akan dipaparkan di sini selepas projek Supabase disambungkan."
          />
        ) : accesses.length === 0 ? (
          <EmptyState
            title="Belum Ada Rekod Akses Guru"
            description="Gunakan borang di atas untuk memberikan akses lalai kepada guru berdaftar."
          />
        ) : (
          <div className="space-y-2">
            {accesses.map((acc) => {
              const teacher = teachers.find((t) => t.id === acc.teacher_id);
              return (
                <div
                  key={acc.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#D8E1E8] bg-[#F4F7F5]/60 px-4 py-3 text-sm"
                >
                  <div>
                    <span className="font-bold text-[#102A43]">
                      {teacher?.full_name ?? acc.teacher_id}
                    </span>
                    <span className="ml-2 rounded-full bg-[#EDF7F3] px-2.5 py-0.5 text-xs font-semibold text-[#064B3B]">
                      Skop: {acc.scope_type}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => void handleRevoke(acc.id)}
                    className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1 text-xs font-semibold text-[#C0392B] hover:bg-rose-100"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Tarik Balik
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

/** Laporan Keseluruhan MRSM Kuantan (Eksport Excel/CSV & PDF) */
export function AdminReportsPage() {
  const [records, setRecords] = useState<ReviewQueueItem[]>([]);

  useEffect(() => {
    void (async () => {
      const res = await verificationService.fetchReviewQueue('all');
      if (res.data) setRecords(res.data);
    })();
  }, []);

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="rounded-2xl border border-[#D8E1E8] bg-white p-6 shadow-sm">
        <h1 className="text-2xl font-bold text-[#102A43]">
          Laporan Keseluruhan MRSM Kuantan
        </h1>
        <p className="mt-1 text-sm text-[#657786]">
          Eksport rekod bacaan seluruh maktab mengikut tahun akademik dan semester ke
          format CSV/Excel atau cetak PDF rasmi untuk Unit Bahasa Melayu.
        </p>

        <div className="mt-5 flex flex-wrap gap-3">
          <button
            type="button"
            disabled={records.length === 0}
            onClick={() =>
              downloadRecordsCsv(
                records.map((r) => ({
                  studentName: r.student_name,
                  className: r.class_name,
                  sequenceNo: r.sequence_no,
                  readingDate: r.reading_date ?? '',
                  themeName: r.theme_name_snapshot ?? '',
                  materialTitle: r.material_title,
                  sourceType: r.source_type,
                  statusLabel: RECORD_STATUS_META[r.status].label,
                  submittedAt: r.submitted_at ?? '',
                })),
                'BACAANKU-Laporan-MRSM-Kuantan'
              )
            }
            className="btn-primary"
          >
            <FileSpreadsheet className="h-4 w-4" />
            Muat Turun Laporan Maktab CSV/Excel ({records.length} rekod)
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="btn-secondary"
          >
            <Printer className="h-4 w-4" />
            Cetak / Simpan PDF
          </button>
        </div>
      </div>
    </div>
  );
}

/** Tetapan Sistem & Audit Log Sebenar */
export function AdminSettingsPage() {
  const [settings, setSettings] = useState<SystemSettingsRow[]>([]);
  const [logs, setLogs] = useState<AuditLogRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const loadData = async () => {
    if (!isSupabaseConfigured) return;
    setLoading(true);
    setErrorMsg(null);
    const res = await adminService.fetchSettingsAndAuditLogs();
    setLoading(false);
    if (res.error) setErrorMsg(res.error);
    if (res.data) {
      setSettings(res.data.settings);
      setLogs(res.data.logs);
    }
  };

  useEffect(() => {
    void loadData();
  }, []);

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="rounded-2xl border border-[#D8E1E8] bg-white p-6 shadow-sm">
        <h1 className="text-2xl font-bold text-[#102A43]">
          Tetapan Sistem &amp; Audit Log
        </h1>
        <p className="mt-1 text-xs text-[#657786]">
          Tetapan bukan rahsia (<code className="font-mono">system_settings</code>) dan
          jejak audit keselamatan (<code className="font-mono">audit_logs</code>).
        </p>
      </div>

      {!isSupabaseConfigured ? (
        <EmptyState
          title="Menunggu Sambungan Supabase"
          description="Tetapan sistem dan 50 rekod audit keselamatan terkini akan dimuat terus daripada PostgreSQL Supabase selepas .env dikonfigurasikan."
        />
      ) : loading ? (
        <LoadingState label="Memuatkan tetapan sistem & audit log…" />
      ) : errorMsg ? (
        <ErrorState message={errorMsg} onRetry={() => void loadData()} />
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="rounded-2xl border border-[#D8E1E8] bg-white p-5 shadow-sm">
            <h2 className="text-sm font-bold uppercase tracking-wider text-[#102A43] mb-3">
              Tetapan Sistem ({settings.length})
            </h2>
            <div className="divide-y divide-[#D8E1E8] text-xs">
              {settings.map((s) => (
                <div key={s.key} className="py-2.5 flex justify-between gap-3">
                  <code className="font-mono font-semibold text-[#064B3B]">{s.key}</code>
                  <code className="font-mono text-[#657786] text-right">
                    {JSON.stringify(s.value)}
                  </code>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-[#D8E1E8] bg-white p-5 shadow-sm">
            <h2 className="text-sm font-bold uppercase tracking-wider text-[#102A43] mb-3">
              Audit Log Terkini ({logs.length})
            </h2>
            {logs.length === 0 ? (
              <p className="text-xs text-[#657786]">Belum ada rekod audit.</p>
            ) : (
              <div className="divide-y divide-[#D8E1E8] text-xs">
                {logs.map((log) => (
                  <div key={log.id} className="py-2">
                    <div className="flex justify-between gap-2">
                      <span className="font-bold text-[#102A43]">{log.action}</span>
                      <span className="font-mono text-[11px] text-[#657786]">
                        {log.created_at}
                      </span>
                    </div>
                    <p className="text-[#657786]">Entiti: {log.entity_type}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
