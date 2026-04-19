import { createClient } from '@supabase/supabase-js';
import { PrismaClient } from '@prisma/client';
import { env } from './env';

// Initialize Supabase client
export const supabase = createClient(env.supabaseUrl, env.supabaseKey, {
  auth: {
    persistSession: false, // Do not use Supabase auth
    autoRefreshToken: false,
    detectSessionInUrl: false
  }
});

// Initialize Prisma
export const prisma = new PrismaClient();
