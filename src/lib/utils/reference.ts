const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // Excludes ambiguous 0/O, 1/I

/**
 * Generates a non-sequential, human-readable booking reference (e.g. CTT-8K4P2M)
 * using Web Crypto so it runs identically in Node.js and Cloudflare Workers.
 */
export function generateBookingReference(prefix = 'CTT', length = 6): string {
  const bytes = new Uint8Array(length);
  crypto.getRandomValues(bytes);
  let suffix = '';
  for (let i = 0; i < length; i++) {
    const byte = bytes[i] ?? 0;
    suffix += ALPHABET[byte % ALPHABET.length] ?? 'A';
  }
  return `${prefix}-${suffix}`;
}
