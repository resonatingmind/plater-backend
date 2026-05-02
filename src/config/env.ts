import dotenv from 'dotenv';
import path from 'path';

// Load environment variables from .env file at project root
// process.cwd() ensures it works in both dev and prod (dist/)
const envPath = path.join(process.cwd(), '.env');

// Temporary debug log for environment loading
console.log(`[Env Debug] Loading .env from: ${envPath}`);

const result = dotenv.config({ path: envPath });

if (result.error) {
  console.warn(`[Env Warning] Could not load .env file from ${envPath}. Using system environment variables.`);
} else {
  console.log('[Env Success] Environment variables loaded from .env');
}

export const env = {
  port: Number(process.env.PORT) || 8000,
  databaseUrl: process.env.DATABASE_URL as string,
  supabaseUrl: process.env.SUPABASE_URL as string,
  // Support both SUPABASE_ANON_KEY and SUPABASE_KEY for backward compatibility
  supabaseKey: (process.env.SUPABASE_ANON_KEY || process.env.SUPABASE_KEY) as string,
  awsAccessKey: process.env.AWS_ACCESS_KEY as string,
  awsSecretKey: process.env.AWS_SECRET_KEY as string,
  awsRegion: process.env.AWS_REGION as string,
  awsBucketName: process.env.AWS_S3_BUCKET_NAME as string,
  resendApiKey: process.env.RESEND_API_KEY as string,
  senderEmail: process.env.SENDER_EMAIL || 'onboarding@resend.dev',
  frontendUrl: process.env.FRONTEND_URL || 'http://localhost:3000',
  backendUrl: process.env.BACKEND_URL || 'http://localhost:8000',
  // Support multiple CORS origins via comma-separated string
  allowedOrigins: (process.env.ALLOWED_ORIGINS || '').split(',').filter(Boolean),
  jwtSecret: process.env.JWT_SECRET as string,
  razorpayKeyId: process.env.RAZORPAY_KEY_ID as string,
  razorpayKeySecret: process.env.RAZORPAY_KEY_SECRET as string,
  recaptchaSecretKey: process.env.RECAPTCHA_SECRET_KEY as string,
  supabaseServiceRoleKey: process.env.SUPABASE_SERVICE_ROLE_KEY as string,
};

/**
 * Validates that all required environment variables are present.
 * If any are missing, logs an error and terminates the process.
 */
const validateEnv = () => {
  const requiredVars = [
    { name: 'SUPABASE_URL', value: env.supabaseUrl },
    { name: 'SUPABASE_ANON_KEY/SUPABASE_KEY', value: env.supabaseKey },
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
