/**
 * Secure one-time OWNER bootstrap script (run locally by Veloiz Studios / client owner).
 * Never expose admin creation as a public web endpoint.
 *
 * Usage:
 *   node scripts/bootstrap-owner.mjs --email owner@example.com --password StrongPass123! --name "Owner Name"
 */
import fs from 'node:fs';
import path from 'node:path';
import { createClient } from '@supabase/supabase-js';

function loadEnvLocal() {
  const envPath = path.resolve(process.cwd(), '.env.local');
  if (!fs.existsSync(envPath)) return;
  for (const line of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    if (!line || line.startsWith('#')) continue;
    const eq = line.indexOf('=');
    if (eq === -1) continue;
    const key = line.slice(0, eq).trim();
    const val = line.slice(eq + 1).trim();
    if (!process.env[key]) process.env[key] = val;
  }
}

function getArg(flag) {
  const idx = process.argv.indexOf(flag);
  return idx !== -1 ? process.argv[idx + 1] : undefined;
}

loadEnvLocal();

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const email = getArg('--email');
const password = getArg('--password');
const fullName = getArg('--name') ?? 'Business Owner';

if (!url || !serviceRoleKey) {
  console.error('Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env.local');
  process.exit(1);
}

if (!email || !password || password.length < 8) {
  console.error('Usage: node scripts/bootstrap-owner.mjs --email <email> --password <min 8 chars> [--name "<name>"]');
  process.exit(1);
}

const supabase = createClient(url, serviceRoleKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const { data: created, error: authErr } = await supabase.auth.admin.createUser({
  email,
  password,
  email_confirm: true,
});

if (authErr || !created.user) {
  console.error('Failed to create auth user:', authErr?.message);
  process.exit(1);
}

const { error: profileErr } = await supabase.from('admin_profiles').upsert({
  id: created.user.id,
  full_name: fullName,
  role: 'OWNER',
  is_active: true,
});

if (profileErr) {
  console.error('Created auth user but failed to insert admin_profiles:', profileErr.message);
  process.exit(1);
}

console.log(`OWNER account ready: ${email} (id: ${created.user.id})`);
