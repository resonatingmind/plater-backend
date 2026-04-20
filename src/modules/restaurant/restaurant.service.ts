import { prisma } from '../../config/db';
import { UpdateRestaurantInput } from './restaurant.validation';

export class RestaurantService {
  async getByOwnerId(ownerId: string) {
    return prisma.restaurant.findUnique({
      where: { ownerId },
    });
  }

  async update(ownerId: string, data: Partial<UpdateRestaurantInput>) {
    // 🔹 Extra Logic: Cleanup conditional fields only if they are present in the input
    const updateData: any = { ...data };

    if (data.phone !== undefined) {
      updateData.phone = data.phone?.trim() || null;
    }
    
    if (data.acceptUPI !== undefined || data.upiId !== undefined) {
      updateData.upiId = (data.acceptUPI && data.upiId) ? data.upiId : null;
    }

    if (data.gstEnabled !== undefined || data.gstPercentage !== undefined) {
      updateData.gstPercentage = data.gstEnabled ? data.gstPercentage : null;
    }

    if (data.gstNumber !== undefined) {
      updateData.gstNumber = data.gstNumber?.trim() || null;
    }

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
