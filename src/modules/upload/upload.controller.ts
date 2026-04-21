import { Response } from 'express';
import { AuthRequest } from '../../middleware/auth.middleware';
import { uploadService } from './upload.service';
import { restaurantService } from '../restaurant/restaurant.service';

export class UploadController {
  async uploadLogo(req: AuthRequest, res: Response) {
    try {
      const userId = req.user?.userId;
      if (!userId) {
        return res.status(401).json({ message: 'Unauthorized' });
      }

      const file = req.file;
      if (!file) {
        return res.status(400).json({ message: 'No file uploaded' });
      }

      // 1. Get existing restaurant to check for old logo
      const restaurant = await restaurantService.getByOwnerId(userId);
      if (restaurant?.logoUrl) {
        console.log(`[UploadController] Found existing logo, deleting: ${restaurant.logoUrl}`);
        await uploadService.deleteFile(restaurant.logoUrl);
      }

      // 2. Upload new logo
      const url = await uploadService.uploadLogo(file);
      
      // 3. Persist to database immediately
      console.log(`[UploadController] Uploaded to S3. Updating database for userId: ${userId} with new URL`);
      const updatedRestaurant = await restaurantService.update(userId, { logoUrl: url } as any);
      
      if (!updatedRestaurant) {
        console.warn(`[UploadController] Database update appeared to fail or returned null for userId: ${userId}`);
      } else {
        console.log(`[UploadController] Database successfully updated with logoUrl: ${updatedRestaurant.logoUrl}`);
      }

      return res.status(200).json({ url, message: 'Logo updated successfully' });
    } catch (error: any) {
      console.error(`[UploadController] Error:`, error);
      return res.status(500).json({ message: error.message });
    }
  }

  async uploadImage(req: AuthRequest, res: Response) {
    try {
      const file = req.file;
      if (!file) {
        return res.status(400).json({ message: 'No file uploaded' });
      }

      const folder = (req.query.folder as string) || 'images';
      const url = await uploadService.uploadImage(file, folder);

      return res.status(200).json({ url, message: 'Image uploaded successfully' });
    } catch (error: any) {
      console.error(`[UploadController.uploadImage] Error:`, error);
      return res.status(500).json({ message: error.message });
    }
  }

  async removeLogo(req: AuthRequest, res: Response) {
    try {
      const userId = req.user?.userId;
      if (!userId) {
        return res.status(401).json({ message: 'Unauthorized' });
      }

      const restaurant = await restaurantService.getByOwnerId(userId);
      if (restaurant?.logoUrl) {
        await uploadService.deleteFile(restaurant.logoUrl);
        await restaurantService.update(userId, { logoUrl: null } as any);
      }

      return res.status(200).json({ message: 'Logo removed successfully' });
    } catch (error: any) {
      console.error(`[UploadController.removeLogo] Error:`, error);
      return res.status(500).json({ message: error.message });
    }
  }
}

export const uploadController = new UploadController();
