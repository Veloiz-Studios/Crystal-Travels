type LogLevel = 'info' | 'warn' | 'error';

const PII_KEYS = new Set([
  'phone',
  'mobile',
  'email',
  'fullName',
  'full_name',
  'booked_by_name',
  'pickupAddress',
  'pickup_address',
  'destAddress',
  'dest_address',
  'licence_info',
  'password',
  'token',
  'authorization',
]);

function redactValue(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map(redactValue);
  }
  if (value && typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value)) {
      out[k] = PII_KEYS.has(k) ? '[REDACTED]' : redactValue(v);
    }
    return out;
  }
  return value;
}

function writeLog(level: LogLevel, event: string, context?: Record<string, unknown>): void {
  const entry = {
    ts: new Date().toISOString(),
    level,
    event,
    ...(context ? { context: redactValue(context) } : {}),
  };
  const line = JSON.stringify(entry);
  if (level === 'error') {
    console.error(line);
  } else if (level === 'warn') {
    console.warn(line);
  } else {
    console.log(line);
  }
}

export const logger = {
  info: (event: string, context?: Record<string, unknown>) => writeLog('info', event, context),
  warn: (event: string, context?: Record<string, unknown>) => writeLog('warn', event, context),
  error: (event: string, context?: Record<string, unknown>) => writeLog('error', event, context),
};
