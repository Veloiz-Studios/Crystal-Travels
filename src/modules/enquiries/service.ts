import 'server-only';
import { AppError } from '@/lib/errors';
import { assertRateLimit, verifyTurnstileToken } from '@/integrations/rate-limit';
import { createEnquirySchema } from './schemas';
import { insertEnquiry, type CreatedEnquiryResult } from './repository';

export async function submitContactEnquiry(
  rawBody: unknown,
  clientIp: string,
): Promise<CreatedEnquiryResult> {
  await assertRateLimit(`enquiry:ip:${clientIp}`, 5, 10 * 60 * 1000);

  const parsed = createEnquirySchema.safeParse(rawBody);
  if (!parsed.success) {
    const flattened = parsed.error.flatten();
    throw new AppError({
      code: 'VALIDATION_ERROR',
      statusCode: 422,
      safeMessage: 'Please check your enquiry details.',
      fieldErrors: flattened.fieldErrors,
    });
  }

  await verifyTurnstileToken(parsed.data.turnstileToken, clientIp);
  await assertRateLimit(`enquiry:phone:${parsed.data.phone}`, 3, 15 * 60 * 1000);

  return insertEnquiry(parsed.data);
}
