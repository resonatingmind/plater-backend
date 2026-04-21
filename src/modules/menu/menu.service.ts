import { prisma } from '../../config/db';

export class MenuService {
  static async getMenu(restaurantId: string) {
    return prisma.category.findMany({
      where: { restaurantId },
      orderBy: { position: 'asc' },
      include: {
        items: {
          orderBy: { position: 'asc' },
        },
      },
    });
  }

  static async createCategory(restaurantId: string, name: string) {
    // Find highest position
    const lastCategory = await prisma.category.findFirst({
      where: { restaurantId },
      orderBy: { position: 'desc' },
      select: { position: true },
    });
    const position = lastCategory ? lastCategory.position + 1 : 0;

    return prisma.category.create({
      data: {
        name,
        position,
        restaurantId,
      },
    });
  }

  static async updateCategory(restaurantId: string, id: string, name: string) {
    return prisma.category.update({
      where: { id, restaurantId }, // ensure ownership
      data: { name },
    });
  }

  static async deleteCategory(restaurantId: string, id: string) {
    return prisma.category.delete({
      where: { id, restaurantId },
    });
  }

  static async reorderCategories(restaurantId: string, categories: { id: string; position: number }[]) {
    return prisma.$transaction(
      categories.map((c) =>
        prisma.category.update({
          where: { id: c.id, restaurantId },
          data: { position: c.position },
        })
      )
    );
  }

  static async createMenuItem(restaurantId: string, data: any) {
    // Find highest position for category
    const lastItem = await prisma.menuItem.findFirst({
      where: { restaurantId, categoryId: data.categoryId },
      orderBy: { position: 'desc' },
      select: { position: true },
    });
    const position = lastItem ? lastItem.position + 1 : 0;

    return prisma.menuItem.create({
      data: {
        ...data,
        position,
        restaurantId,
      },
    });
  }

  static async updateMenuItem(restaurantId: string, id: string, data: any) {
    return prisma.menuItem.update({
      where: { id, restaurantId },
      data,
    });
  }

  static async deleteMenuItem(restaurantId: string, id: string) {
    return prisma.menuItem.delete({
      where: { id, restaurantId },
    });
  }

  static async reorderMenuItems(restaurantId: string, items: { id: string; position: number }[]) {
    return prisma.$transaction(
      items.map((i) =>
        prisma.menuItem.update({
          where: { id: i.id, restaurantId },
          data: { position: i.position },
        })
      )
    );
  }
}
