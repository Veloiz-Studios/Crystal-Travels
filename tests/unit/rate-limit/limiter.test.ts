import { describe, expect, it, vi } from 'vitest';

vi.mock('server-only', () => ({}));

import { assertRateLimit } from '@/integrations/rate-limit';
import { AppError } from '@/lib/errors';

describe('assertRateLimit', () => {
  it('blocks requests exceeding the configured limit within the window', async () => {
    const key = `test-key-${Date.now()}`;
    await expect(assertRateLimit(key, 2, 60_000)).resolves.toBeUndefined();
    await expect(assertRateLimit(key, 2, 60_000)).resolves.toBeUndefined();
    await expect(assertRateLimit(key, 2, 60_000)).rejects.toThrow(AppError);
  });
});
