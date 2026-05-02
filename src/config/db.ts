import { createClient } from '@supabase/supabase-js';
import { PrismaClient } from '@prisma/client';
import { env } from './env';

if (!env.supabaseUrl) {
  throw new Error("SUPABASE_URL missing at runtime");
}

if (!env.supabaseKey) {
  throw new Error("SUPABASE_KEY missing at runtime");
}

// Initialize Supabase client
export const supabase = createClient(env.supabaseUrl, env.supabaseKey, {
  auth: {
    persistSession: false, // Do not use Supabase auth
    autoRefreshToken: false,
    detectSessionInUrl: false
  }
});

// Initialize Supabase Admin client (using Service Role Key)
export const supabaseAdmin = createClient(env.supabaseUrl, env.supabaseServiceRoleKey || env.supabaseKey, {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
    detectSessionInUrl: false
  }
});

// Initialize Prisma
export const prisma = new PrismaClient();
