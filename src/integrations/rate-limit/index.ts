import 'server-only';
import { getServerEnv } from '@/lib/config/env';
import { AppError } from '@/lib/errors';
import { logger } from '@/lib/logger';

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  resetAt: number;
}

export interface RateLimiter {
  consume(key: string, limit: number, windowMs: number): Promise<RateLimitResult>;
}

interface Bucket {
  count: number;
  resetAt: number;
}

/**
 * Process-local fixed-window rate limiter for development and unit tests.
 * In Cloudflare production, pair with Cloudflare WAF Rate Limiting rules + Turnstile.
 */
class InMemoryRateLimiter implements RateLimiter {
  private readonly buckets = new Map<string, Bucket>();
  private readonly maxEntries = 5000;

  private sweepExpired(now: number): void {
    for (const [key, bucket] of this.buckets.entries()) {
      if (bucket.resetAt <= now) {
        this.buckets.delete(key);
      }
    }
  }

  async consume(key: string, limit: number, windowMs: number): Promise<RateLimitResult> {
    const now = Date.now();
    if (this.buckets.size > this.maxEntries) {
      this.sweepExpired(now);
    }

    const existing = this.buckets.get(key);

    if (!existing || existing.resetAt <= now) {
      const next: Bucket = { count: 1, resetAt: now + windowMs };
      this.buckets.set(key, next);
      return { allowed: true, remaining: Math.max(0, limit - 1), resetAt: next.resetAt };
    }

    if (existing.count >= limit) {
      return { allowed: false, remaining: 0, resetAt: existing.resetAt };
    }

    existing.count += 1;
    return {
      allowed: true,
      remaining: Math.max(0, limit - existing.count),
      resetAt: existing.resetAt,
    };
  }
}

export const defaultRateLimiter: RateLimiter = new InMemoryRateLimiter();

export function getClientIp(headers: Headers): string {
  const cfIp = headers.get('cf-connecting-ip');
  if (cfIp) return cfIp.trim();
  const forwarded = headers.get('x-forwarded-for');
  if (forwarded) {
    const first = forwarded.split(',')[0];
    if (first) return first.trim();
  }
  return 'unknown';
}

export async function assertRateLimit(
  key: string,
  limit: number,
  windowMs: number,
  limiter: RateLimiter = defaultRateLimiter,
): Promise<void> {
  const result = await limiter.consume(key, limit, windowMs);
  if (!result.allowed) {
    throw new AppError({
      code: 'RATE_LIMITED',
      statusCode: 429,
      safeMessage: 'Too many requests. Please wait a minute before trying again.',
    });
  }
}

export async function verifyTurnstileToken(token?: string, remoteIp?: string): Promise<void> {
  const env = getServerEnv();
  if (!env.TURNSTILE_SECRET_KEY) {
    return;
  }

  if (!token) {
    throw new AppError({
      code: 'VALIDATION_ERROR',
      statusCode: 422,
      safeMessage: 'Please complete the security check before submitting.',
      fieldErrors: { turnstileToken: ['Verification check is required.'] },
    });
  }

  const formData = new FormData();
  formData.append('secret', env.TURNSTILE_SECRET_KEY);
  formData.append('response', token);
  if (remoteIp && remoteIp !== 'unknown') {
    formData.append('remoteip', remoteIp);
  }

  try {
    const response = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      body: formData,
    });
    const payload = (await response.json()) as { success?: boolean };
    if (!payload.success) {
      throw new AppError({
        code: 'VALIDATION_ERROR',
        statusCode: 422,
        safeMessage: 'Security verification failed. Please retry.',
      });
    }
  } catch (error) {
    if (error instanceof AppError) throw error;
    logger.warn('turnstile.verify_failed', { reason: 'network_or_parse_error' });
    throw new AppError({
      code: 'EXTERNAL_SERVICE_ERROR',
      statusCode: 503,
      safeMessage: 'Security verification service is temporarily unavailable. Please try again.',
    });
  }
}
