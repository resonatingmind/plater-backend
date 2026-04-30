"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.prisma = exports.supabase = void 0;
const supabase_js_1 = require("@supabase/supabase-js");
const client_1 = require("@prisma/client");
const env_1 = require("./env");
if (!env_1.env.supabaseUrl) {
    throw new Error("SUPABASE_URL missing at runtime");
}
if (!env_1.env.supabaseKey) {
    throw new Error("SUPABASE_KEY missing at runtime");
}
// Initialize Supabase client
exports.supabase = (0, supabase_js_1.createClient)(env_1.env.supabaseUrl, env_1.env.supabaseKey, {
    auth: {
        persistSession: false, // Do not use Supabase auth
        autoRefreshToken: false,
        detectSessionInUrl: false
    }
});
// Initialize Prisma
exports.prisma = new client_1.PrismaClient();
