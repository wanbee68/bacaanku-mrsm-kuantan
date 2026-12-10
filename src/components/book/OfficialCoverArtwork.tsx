import type { BookCoverIdentity } from '../../types/database';

interface OfficialCoverArtworkProps {
  identity?: Partial<BookCoverIdentity>;
  interactive?: boolean;
  onChangeIdentity?: (patch: Partial<BookCoverIdentity>) => void;
  showSemesterBadge?: boolean;
  className?: string;
}

/**
 * Kulit Utama Rasmi BACAANKU MRSM Kuantan berasaskan imej rasmi yang dibekalkan.
 * - Kotak logo kiri (28.45%, 2.25%): Logo Rasmi MARA (/assets/logo-mara.png)
 * - Kotak logo kanan (54.01%, 2.25%): Logo Rasmi MRSM (/assets/logo-mrsm.webp)
 * - 4 garisan identiti: NAMA PENUH, NAMA TIMANGAN, KELAS, TINGKATAN
 */
export function OfficialCoverArtwork({
  identity,
  interactive = false,
  onChangeIdentity,
  showSemesterBadge = true,
  className = '',
}: OfficialCoverArtworkProps) {
  const fullName = identity?.fullName ?? '';
  const nickname = identity?.nickname ?? '';
  const classNameValue = identity?.className ?? '';
  const formLevel = identity?.formLevel ?? '';
  const semesterNumber = identity?.semesterNumber ?? 1;
  const academicYear = identity?.academicYear ?? '2027';
  const baseUrl = import.meta.env.BASE_URL;

  return (
    <div
      className={`relative w-full overflow-hidden rounded-2xl border-2 border-[#D6A63A] bg-[#0A1C2E] shadow-2xl select-none ${className}`}
      style={{ aspectRatio: '724 / 1024' }}
    >
      {/* Imej Latar Rasmi Kulit BACAANKU MRSM Kuantan */}
      <img
        src={`${baseUrl}assets/cover-bacaanku-mrsm-kuantan.jpg`}
        alt="Kulit Rasmi Buku Rekod Bacaan Digital BACAANKU – Maktab Rendah Sains MARA Kuantan"
        className="h-full w-full object-cover"
      />

      {/* Slot Logo Rasmi MARA (Kotak putih berbingkai emas kiri atas) */}
      <div
        className="absolute flex items-center justify-center p-[0.6%]"
        style={{
          left: '28.5%',
          top: '2.3%',
          width: '18.2%',
          height: '6.8%',
        }}
      >
        <img
          src={`${baseUrl}assets/logo-mara.png`}
          alt="Logo Rasmi MARA"
          className="max-h-full max-w-full object-contain"
        />
      </div>

      {/* Slot Logo Rasmi MRSM (Kotak putih berbingkai emas kanan atas) */}
      <div
        className="absolute flex items-center justify-center p-[0.6%]"
        style={{
          left: '54.0%',
          top: '2.3%',
          width: '17.7%',
          height: '6.8%',
        }}
      >
        <img
          src={`${baseUrl}assets/logo-mrsm.webp`}
          alt="Logo Rasmi MRSM"
          className="max-h-full max-w-full object-contain"
        />
      </div>

      {/* Lencana Semester & Tahun Akademik di sudut kanan atas kosong (tidak menindih teks MRSM KUANTAN) */}
      {showSemesterBadge && (
        <div
          className="absolute right-[3%] top-[3.6%] rounded-full border border-[#D6A63A]/80 bg-[#102A43]/90 px-2 py-0.5 font-mono text-[9px] sm:text-[10px] font-bold text-[#F2DC9B] shadow"
        >
          SEM {semesterNumber} · {academicYear}
        </div>
      )}

      {/* Garis 1: NAMA PENUH */}
      <div
        className="absolute flex items-end"
        style={{ left: '41.2%', top: '69.2%', width: '48.6%', height: '3.7%' }}
      >
        {interactive && onChangeIdentity ? (
          <input
            type="text"
            aria-label="Nama Penuh Pelajar"
            value={fullName}
            onChange={(e) => onChangeIdentity({ fullName: e.target.value })}
            placeholder="Taip nama penuh…"
            className="w-full bg-transparent px-1 text-[clamp(9px,1.5vw,15px)] font-bold text-[#102A43] placeholder:text-[#657786]/60 focus:bg-white/85 focus:outline-none rounded"
          />
        ) : (
          <span className="w-full truncate px-1 text-[clamp(9px,1.5vw,15px)] font-bold text-[#102A43]">
            {fullName}
          </span>
        )}
      </div>

      {/* Garis 2: NAMA TIMANGAN */}
      <div
        className="absolute flex items-end"
        style={{ left: '41.2%', top: '73.4%', width: '48.6%', height: '3.7%' }}
      >
        {interactive && onChangeIdentity ? (
          <input
            type="text"
            aria-label="Nama Timangan"
            value={nickname}
            onChange={(e) => onChangeIdentity({ nickname: e.target.value })}
            placeholder="Username / nama timangan…"
            className="w-full bg-transparent px-1 font-mono text-[clamp(9px,1.45vw,14px)] font-semibold text-[#064B3B] placeholder:text-[#657786]/60 focus:bg-white/85 focus:outline-none rounded"
          />
        ) : (
          <span className="w-full truncate px-1 font-mono text-[clamp(9px,1.45vw,14px)] font-semibold text-[#064B3B]">
            {nickname}
          </span>
        )}
      </div>

      {/* Garis 3: KELAS */}
      <div
        className="absolute flex items-end"
        style={{ left: '41.2%', top: '77.6%', width: '48.6%', height: '3.7%' }}
      >
        {interactive && onChangeIdentity ? (
          <input
            type="text"
            aria-label="Kelas"
            value={classNameValue}
            onChange={(e) => onChangeIdentity({ className: e.target.value })}
            placeholder="cth: 5 Bestari…"
            className="w-full bg-transparent px-1 text-[clamp(9px,1.45vw,14px)] font-semibold text-[#102A43] placeholder:text-[#657786]/60 focus:bg-white/85 focus:outline-none rounded"
          />
        ) : (
          <span className="w-full truncate px-1 text-[clamp(9px,1.45vw,14px)] font-semibold text-[#102A43]">
            {classNameValue}
          </span>
        )}
      </div>

      {/* Garis 4: TINGKATAN */}
      <div
        className="absolute flex items-end"
        style={{ left: '41.2%', top: '81.8%', width: '48.6%', height: '3.7%' }}
      >
        {interactive && onChangeIdentity ? (
          <input
            type="text"
            aria-label="Tingkatan"
            value={formLevel}
            onChange={(e) => onChangeIdentity({ formLevel: e.target.value })}
            placeholder="cth: Tingkatan 5…"
            className="w-full bg-transparent px-1 text-[clamp(9px,1.45vw,14px)] font-semibold text-[#102A43] placeholder:text-[#657786]/60 focus:bg-white/85 focus:outline-none rounded"
          />
        ) : (
          <span className="w-full truncate px-1 text-[clamp(9px,1.45vw,14px)] font-semibold text-[#102A43]">
            {formLevel}
          </span>
        )}
      </div>
    </div>
  );
}
