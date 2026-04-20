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
      phone: data.phone?.trim() || null,
      upiId: (data.acceptUPI && data.upiId) ? data.upiId : null,
      gstPercentage: data.gstEnabled ? data.gstPercentage : null,
      gstNumber: data.gstNumber?.trim() || null,
    };

    console.log(`[RestaurantService.update] Executing update for ownerId: ${ownerId}`);
    try {
      const result = await prisma.restaurant.update({
        where: { ownerId },
        data: updateData,
      });
      console.log(`[RestaurantService.update] Update successful`);
      return result;
    } catch (error) {
      console.error(`[RestaurantService.update] Prisma Error:`, error);
      throw error;
    }
  }
}

export const restaurantService = new RestaurantService();
