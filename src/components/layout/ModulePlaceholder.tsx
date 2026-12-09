import { Database, Layers, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

interface ModulePlaceholderProps {
  title: string;
  roleLabel: string;
  phaseLabel: string;
  description: string;
  plannedCapabilities: string[];
  relatedTables: string[];
  quickLink?: {
    label: string;
    to: string;
  };
}

/**
 * Paparan rangka modul untuk Fasa 2–6.
 * Mematuhi larangan Spesifikasi Induk Bahagian 11:
 * Tidak memaparkan statistik palsu, data rekaan atau butang demo yang tidak berfungsi.
 */
export function ModulePlaceholder({
  title,
  roleLabel,
  phaseLabel,
  description,
  plannedCapabilities,
  relatedTables,
  quickLink,
}: ModulePlaceholderProps) {
  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emeraldAcademic-50 px-3 py-1 text-xs font-bold text-emeraldAcademic-800 border border-emeraldAcademic-200">
            <Layers className="h-3.5 w-3.5" />
            Portal {roleLabel}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-goldAcademic-50 px-3 py-1 text-xs font-bold text-goldAcademic-700 border border-goldAcademic-200">
            <Database className="h-3.5 w-3.5" />
            Dijadualkan: {phaseLabel} (Integrasi Supabase)
          </span>
        </div>

        <h1 className="mt-4 font-serif text-2xl font-bold text-navyAcademic-900">
          {title}
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">
          {description}
        </p>

        <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50/70 p-4 text-xs text-amber-900 leading-relaxed">
          <strong>Status Pembangunan Semasa (Fasa 1):</strong> Modul ini dibina sebagai
          struktur navigasi dan seni bina aplikasi sebenar. Tiada data contoh palsu atau
          pangkalan data olokan dipaparkan. Fungsi sebenar akan diaktifkan sebaik sahaja
          sambungan Supabase PostgreSQL, Auth dan RLS dilengkapkan pada {phaseLabel}.
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
            <h2 className="text-xs font-bold uppercase tracking-wider text-navyAcademic-800">
              Skop Fungsi Sebenar Mengikut Spesifikasi
            </h2>
            <ul className="mt-3 space-y-2 text-sm text-slate-700">
              {plannedCapabilities.map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emeraldAcademic-700" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
            <h2 className="text-xs font-bold uppercase tracking-wider text-navyAcademic-800">
              Jadual PostgreSQL Supabase Berkaitan
            </h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {relatedTables.map((tbl) => (
                <code
                  key={tbl}
                  className="rounded-md border border-slate-300 bg-white px-2.5 py-1 font-mono text-xs font-medium text-emeraldAcademic-900"
                >
                  {tbl}
                </code>
              ))}
            </div>
            <p className="mt-3 text-xs text-slate-500">
              Semua kontrak jenis TypeScript telah disediakan dalam{' '}
              <code className="font-mono text-slate-700">src/types/database.ts</code>.
            </p>
          </div>
        </div>

        {quickLink && (
          <div className="mt-6 flex justify-end">
            <Link to={quickLink.to} className="btn-primary">
              {quickLink.label}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
