// Supabase client setup
import { createClient } from '@supabase/supabase-js';
import { SUPABASE_URL, SUPABASE_ANON_KEY } from './env';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// Database types for TypeScript
export interface UserPreferences {
  id: string;
  user_id: string;
  preferred_voice: string;
  speech_rate: number;
  speech_pitch: number;
  created_at: string;
  updated_at: string;
}

export interface UsageStats {
  id: string;
  user_id: string;
  date: string;
  total_requests: number;
  successful_requests: number;
  failed_requests: number;
  total_duration_seconds: number;
  created_at: string;
}

export const supabaseTypes = {
  UserPreferences: 'user_preferences' as const,
  UsageStats: 'usage_stats' as const,
};