export const DEFAULT_WHATSAPP_FEED_MESSAGE =
  'Hello Crystal Tours & Travels, I would like to enquire about booking a cab from Pune.\nPickup:\nDrop:\nDate & Time:\nPassengers:';

export const DEFAULT_GOOGLE_REVIEW_URL =
  'https://www.google.com/maps/place/Crystal+Tours+%26+Travels/@18.5098267,73.8762021,17z/data=!4m6!3m5!1s0x3bc2c184385a92d9:0xa1001dfb6d0ca082!8m2!3d18.5098267!4d73.8762021!16s%2Fg%2F11sgn5vkxg';

/**
 * Formats an Indian WhatsApp phone number and appends an encoded pre-filled feed message.
 */
export function buildWhatsAppUrl(
  rawPhone: string,
  message: string = DEFAULT_WHATSAPP_FEED_MESSAGE,
): string {
  const digits = rawPhone.replace(/\D/g, '');
  const normalizedDigits =
    digits.length === 10 && /^[6-9]/.test(digits) ? `91${digits}` : digits;
  const trimmedMsg = message.trim();
  if (!trimmedMsg) {
    return `https://wa.me/${normalizedDigits}`;
  }
  return `https://wa.me/${normalizedDigits}?text=${encodeURIComponent(trimmedMsg)}`;
}

/**
 * Resolves a safe external https:// URL for the Google Business Profile / Review link.
 */
export function resolveGoogleReviewUrl(rawUrl?: string | null): string {
  const candidate = rawUrl?.trim();
  if (!candidate) {
    return DEFAULT_GOOGLE_REVIEW_URL;
  }
  try {
    const parsed = new URL(candidate);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
  } catch {
    // Fall back cleanly if URL is malformed
  }
  return DEFAULT_GOOGLE_REVIEW_URL;
}
