import 'server-only';
import { getServerEnv } from '@/lib/config/env';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { AppError } from '@/lib/errors';
import { logger } from '@/lib/logger';
import type { CreateEnquiryInput } from './schemas';

export interface CreatedEnquiryResult {
  id: string;
  persisted: boolean;
  message: string;
}

export async function insertEnquiry(input: CreateEnquiryInput): Promise<CreatedEnquiryResult> {
  const env = getServerEnv();

  if (!env.NEXT_PUBLIC_SUPABASE_URL || !env.SUPABASE_SERVICE_ROLE_KEY) {
    if (env.NEXT_PUBLIC_APP_MODE === 'production') {
      throw new AppError({
        code: 'INTERNAL_ERROR',
        statusCode: 500,
        safeMessage: 'Enquiry submission is temporarily unavailable.',
        internalMessage: 'Missing Supabase server credentials in production mode',
      });
    }

    logger.info('enquiries.demo_preview_received', { persisted: false });
    return {
      id: 'demo-preview',
      persisted: false,
      message:
        'Demo preview: your enquiry passed validation, but database persistence is awaiting Supabase configuration.',
    };
  }

  const supabase = createSupabaseAdminClient();
  const { data, error } = await supabase
    .from('enquiries')
    .insert({
      name: input.name,
      phone: input.phone,
      email: input.email ?? null,
      message: input.message,
      status: 'NEW',
    })
    .select('id')
    .single();

  if (error || !data) {
    logger.error('enquiries.insert_failed', { code: error?.code, message: error?.message });
    throw new AppError({
      code: 'INTERNAL_ERROR',
      statusCode: 500,
      safeMessage: 'Could not save your enquiry right now. Please try again later.',
    });
  }

  return {
    id: String(data.id),
    persisted: true,
    message: 'Your enquiry has been received. Our team will get back to you shortly.',
  };
}
