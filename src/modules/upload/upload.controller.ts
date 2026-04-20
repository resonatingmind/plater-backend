import { Request, Response } from 'express';
import { uploadService } from './upload.service';

export class UploadController {
  async uploadLogo(req: Request, res: Response) {
    try {
      const file = req.file;
      if (!file) {
        return res.status(400).json({ message: 'No file uploaded' });
      }

      const url = await uploadService.uploadLogo(file);
      return res.status(200).json({ url });
    } catch (error: any) {
      return res.status(500).json({ message: error.message });
    }
  }
}

export const uploadController = new UploadController();
