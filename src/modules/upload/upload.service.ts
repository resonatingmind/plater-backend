import { Upload } from '@aws-sdk/lib-storage';
import s3 from '../../config/s3';
import { env } from '../../config/env';

export class UploadService {
  async uploadLogo(file: Express.Multer.File) {
    const fileName = `logos/${Date.now()}-${file.originalname}`;
    
    const upload = new Upload({
      client: s3,
      params: {
        Bucket: env.awsBucketName,
        Key: fileName,
        Body: file.buffer,
        ContentType: file.mimetype,
        ACL: 'public-read',
      },
    });

    await upload.done();

    const url = `https://${env.awsBucketName}.s3.${env.awsRegion}.amazonaws.com/${fileName}`;
    return url;
  }
}

export const uploadService = new UploadService();
