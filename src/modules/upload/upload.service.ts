/// <reference types="multer" />
import { Upload } from '@aws-sdk/lib-storage';
import { DeleteObjectCommand } from '@aws-sdk/client-s3';
import s3 from '../../config/s3';
import { env } from '../../config/env';

export class UploadService {
  async uploadLogo(file: Express.Multer.File) {
    // Sanitize filename: remove special characters and spaces
    const sanitizedName = file.originalname.replace(/[^a-zA-Z0-9.-]/g, '_');
    const fileName = `logos/${Date.now()}-${sanitizedName}`;
    
    console.log(`[UploadService] Starting upload to S3: ${fileName}`);

    try {
      const upload = new Upload({
        client: s3,
        params: {
          Bucket: env.awsBucketName,
          Key: fileName,
          Body: file.buffer,
          ContentType: file.mimetype,
          // Removed ACL: 'public-read' because many modern buckets block ACLs.
          // Public access should be managed via Bucket Policy.
        },
      });

      await upload.done();
      console.log(`[UploadService] Upload successful: ${fileName}`);

      // Construct the public URL
      const url = `https://${env.awsBucketName}.s3.${env.awsRegion}.amazonaws.com/${fileName}`;
      return url;
    } catch (error: any) {
      console.error(`[UploadService] S3 Upload Error:`, error);
      throw new Error(`Failed to upload to S3: ${error.message}`);
    }
  }

  async uploadImage(file: Express.Multer.File, folder: string = 'images') {
    const sanitizedName = file.originalname.replace(/[^a-zA-Z0-9.-]/g, '_');
    const fileName = `${folder}/${Date.now()}-${sanitizedName}`;
    
    try {
      const upload = new Upload({
        client: s3,
        params: {
          Bucket: env.awsBucketName,
          Key: fileName,
          Body: file.buffer,
          ContentType: file.mimetype,
        },
      });

      await upload.done();
      return `https://${env.awsBucketName}.s3.${env.awsRegion}.amazonaws.com/${fileName}`;
    } catch (error: any) {
      console.error(`[UploadService] S3 Upload Error:`, error);
      throw new Error(`Failed to upload to S3: ${error.message}`);
    }
  }

  async deleteFile(url: string) {
    try {
      // Extract the key from the URL
      // URL format: https://bucket.s3.region.amazonaws.com/logos/filename
      const urlParts = url.split('.amazonaws.com/');
      if (urlParts.length < 2) return;

      const key = urlParts[1];
      console.log(`[UploadService] Deleting file from S3: ${key}`);

      await s3.send(new DeleteObjectCommand({
        Bucket: env.awsBucketName,
        Key: key,
      }));
      
      console.log(`[UploadService] Deletion successful: ${key}`);
    } catch (error) {
      console.error(`[UploadService] S3 Delete Error:`, error);
    }
  }
}

export const uploadService = new UploadService();
