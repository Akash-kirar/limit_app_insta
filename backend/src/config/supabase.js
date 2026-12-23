import { createClient } from '@supabase/supabase-js';

const url = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
const key = process.env.SUPABASE_PUBLISHABLE_KEY || process.env.VITE_SUPABASE_PUBLISHABLE_KEY;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !key) throw new Error('SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY are required.');

const options = { auth: { persistSession: false, autoRefreshToken: false } };
export const publicDb = createClient(url, key, options);

// Keep the service-role client server-only. It is used for guest uploads when
// the app is running in guest mode, so the browser never receives this key.
export const adminDb = serviceRoleKey
  ? createClient(url, serviceRoleKey, options)
  : null;

export function dbForToken(token) {
  return createClient(url, key, {
    ...options,
    global: token ? { headers: { Authorization: `Bearer ${token}` } } : {},
  });
}
