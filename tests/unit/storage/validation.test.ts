import { describe, expect, it } from 'vitest';
import { detectImageMimeFromBytes, validateImageUpload } from '@/integrations/storage/validation';
import { AppError } from '@/lib/errors';

describe('storage image magic-byte validation', () => {
  it('accepts valid JPEG, PNG, and WebP headers', () => {
    const jpeg = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0, 0, 0, 0, 0, 0, 0, 0]);
    const png = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0]);
    const webp = new Uint8Array([0x52, 0x49, 0x46, 0x46, 0, 0, 0, 0, 0x57, 0x45, 0x42, 0x50]);

    expect(detectImageMimeFromBytes(jpeg)).toBe('image/jpeg');
    expect(validateImageUpload({ bytes: png, declaredMime: 'image/png' })).toEqual({
      mime: 'image/png',
      ext: 'png',
    });
    expect(detectImageMimeFromBytes(webp)).toBe('image/webp');
  });

  it('rejects disguised SVG/HTML payloads and oversized files', () => {
    const svg = new TextEncoder().encode('<svg xmlns="http://www.w3.org/2000/svg"></svg>');
    expect(() => validateImageUpload({ bytes: svg, declaredMime: 'image/png' })).toThrow(AppError);

    const oversized = new Uint8Array(5 * 1024 * 1024 + 10);
    oversized[0] = 0xff;
    oversized[1] = 0xd8;
    oversized[2] = 0xff;
    expect(() => validateImageUpload({ bytes: oversized, declaredMime: 'image/jpeg' })).toThrow(
      AppError,
    );
  });
});
