import 'server-only';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { AppError } from '@/lib/errors';
import { logger } from '@/lib/logger';
import { validateImageUpload } from './validation';

const PUBLIC_BUCKET = 'public-media';

export async function uploadPublicMediaFile(params: {
  folder: 'vehicles' | 'packages' | 'destinations' | 'gallery';
  file: File;
}): Promise<string> {
  const arrayBuffer = await params.file.arrayBuffer();
  const bytes = new Uint8Array(arrayBuffer);
  const { mime, ext } = validateImageUpload({
    bytes,
    declaredMime: params.file.type,
  });

  const key = `${params.folder}/${crypto.randomUUID()}.${ext}`;
  const supabase = createSupabaseAdminClient();

  const { error } = await supabase.storage.from(PUBLIC_BUCKET).upload(key, bytes, {
    contentType: mime,
    upsert: false,
  });

  if (error) {
    logger.error('storage.upload_failed', { message: error.message });
    throw new AppError({
      code: 'EXTERNAL_SERVICE_ERROR',
      statusCode: 500,
      safeMessage: 'Failed to upload image. Ensure the public-media storage bucket exists.',
    });
  }

  return key;
}

export async function deletePublicMediaFile(path: string | null): Promise<void> {
  if (!path || path.startsWith('http://') || path.startsWith('https://')) return;
  try {
    const supabase = createSupabaseAdminClient();
    await supabase.storage.from(PUBLIC_BUCKET).remove([path]);
  } catch {
    logger.warn('storage.delete_failed');
  }
}
