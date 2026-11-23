import 'react-native-url-polyfill/auto';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';

export const SUPABASE_URL = 'https://xvbwrwqbxjwuxtogazpf.supabase.co';
export const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_pGYu_nyArJhg6G3D3tiRQQ_hpD0PwPv';

export const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});
