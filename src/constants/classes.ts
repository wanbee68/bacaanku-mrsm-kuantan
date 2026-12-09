/**
 * Senarai rasmi Tingkatan 1–5 dan 6 kelas MRSM Kuantan (30 kelas bagi Tahun Akademik 2027).
 * Disegerakkan daripada jadual `classes` Supabase apabila pangkalan data disambungkan.
 */
export const DEFAULT_ACADEMIC_YEAR = '2027';

export const FORM_LEVEL_NUMBERS = [1, 2, 3, 4, 5] as const;

export const CLASS_STREAM_NAMES = [
  'Amanah',
  'Bestari',
  'Cemerlang',
  'Dinamik',
  'Efisyen',
  'Fasih',
] as const;

export interface ClassReferenceOption {
  code: string;
  formLevel: number;
  streamName: string;
  displayName: string;
}

export const MRSM_KUANTAN_CLASSES: readonly ClassReferenceOption[] =
  FORM_LEVEL_NUMBERS.flatMap((formLevel) =>
    CLASS_STREAM_NAMES.map((streamName) => ({
      code: `${formLevel}-${streamName.toLowerCase()}`,
      formLevel,
      streamName,
      displayName: `${formLevel} ${streamName}`,
    }))
  );

export function getClassesByFormLevel(formLevel: number): ClassReferenceOption[] {
  return MRSM_KUANTAN_CLASSES.filter((c) => c.formLevel === formLevel);
}
