import { Link } from 'react-router-dom';
import { ArrowRight, Printer } from 'lucide-react';
import { BookPaginationBar } from '../../components/book/BookPaginationBar';
import { OfficialCoverArtwork } from '../../components/book/OfficialCoverArtwork';
import { CLASS_STREAM_NAMES } from '../../constants/classes';
import {
  FORM_LEVEL_OPTIONS,
  MAX_RECORDS_PER_SEMESTER,
} from '../../constants/readingSources';
import { useAppShell } from '../../context/AppShellContext';
import type { BookPageMode } from '../../types/database';

interface BookCoverPageProps {
  mode?: BookPageMode;
}

/**
 * Kulit Utama Buku Rekod Digital BACAANKU.
 * Menggunakan imej kulit rasmi MRSM Kuantan dengan logo rasmi MARA & MRSM
 * diletakkan tepat pada dua ruang bingkai atas serta medan identiti dinamik pada 4 garisan rasmi.
 */
export function BookCoverPage({ mode = 'screen' }: BookCoverPageProps) {
  const { authProfile, coverIdentity, updateCoverIdentity, activeSemester } =
    useAppShell();
  const isStudent = authProfile?.role === 'student';
  const isNonStudentUser = Boolean(authProfile && authProfile.role !== 'student');
  const isReadOnly = mode === 'readonly' || mode === 'print' || Boolean(authProfile);

  const displayedIdentity = isNonStudentUser
    ? {
        fullName: '',
        nickname: '',
        className: '',
        formLevel: '',
        semesterNumber: activeSemester,
        academicYear: coverIdentity.academicYear,
      }
    : coverIdentity;

  return (
    <div className="mx-auto max-w-4xl">
      {mode === 'screen' && isStudent && <BookPaginationBar currentView="cover" />}

      {mode === 'screen' && isStudent && (
        <div className="no-print mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#A5DFC9] bg-[#EDF7F3] px-4 py-3 text-xs text-[#064B3B]">
          <div>
            <strong>Kulit Utama Rasmi BACAANKU (Semester {activeSemester} · {coverIdentity.academicYear}):</strong>{' '}
            Identiti pelajar dipaparkan secara automatik daripada profil rasmi anda untuk rekod dan simpanan.
          </div>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#087A55]/30 bg-white px-3 py-1.5 font-semibold text-[#064B3B] hover:bg-[#EDF7F3]"
          >
            <Printer className="h-3.5 w-3.5" />
            Cetak Kulit
          </button>
        </div>
      )}

      {/* Kulit Rasmi Berasaskan Imej Sekolah + Logo MARA & MRSM + 4 Garisan Identiti (Pelajar sahaja) */}
      <div className="mx-auto max-w-[640px]">
        <OfficialCoverArtwork
          identity={displayedIdentity}
          interactive={!isReadOnly}
          onChangeIdentity={updateCoverIdentity}
          showSemesterBadge
        />
      </div>

      {/* Panel Suntingan Cepat (Hanya untuk Mod Semakan Belum Log Masuk) */}
      {mode === 'screen' && !isReadOnly && (
        <section
          aria-label="Pilihan Pantas Identiti Kulit"
          className="no-print mx-auto mt-5 max-w-[640px] rounded-xl border border-[#D8E1E8] bg-white p-4 shadow-sm"
        >
          <p className="text-xs font-bold uppercase tracking-wider text-[#102A43] mb-3">
            Pilihan Pantas Tingkatan &amp; Kelas (Disegerakkan Terus ke Kulit di Atas)
          </p>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <select
              aria-label="Pilih Tingkatan"
              value={coverIdentity.formLevel}
              onChange={(e) => updateCoverIdentity({ formLevel: e.target.value })}
              className="book-input text-xs"
            >
              <option value="">Pilih Tingkatan</option>
              {FORM_LEVEL_OPTIONS.map((level) => (
                <option key={level.value} value={level.label}>
                  {level.label}
                </option>
              ))}
            </select>

            <select
              aria-label="Pilih Kelas"
              value={coverIdentity.className}
              onChange={(e) => updateCoverIdentity({ className: e.target.value })}
              className="book-input text-xs"
            >
              <option value="">Pilih Kelas</option>
              {CLASS_STREAM_NAMES.map((stream) => (
                <option key={stream} value={stream}>
                  {stream}
                </option>
              ))}
            </select>

            <input
              type="text"
              aria-label="Tahun Akademik"
              value={coverIdentity.academicYear}
              onChange={(e) => updateCoverIdentity({ academicYear: e.target.value })}
              placeholder="Tahun: 2027"
              className="book-input font-mono text-xs"
            />
          </div>
        </section>
      )}

      {mode === 'screen' && !isNonStudentUser && (
        <div className="no-print mx-auto mt-6 flex max-w-[640px] flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-[#657786]">
            Susunan rasmi: Kulit Utama → Daftar Kandungan → Rekod Bacaan 001 → Lampiran 001
          </p>
          <Link to="/buku/daftar-kandungan" className="btn-primary">
            Buka Daftar Kandungan (1–{MAX_RECORDS_PER_SEMESTER})
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      )}
    </div>
  );
}
