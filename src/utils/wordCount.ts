/**
 * Utiliti kiraan patah perkataan bagi ruang Sinopsis (Ringkasan Bahan Bacaan).
 * Ketetapan MRSM Kuantan: 80 hingga 150 patah perkataan.
 */

export const SYNOPSIS_MIN_WORDS = 80;
export const SYNOPSIS_MAX_WORDS = 150;

export type SynopsisWordStatus = 'empty' | 'under' | 'valid' | 'over';

/**
 * Mengira bilangan patah perkataan mengikut piawaian penulisan Bahasa Melayu:
 * - Kata ganda bersempang (cth: kanak-kanak, buku-buku) dikira sebagai 1 patah perkataan.
 * - Tanda baca bersendirian (cth: "-" atau "/") tidak dikira sebagai perkataan.
 */
export function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed
    .split(/\s+/)
    .filter((token) => /[A-Za-z0-9\u00C0-\u024F]/.test(token)).length;
}

export function getSynopsisWordStatus(wordCount: number): SynopsisWordStatus {
  if (wordCount <= 0) return 'empty';
  if (wordCount < SYNOPSIS_MIN_WORDS) return 'under';
  if (wordCount > SYNOPSIS_MAX_WORDS) return 'over';
  return 'valid';
}
