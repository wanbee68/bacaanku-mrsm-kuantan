export interface DskpThemeReference {
  sequenceNo: number;
  name: string;
}

/**
 * Senarai rasmi Tema DSKP KSSM yang disahkan oleh pemilik projek MRSM Kuantan.
 * Tiada tema rekaan ditambah. Dalam pangkalan data Supabase, jadual `themes`
 * disegerakkan daripada senarai ini dan boleh diurus oleh Super Admin.
 */
export const DSKP_KSSM_THEMES: readonly DskpThemeReference[] = [
  { sequenceNo: 1, name: 'Kebersihan dan Kesihatan' },
  { sequenceNo: 2, name: 'Sukan dan Rekreasi' },
  { sequenceNo: 3, name: 'Kerjaya' },
  { sequenceNo: 4, name: 'Perpaduan' },
  { sequenceNo: 5, name: 'Jati Diri dan Kewarganegaraan' },
  { sequenceNo: 6, name: 'Alam Sekitar dan Teknologi Hijau' },
  { sequenceNo: 7, name: 'Sains, Teknologi dan Inovasi' },
  { sequenceNo: 8, name: 'Bahasa, Kebudayaan dan Kesusasteraan' },
  { sequenceNo: 9, name: 'Pelancongan' },
  { sequenceNo: 10, name: 'Ekonomi dan Pengurusan Kewangan' },
  { sequenceNo: 11, name: 'Pertanian, Penternakan dan Perikanan' },
  { sequenceNo: 12, name: 'Keselamatan' },
  { sequenceNo: 13, name: 'Perindustrian' },
  { sequenceNo: 14, name: 'Pendidikan' },
  { sequenceNo: 15, name: 'Integriti' },
  { sequenceNo: 16, name: 'Sejarah dan Warisan' },
  { sequenceNo: 17, name: 'Pentadbiran dan Politik' },
] as const;

export function getThemeNameBySequence(sequenceNo: number | ''): string {
  if (sequenceNo === '') return '';
  return DSKP_KSSM_THEMES.find((t) => t.sequenceNo === sequenceNo)?.name ?? '';
}
