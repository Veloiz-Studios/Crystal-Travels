import { z } from 'zod';
import { normalizeIndianPhone } from '@/lib/utils/phone';

export const createEnquirySchema = z
  .object({
    name: z.string().trim().min(2, 'Please enter your name').max(120),
    phone: z
      .string()
      .trim()
      .max(20)
      .transform((val, ctx) => {
        const normalized = normalizeIndianPhone(val);
        if (!normalized) {
          ctx.addIssue({
            code: 'custom',
            message: 'Enter a valid 10-digit Indian mobile number.',
          });
          return z.NEVER;
        }
        return normalized;
      }),
    email: z
      .string()
      .trim()
      .email('Enter a valid email address.')
      .max(160)
      .optional()
      .or(z.literal(''))
      .transform((v) => (v ? v : undefined)),
    message: z
      .string()
      .trim()
      .min(10, 'Please share a brief message (at least 10 characters).')
      .max(1500),
    turnstileToken: z.string().max(4096).optional(),
  })
  .strict();

export type CreateEnquiryInput = z.infer<typeof createEnquirySchema>;
