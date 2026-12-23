import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

const fallbackAuth = {
  getSession: async () => ({ data: { session: null } }),
  onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => {} } } }),
  signInWithPassword: async () => ({
    data: { session: null },
    error: { message: 'Authentication is not configured in this environment.' },
  }),
  signUp: async () => ({
    data: { session: null },
    error: { message: 'Authentication is not configured in this environment.' },
  }),
  resend: async () => ({ error: { message: 'Authentication is not configured.' } }),
  resetPasswordForEmail: async () => ({
    error: { message: 'Authentication is not configured.' },
  }),
  updateUser: async () => ({
    error: { message: 'Authentication is not configured.' },
  }),
  signOut: async () => ({ error: null }),
};

export const supabase =
  url && key ? createClient(url, key) : { auth: fallbackAuth };

export async function signInWithGoogle(signal) {
  if (!url || !key) {
    throw new Error('Google sign-in is unavailable right now. You can continue with email.');
  }

  const settingsUrl = new URL('/auth/v1/settings', url);
  const response = await fetch(settingsUrl, {
    headers: { apikey: key },
    cache: 'no-store',
    signal,
  });
  if (!response.ok) {
    throw new Error('Could not reach Google sign-in. Please try again.');
  }

  const settings = await response.json();
  if (!settings.external?.google) {
    throw new Error('Google sign-in is unavailable right now. You can continue with email.');
  }
  signal.throwIfAborted();

  const { error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo: new URL('/', window.location.origin).href },
  });
  if (error) throw error;
}
