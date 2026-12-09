/**
 * Footer rasmi Dashboard BACAANKU mengikut ketetapan pemilik projek (AGENTS.md).
 * Menggunakan kelas `no-print` supaya tidak mengganggu cetakan PDF rasmi buku rekod.
 */
export function DashboardFooter() {
  return (
    <footer className="no-print mt-auto border-t border-[#D8E1E8] bg-white px-4 py-4 sm:px-6 lg:px-8">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-1.5 text-center text-xs text-[#657786] sm:flex-row sm:text-left">
        <p className="font-semibold text-[#102A43]">
          Dashboard BACAANKU dibangunkan oleh CikguWanBee ©2026
        </p>
        <p>Unit Bahasa Melayu · Maktab Rendah Sains MARA Kuantan</p>
      </div>
    </footer>
  );
}
