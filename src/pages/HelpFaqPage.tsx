import { Link } from 'react-router-dom';
import { ArrowLeft, HelpCircle } from 'lucide-react';
import { DSKP_KSSM_THEMES } from '../constants/dskpThemes';
import { MAX_ATTACHMENT_SIZE_MB, MAX_RECORDS_PER_SEMESTER } from '../constants/readingSources';

const FAQ_ITEMS = [
  {
    q: 'Berapakah kapasiti rekod bacaan bagi setiap pelajar?',
    a: `Setiap pelajar mempunyai kapasiti ${MAX_RECORDS_PER_SEMESTER} rekod bacaan bagi Semester 1 dan ${MAX_RECORDS_PER_SEMESTER} rekod bagi Semester 2 (jumlah sehingga ${MAX_RECORDS_PER_SEMESTER * 2} rekod setahun). Rekod semester terdahulu dikekalkan sebagai arkib.`,
  },
  {
    q: 'Apakah jenis fail bukti bacaan yang dibenarkan?',
    a: `Hanya fail berformat JPEG (.jpg / .jpeg) dan PDF (.pdf) sahaja yang dibenarkan, dengan had maksimum ${MAX_ATTACHMENT_SIZE_MB} MB bagi setiap fail.`,
  },
  {
    q: 'Bagaimanakah guru menyemak dan mengesahkan rekod bacaan pelajar?',
    a: 'Selepas pelajar menekan Hantar untuk Semakan, guru berdaftar yang diberikan akses melalui jadual teacher_access boleh membuka laporan bacaan individu, menyemak isi dan lampiran, lalu memilih SAHKAN, PERLU PEMBETULAN atau TOLAK dengan ulasan rasmi.',
  },
  {
    q: 'Mengapa akaun pelajar baharu belum boleh log masuk serta-merta?',
    a: 'Bagi menjamin keselamatan data pelajar MRSM Kuantan dan mengelakkan pendaftaran berganda, akaun baharu berstatus Menunggu Pengaktifan sehingga diaktifkan oleh Super Admin atau guru yang diberi kuasa.',
  },
];

export function HelpFaqPage() {
  return (
    <div className="min-h-screen bg-[#F4F7F5] px-4 py-10">
      <div className="mx-auto max-w-3xl space-y-6">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#657786] hover:text-[#087A55]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Kembali ke Portal Utama
        </Link>

        <div className="rounded-2xl border border-[#D8E1E8] bg-white p-6 sm:p-8 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EDF7F3] text-[#087A55]">
              <HelpCircle className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-[#102A43]">
                Bantuan &amp; Soalan Lazim (FAQ)
              </h1>
              <p className="text-xs text-[#657786]">
                BACAANKU · Unit Bahasa Melayu MRSM Kuantan ({DSKP_KSSM_THEMES.length} Tema DSKP Rasmi)
              </p>
            </div>
          </div>

          <div className="mt-6 space-y-4">
            {FAQ_ITEMS.map((item) => (
              <div
                key={item.q}
                className="rounded-xl border border-[#D8E1E8] bg-[#F4F7F5]/60 p-4"
              >
                <h2 className="text-sm font-bold text-[#102A43]">{item.q}</h2>
                <p className="mt-1.5 text-sm leading-relaxed text-[#657786]">{item.a}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
