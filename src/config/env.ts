const supabaseUrl = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim() || '';
const supabaseAnonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim() || '';
const apiBaseUrl =
  (import.meta.env.VITE_API_BASE_URL as string | undefined)?.trim().replace(/\/+$/, '') ||
  'http://localhost:4000/api/v1';
const appName = (import.meta.env.VITE_APP_NAME as string | undefined)?.trim() || 'SEQUENCE LIZ MUSIC';

export const env = {
  supabaseUrl,
  supabaseAnonKey,
  apiBaseUrl,
  appName,
  isSupabaseConfigured: supabaseUrl.startsWith('http') && supabaseAnonKey.length > 20,
};
