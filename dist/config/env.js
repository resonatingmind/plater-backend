"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.env = void 0;
const dotenv_1 = __importDefault(require("dotenv"));
const path_1 = __importDefault(require("path"));
// Load environment variables from .env file at project root
// process.cwd() ensures it works in both dev and prod (dist/)
const envPath = path_1.default.join(process.cwd(), '.env');
// Temporary debug log for environment loading
console.log(`[Env Debug] Loading .env from: ${envPath}`);
const result = dotenv_1.default.config({ path: envPath });
if (result.error) {
    console.warn(`[Env Warning] Could not load .env file from ${envPath}. Using system environment variables.`);
}
else {
    console.log('[Env Success] Environment variables loaded from .env');
}
exports.env = {
    port: process.env.PORT || 8000,
    databaseUrl: process.env.DATABASE_URL,
    supabaseUrl: process.env.SUPABASE_URL,
    // Support both SUPABASE_ANON_KEY and SUPABASE_KEY for backward compatibility
    supabaseKey: (process.env.SUPABASE_ANON_KEY || process.env.SUPABASE_KEY),
    awsAccessKey: process.env.AWS_ACCESS_KEY,
    awsSecretKey: process.env.AWS_SECRET_KEY,
    awsRegion: process.env.AWS_REGION,
    awsBucketName: process.env.AWS_S3_BUCKET_NAME,
    resendApiKey: process.env.RESEND_API_KEY,
    senderEmail: process.env.SENDER_EMAIL || 'onboarding@resend.dev',
    frontendUrl: process.env.FRONTEND_URL || 'http://localhost:3000',
    // Support multiple CORS origins via comma-separated string
    allowedOrigins: (process.env.ALLOWED_ORIGINS || '').split(',').filter(Boolean),
    jwtSecret: process.env.JWT_SECRET,
    razorpayKeyId: process.env.RAZORPAY_KEY_ID,
    razorpayKeySecret: process.env.RAZORPAY_KEY_SECRET,
};
/**
 * Validates that all required environment variables are present.
 * If any are missing, logs an error and terminates the process.
 */
const validateEnv = () => {
    const requiredVars = [
        { name: 'SUPABASE_URL', value: exports.env.supabaseUrl },
        { name: 'SUPABASE_ANON_KEY/SUPABASE_KEY', value: exports.env.supabaseKey },
    ];
    const missing = requiredVars.filter(v => !v.value);
    if (missing.length > 0) {
        console.error('\n❌ CRITICAL ERROR: Missing required environment variables:');
        missing.forEach(v => console.error(`   - ${v.name}`));
        console.error('\nEnsure these are defined in your .env file or environment settings.');
        console.error('Server process terminated.\n');
        process.exit(1);
    }
};
// Run validation
validateEnv();
