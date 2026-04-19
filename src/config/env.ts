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
  jwtSecret: process.env.JWT_SECRET as string,
};
