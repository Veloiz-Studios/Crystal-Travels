import { z } from 'zod';
import { normalizeIndianPhone } from '@/lib/utils/phone';

const coordinateSchema = z.number().finite().min(-180).max(180);

export function buildCreateBookingSchema(now: Date = new Date()) {
  return z
    .object({
      fullName: z.string().trim().min(2, 'Full name is required').max(120),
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
      tripType: z.string().trim().min(2).max(40),
      pickupAddress: z.string().trim().min(3, 'Pickup location is required').max(300),
      pickupLat: coordinateSchema.min(-90).max(90).optional(),
      pickupLng: coordinateSchema.optional(),
      destAddress: z.string().trim().min(3, 'Destination is required').max(300),
      destLat: coordinateSchema.min(-90).max(90).optional(),
      destLng: coordinateSchema.optional(),
      pickupAt: z.string().datetime({ offset: true, message: 'Valid pickup date and time required.' }),
      returnAt: z
        .string()
        .datetime({ offset: true, message: 'Valid return date and time required.' })
        .optional(),
      passengers: z.coerce.number().int().min(1).max(50),
      preferredVehicleCategory: z.string().trim().max(60).optional(),
      flightNumber: z.string().trim().max(30).optional(),
      estDistanceM: z.number().int().nonnegative().max(20_000_000).optional(),
      estDurationS: z.number().int().nonnegative().max(1_000_000).optional(),
      routePolyline: z.string().max(15_000).optional(),
      customerNotes: z.string().trim().max(1000).optional(),
      turnstileToken: z.string().max(4096).optional(),
    })
    .strict()
    .superRefine((data, ctx) => {
      const pickupMs = Date.parse(data.pickupAt);
      if (Number.isNaN(pickupMs) || pickupMs <= now.getTime()) {
        ctx.addIssue({
          code: 'custom',
          path: ['pickupAt'],
          message: 'Pickup date and time must be in the future.',
        });
      }

      if (data.tripType === 'ROUND_TRIP') {
        if (!data.returnAt) {
          ctx.addIssue({
            code: 'custom',
            path: ['returnAt'],
            message: 'Return date and time are required for round trips.',
          });
        } else if (Date.parse(data.returnAt) <= pickupMs) {
          ctx.addIssue({
            code: 'custom',
            path: ['returnAt'],
            message: 'Return time must be after pickup time.',
          });
        }
      } else if (data.returnAt && Date.parse(data.returnAt) <= pickupMs) {
        ctx.addIssue({
          code: 'custom',
          path: ['returnAt'],
          message: 'Return time must be after pickup time.',
        });
      }
    });
}

export type CreateBookingInput = z.infer<ReturnType<typeof buildCreateBookingSchema>>;
