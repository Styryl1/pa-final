import AsyncStorage from "@react-native-async-storage/async-storage";
import { createClient } from "@supabase/supabase-js";
import { Platform } from "react-native";

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL ?? "";
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? "";

export const hasSupabaseConfig = Boolean(supabaseUrl && supabaseAnonKey);

const isWeb = Platform.OS === "web";
const isBrowser = typeof window !== "undefined";
const storage = isWeb ? (isBrowser ? window.localStorage : undefined) : AsyncStorage;

export const supabase = hasSupabaseConfig
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: Boolean(storage),
        autoRefreshToken: Boolean(storage),
        detectSessionInUrl: false,
        storage,
      },
      db: {
        schema: "api",
      },
    })
  : null;
