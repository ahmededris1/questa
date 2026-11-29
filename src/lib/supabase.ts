import 'react-native-url-polyfill/auto';

import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';

// Set these in .env.local (see .env.example). Without them the app runs in
// on-device demo mode, so it always works, even offline.
const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
const key = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

export const isCloud = !!url && !!key;

export const supabase: SupabaseClient | null = isCloud
  ? createClient(url!, key!, {
      auth: {
        storage: typeof window === 'undefined' ? undefined : AsyncStorage,
        autoRefreshToken: true,
        persistSession: typeof window !== 'undefined',
        detectSessionInUrl: false,
      },
    })
  : null;
