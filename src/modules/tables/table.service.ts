import { prisma } from '../../config/db';
import { generatePublicId } from '../../utils/generateId';

export class TableService {
  static async createTable(restaurantId: string, name: string) {
    // Generate a unique code for the table
    let code = generatePublicId(6);
    
    // Ensure uniqueness
    let exists = await prisma.table.findUnique({ where: { code } });
    while (exists) {
      code = generatePublicId(6);
      exists = await prisma.table.findUnique({ where: { code } });
    }

    return await prisma.table.create({
      data: {
        name,
        code,
        restaurantId,
      },
    });
  }

  static async getTables(restaurantId: string) {
    return await prisma.table.findMany({
      where: { restaurantId },
      include: {
        _count: {
          select: { orders: true }
        }
      },
      orderBy: { createdAt: 'asc' },
    });
  }

  static async deleteTable(restaurantId: string, tableId: string) {
    // Check if table exists and belongs to restaurant
    const table = await prisma.table.findFirst({
      where: { id: tableId, restaurantId },
      include: {
        _count: {
          select: { orders: true }
        }
      }
    });

    if (!table) {
      throw new Error('Table not found');
    }

    // Only delete if total order count is zero
    if (table._count.orders > 0) {
      throw new Error('Cannot delete table with active or past orders');
    }

    return await prisma.table.delete({
      where: { id: tableId },
    });
  }
}
