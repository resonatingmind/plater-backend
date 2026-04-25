import dotenv from 'dotenv';
import path from 'path';

// Load environment variables from .env file
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

export const env = {
  port: process.env.PORT || 8000,
  databaseUrl: process.env.DATABASE_URL as string,
  supabaseUrl: process.env.SUPABASE_URL as string,
  supabaseKey: process.env.SUPABASE_KEY as string,
  awsAccessKey: process.env.AWS_ACCESS_KEY as string,
  awsSecretKey: process.env.AWS_SECRET_KEY as string,
  awsRegion: process.env.AWS_REGION as string,
  awsBucketName: process.env.AWS_S3_BUCKET_NAME as string,
  resendApiKey: process.env.RESEND_API_KEY as string,
  senderEmail: process.env.SENDER_EMAIL || 'onboarding@resend.dev',
  frontendUrl: process.env.FRONTEND_URL || 'http://localhost:3000',
  // Support multiple CORS origins via comma-separated string
  allowedOrigins: (process.env.ALLOWED_ORIGINS || '').split(',').filter(Boolean),
  jwtSecret: process.env.JWT_SECRET as string,
  razorpayKeyId: process.env.RAZORPAY_KEY_ID as string,
  razorpayKeySecret: process.env.RAZORPAY_KEY_SECRET as string,
};
