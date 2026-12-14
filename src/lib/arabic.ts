const ARABIC_DIACRITICS =
  /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g;

const ARABIC_INDIC_DIGITS = /[\u0660-\u0669]/g;
const EXTENDED_ARABIC_INDIC_DIGITS = /[\u06F0-\u06F9]/g;

/** Convert Arabic-Indic and extended Arabic-Indic digits to ASCII. */
export function normalizeDigits(input: string): string {
  return input
    .replace(ARABIC_INDIC_DIGITS, (digit) =>
      String.fromCharCode(digit.charCodeAt(0) - 0x0660 + 48),
    )
    .replace(EXTENDED_ARABIC_INDIC_DIGITS, (digit) =>
      String.fromCharCode(digit.charCodeAt(0) - 0x06f0 + 48),
    );
}

/**
 * Normalise Arabic text for search:
 * - lower-case
 * - strip diacritics/tatweel
 * - unify alef forms, ya, ta marbuta
 * - convert Arabic-Indic digits
 * - collapse whitespace
 */
export function normalizeArabic(input: string): string {
  return normalizeDigits(input)
    .toLowerCase()
    .replace(ARABIC_DIACRITICS, "")
    .replace(/[أإآٱ]/g, "ا")
    .replace(/[ىي]/g, "ي")
    .replace(/ة/g, "ه")
    .replace(/ؤ/g, "و")
    .replace(/ئ/g, "ي")
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Build a token/prefix index used for fast partial search. For each token we
 * store the token itself plus its prefixes (min length 2), which lets a simple
 * `array-contains`/client-side filter handle "instant" search.
 */
export function buildSearchKeywords(
  values: Array<string | null | undefined>,
): string[] {
  const keywords = new Set<string>();

  for (const value of values) {
    if (!value) continue;

    for (const rawToken of normalizeArabic(value).split(" ")) {
      const token = rawToken.trim();
      if (token.length < 2) continue;

      keywords.add(token);

      const maxPrefixLength = Math.min(token.length, 12);
      for (let length = 2; length < maxPrefixLength; length += 1) {
        keywords.add(token.slice(0, length));
      }
    }
  }

  return [...keywords].sort();
}

/** Normalise an Egyptian mobile number to local 11-digit form (01xxxxxxxxx). */
export function normalizeEgyptianPhone(input: string): string {
  let digits = normalizeDigits(input).replace(/\D/g, "");

  if (digits.startsWith("0020")) {
    digits = digits.slice(4);
  } else if (digits.startsWith("20") && digits.length === 12) {
    digits = digits.slice(2);
  }

  if (digits.length === 10 && digits.startsWith("1")) {
    digits = `0${digits}`;
  }

  return digits;
}

export function isValidEgyptianPhone(input: string): boolean {
  return /^01[0125]\d{8}$/.test(normalizeEgyptianPhone(input));
}

/** A name must contain at least three parts and only Arabic/Latin letters. */
export function isValidFullName(input: string): boolean {
  const trimmed = input.trim();
  const parts = trimmed.split(/\s+/).filter(Boolean);
  if (parts.length < 3) return false;
  return /^[\p{Script=Arabic}\p{Script=Latin}\s'’-]+$/u.test(trimmed);
}

export function slugify(input: string): string {
  return normalizeDigits(input)
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-+|-+$/g, "")
    .replace(/-{2,}/g, "-");
}
