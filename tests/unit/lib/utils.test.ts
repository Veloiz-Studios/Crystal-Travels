import { describe, expect, it } from 'vitest';
import { normalizeIndianPhone } from '@/lib/utils/phone';
import { generateBookingReference } from '@/lib/utils/reference';
import { AppError, toSafeErrorPayload } from '@/lib/errors';

describe('normalizeIndianPhone', () => {
  it('normalizes 10-digit Indian mobile numbers to E.164', () => {
    expect(normalizeIndianPhone('9876543210')).toBe('+919876543210');
    expect(normalizeIndianPhone('+91 98765-43210')).toBe('+919876543210');
    expect(normalizeIndianPhone('919876543210')).toBe('+919876543210');
  });

  it('rejects invalid numbers', () => {
    expect(normalizeIndianPhone('1234567890')).toBeNull();
    expect(normalizeIndianPhone('98765')).toBeNull();
    expect(normalizeIndianPhone('abcdefghij')).toBeNull();
  });
});

describe('generateBookingReference', () => {
  it('generates prefixed non-ambiguous references', () => {
    const ref = generateBookingReference();
    expect(ref).toMatch(/^CTT-[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{6}$/);
  });
});

describe('toSafeErrorPayload', () => {
  it('maps AppError cleanly and hides unknown internal errors', () => {
    const appErr = new AppError({
      code: 'VALIDATION_ERROR',
      statusCode: 422,
      safeMessage: 'Invalid booking input',
      internalMessage: 'SQL details should not leak',
    });
    expect(toSafeErrorPayload(appErr)).toEqual({
      statusCode: 422,
      body: {
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Invalid booking input',
        },
      },
    });

    expect(toSafeErrorPayload(new Error('DB password leaked'))).toEqual({
      statusCode: 500,
      body: {
        error: {
          code: 'INTERNAL_ERROR',
          message: 'An unexpected error occurred. Please try again later.',
        },
      },
    });
  });
});
