import { describe, expect, it } from 'vitest';
import { createEnquirySchema } from '@/modules/enquiries/schemas';

describe('createEnquirySchema', () => {
  it('normalizes valid Indian mobile numbers and accepts optional email', () => {
    const parsed = createEnquirySchema.parse({
      name: 'Priya Deshmukh',
      phone: '98765 43210',
      email: '',
      message: 'Need a quote for a weekend trip from Pune to Mahabaleshwar.',
    });

    expect(parsed.phone).toBe('+919876543210');
    expect(parsed.email).toBeUndefined();
  });

  it('rejects strict unknown privileged fields and short messages', () => {
    const withPrivileged = createEnquirySchema.safeParse({
      name: 'Priya Deshmukh',
      phone: '9876543210',
      message: 'Looking for cab availability next week.',
      status: 'ARCHIVED',
    });
    expect(withPrivileged.success).toBe(false);

    const shortMsg = createEnquirySchema.safeParse({
      name: 'Priya Deshmukh',
      phone: '9876543210',
      message: 'Hi',
    });
    expect(shortMsg.success).toBe(false);
  });
});
