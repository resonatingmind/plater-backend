import { Response } from 'express';
import { AuthRequest } from '../../middleware/auth.middleware';
import { restaurantService } from './restaurant.service';
import { updateRestaurantSchema } from './restaurant.validation';

export class RestaurantController {
  async getMe(req: AuthRequest, res: Response) {
    try {
      const userId = req.user?.userId;
      if (!userId) {
        return res.status(401).json({ message: 'Unauthorized' });
      }

      const restaurant = await restaurantService.getByOwnerId(userId);
      if (!restaurant) {
        return res.status(404).json({ message: 'Restaurant not found' });
      }

      return res.status(200).json(restaurant);
    } catch (error: any) {
      return res.status(500).json({ message: error.message });
    }
  }

  async update(req: AuthRequest, res: Response) {
    try {
      const userId = req.user?.userId;
      if (!userId) {
        return res.status(401).json({ message: 'Unauthorized' });
      }

      const validatedData = updateRestaurantSchema.parse(req.body);
      const restaurant = await restaurantService.update(userId, validatedData);

      return res.status(200).json(restaurant);
    } catch (error: any) {
      if (error.name === 'ZodError') {
        return res.status(400).json({ message: 'Validation failed', errors: error.errors });
      }
      return res.status(500).json({ message: error.message });
    }
  }
}

export const restaurantController = new RestaurantController();
