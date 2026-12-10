import { useState } from 'react';

interface OfficialLogoSlotProps {
  institution: 'MARA' | 'MRSM';
  variant?: 'light' | 'dark';
  size?: 'sm' | 'md' | 'lg';
}

const BASE_URL = import.meta.env.BASE_URL;

const LOGO_META: Record<
  'MARA' | 'MRSM',
  { sources: string[]; label: string; alt: string }
> = {
  MARA: {
    sources: [
      `${BASE_URL}assets/logo-mara.png`,
      `${BASE_URL}assets/logo-mara.webp`,
      `${BASE_URL}assets/logo-mara.svg`,
    ],
    label: 'LOGO RASMI MARA',
    alt: 'Logo Rasmi Majlis Amanah Rakyat (MARA)',
  },
  MRSM: {
    sources: [
      `${BASE_URL}assets/logo-mrsm.webp`,
      `${BASE_URL}assets/logo-mrsm.png`,
      `${BASE_URL}assets/logo-mrsm.svg`,
    ],
    label: 'LOGO RASMI MRSM',
    alt: 'Logo Rasmi Maktab Rendah Sains MARA (MRSM)',
  },
};

/**
 * Memaparkan fail logo rasmi sebenar daripada /assets/logo-mara.* dan /assets/logo-mrsm.*.
 * Mengikut Spesifikasi Induk Bahagian 2.1: Tidak mereka atau menggantikan logo rasmi dengan ilustrasi AI.
 */
export function OfficialLogoSlot({
  institution,
  variant = 'dark',
  size = 'md',
}: OfficialLogoSlotProps) {
  const [sourceIndex, setSourceIndex] = useState(0);
  const meta = LOGO_META[institution];
  const currentSrc = meta.sources[sourceIndex];

  const imgSizeClasses = {
    sm: 'h-10 max-w-[4.5rem]',
    md: 'h-14 max-w-[6.5rem]',
    lg: 'h-16 sm:h-20 max-w-[8rem]',
  }[size];

  const placeholderSizeClasses = {
    sm: 'h-10 w-16 text-[9px]',
    md: 'h-14 w-24 text-[10px]',
    lg: 'h-16 w-28 sm:h-20 sm:w-32 text-[10px]',
  }[size];

  const boxStyle =
    variant === 'dark'
      ? 'border-goldAcademic-500/50 bg-white/10 text-goldAcademic-100'
      : 'border-slate-300 bg-slate-50 text-slate-600';

  if (currentSrc) {
    return (
      <div className="flex items-center justify-center">
        <img
          src={currentSrc}
          alt={meta.alt}
          className={`${imgSizeClasses} w-auto object-contain drop-shadow-sm`}
          onError={() => setSourceIndex((prev) => prev + 1)}
        />
      </div>
    );
  }

  return (
    <div
      title={`Letakkan fail rasmi di public${meta.sources[0]} atau .png`}
      className={`flex flex-col items-center justify-center rounded-lg border border-dashed px-2 py-1 text-center font-semibold tracking-wide leading-tight ${boxStyle} ${placeholderSizeClasses}`}
    >
      <span>{meta.label}</span>
      <span className="mt-0.5 text-[8px] font-normal opacity-75">
        Fail rasmi sekolah
      </span>
    </div>
  );
}
