import { S3Client } from '@aws-sdk/client-s3';
import { env } from './env';

// Configure and initialize AWS S3 Client (v3)
const s3 = new S3Client({
  region: env.awsRegion,
  credentials: {
    accessKeyId: env.awsAccessKey,
    secretAccessKey: env.awsSecretKey,
  },
});

export default s3;
