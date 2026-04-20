import { prisma } from '../../config/db';
import { UpdateRestaurantInput } from './restaurant.validation';

export class RestaurantService {
  async getByOwnerId(ownerId: string) {
    return prisma.restaurant.findUnique({
      where: { ownerId },
    });
  }

  async update(ownerId: string, data: UpdateRestaurantInput) {
    // 🔹 Extra Logic: Cleanup conditional fields
    const updateData = {
      ...data,
      upiId: data.acceptUPI ? data.upiId : null,
      gstPercentage: data.gstEnabled ? data.gstPercentage : null,
    };

    return prisma.restaurant.update({
      where: { ownerId },
      data: updateData,
    });
  }
}

export const restaurantService = new RestaurantService();
