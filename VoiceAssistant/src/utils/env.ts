// Environment variables configuration
import Constants from 'expo-constants';

export const SUPABASE_URL = Constants.expoConfig?.extra?.EXPO_PUBLIC_SUPABASE_URL;
export const SUPABASE_ANON_KEY = Constants.expoConfig?.extra?.EXPO_PUBLIC_SUPABASE_ANON_KEY;
export const GEMINI_API_KEY = Constants.expoConfig?.extra?.GEMINI_API_KEY;
export const GROQ_API_KEY = Constants.expoConfig?.extra?.GROQ_API_KEY;
export const GOOGLE_OAUTH_CLIENT_ID_IOS = Constants.expoConfig?.extra?.GOOGLE_OAUTH_CLIENT_ID_IOS;
export const GOOGLE_OAUTH_CLIENT_ID_ANDROID = Constants.expoConfig?.extra?.GOOGLE_OAUTH_CLIENT_ID_ANDROID;
export const GOOGLE_OAUTH_CLIENT_ID_WEB = Constants.expoConfig?.extra?.GOOGLE_OAUTH_CLIENT_ID_WEB;
export const ELEVENLABS_API_KEY = Constants.expoConfig?.extra?.ELEVENLABS_API_KEY;

// Validate required environment variables
const requiredEnvVars = [
  { key: 'SUPABASE_URL', value: SUPABASE_URL },
  { key: 'SUPABASE_ANON_KEY', value: SUPABASE_ANON_KEY },
  { key: 'GEMINI_API_KEY', value: GEMINI_API_KEY },
  { key: 'GOOGLE_OAUTH_CLIENT_ID_IOS', value: GOOGLE_OAUTH_CLIENT_ID_IOS },
  { key: 'GOOGLE_OAUTH_CLIENT_ID_ANDROID', value: GOOGLE_OAUTH_CLIENT_ID_ANDROID },
  { key: 'GOOGLE_OAUTH_CLIENT_ID_WEB', value: GOOGLE_OAUTH_CLIENT_ID_WEB },
];

for (const envVar of requiredEnvVars) {
  if (!envVar.value) {
    console.warn(`Missing environment variable: ${envVar.key}`);
  }
}