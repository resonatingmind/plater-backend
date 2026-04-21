import { Response } from 'express';
import { AuthRequest } from '../../middleware/auth.middleware';
import { restaurantService } from './restaurant.service';
import { updateRestaurantSchema } from './restaurant.validation';

export class RestaurantController {
  async getMe(req: AuthRequest, res: Response) {
    try {
      const userId = req.user?.userId;
      console.log(`[RestaurantController.getMe] Fetching for userId: ${userId}`);
      if (!userId) {
        return res.status(401).json({ message: 'Unauthorized' });
      }

      const restaurant = await restaurantService.getByOwnerId(userId);
      if (!restaurant) {
        console.log(`[RestaurantController.getMe] Restaurant not found for userId: ${userId}`);
        return res.status(404).json({ message: 'Restaurant not found' });
      }

      return res.status(200).json(restaurant);
    } catch (error: any) {
      console.error(`[RestaurantController.getMe] Error:`, error);
      return res.status(500).json({ message: error.message });
    }
  }

  async update(req: AuthRequest, res: Response) {
    try {
      const userId = req.user?.userId;
      console.log(`[RestaurantController.update] Updating for userId: ${userId}`);
      if (!userId) {
        return res.status(401).json({ message: 'Unauthorized' });
      }

      console.log(`[RestaurantController.update] Body:`, JSON.stringify(req.body));
      const validatedData = updateRestaurantSchema.parse(req.body);
      const restaurant = await restaurantService.update(userId, validatedData);

      console.log(`[RestaurantController.update] Success for userId: ${userId}`);
      return res.status(200).json(restaurant);
    } catch (error: any) {
      console.error(`[RestaurantController.update] Error:`, error);
      if (error.name === 'ZodError') {
        console.error('[RestaurantController.update] Validation errors:', JSON.stringify(error.errors, null, 2));
        return res.status(400).json({ message: 'Validation failed', errors: error.errors });
      }
      if (error.message === 'Restaurant not found') {
        return res.status(404).json({ message: error.message });
      }
      return res.status(500).json({ message: error.message });
    }
  }
}

export const restaurantController = new RestaurantController();
