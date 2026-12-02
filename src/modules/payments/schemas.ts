import { z } from 'zod';

export const PAYMENT_METHODS = ['CASH', 'UPI', 'BANK_TRANSFER', 'OTHER'] as const;

export const recordPaymentSchema = z.object({
  bookingId: z.string().uuid(),
  amountInr: z.coerce.number().int().positive('Amount must be greater than 0').max(10_000_000),
  method: z.enum(PAYMENT_METHODS),
  paidOn: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Enter a valid date (YYYY-MM-DD)'),
  notes: z.string().trim().max(500).optional(),
});

export type RecordPaymentInput = z.infer<typeof recordPaymentSchema>;
