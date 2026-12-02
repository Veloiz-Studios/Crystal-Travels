const INDIAN_MOBILE_REGEX = /^(?:\+?91[\s-]?)?([6-9]\d{9})$/;

/**
 * Normalizes a valid Indian 10-digit mobile number to E.164 (+91XXXXXXXXXX).
 * Returns null if the input does not match an Indian mobile pattern.
 */
export function normalizeIndianPhone(raw: string): string | null {
  const cleaned = raw.trim().replace(/[\s()-]/g, '');
  const match = INDIAN_MOBILE_REGEX.exec(cleaned);
  if (!match || !match[1]) {
    return null;
  }
  return `+91${match[1]}`;
}
