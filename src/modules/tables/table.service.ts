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

  static async getTables(restaurantId: string, page: number = 1, limit: number = 15) {
    const skip = (page - 1) * limit;

    const tables = await prisma.table.findMany({
      where: { restaurantId },
      select: {
        id: true,
        name: true,
        code: true
      },
      orderBy: { createdAt: 'asc' },
      skip,
      take: limit,
    });

    const total = await prisma.table.count({ where: { restaurantId } });

    return {
      data: tables,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit)
      }
    };
  }

  static async getTableOrders(restaurantId: string, tableId: string) {
    return await prisma.order.findMany({
      where: { tableId, restaurantId },
      select: {
        id: true,
        status: true,
        totalAmount: true,
        isPaid: true,
        createdAt: true,
      },
      orderBy: { createdAt: 'desc' },
      take: 20 // Recent 20 orders
    });
  }

  static async getTableQRInfo(restaurantId: string, tableId: string) {
    const table = await prisma.table.findFirst({
      where: { id: tableId, restaurantId },
      select: { code: true }
    });
    if (!table) throw new Error('Table not found');
    return table;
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
