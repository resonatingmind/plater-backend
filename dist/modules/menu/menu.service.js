"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.MenuService = void 0;
const db_1 = require("../../config/db");
class MenuService {
    static async getMenu(restaurantId) {
        return db_1.prisma.category.findMany({
            where: { restaurantId },
            orderBy: { position: 'asc' },
            include: {
                items: {
                    orderBy: { position: 'asc' },
                },
            },
        });
    }
    static async createCategory(restaurantId, name) {
        // Find highest position
        const lastCategory = await db_1.prisma.category.findFirst({
            where: { restaurantId },
            orderBy: { position: 'desc' },
            select: { position: true },
        });
        const position = lastCategory ? lastCategory.position + 1 : 0;
        return db_1.prisma.category.create({
            data: {
                name,
                position,
                restaurantId,
            },
        });
    }
    static async updateCategory(restaurantId, id, name) {
        return db_1.prisma.category.update({
            where: { id, restaurantId }, // ensure ownership
            data: { name },
        });
    }
    static async deleteCategory(restaurantId, id) {
        return db_1.prisma.category.delete({
            where: { id, restaurantId },
        });
    }
    static async reorderCategories(restaurantId, categories) {
        return db_1.prisma.$transaction(categories.map((c) => db_1.prisma.category.update({
            where: { id: c.id, restaurantId },
            data: { position: c.position },
        })));
    }
    static async createMenuItem(restaurantId, data) {
        // Find highest position for category
        const lastItem = await db_1.prisma.menuItem.findFirst({
            where: { restaurantId, categoryId: data.categoryId },
            orderBy: { position: 'desc' },
            select: { position: true },
        });
        const position = lastItem ? lastItem.position + 1 : 0;
        return db_1.prisma.menuItem.create({
            data: {
                ...data,
                position,
                restaurantId,
            },
        });
    }
    static async updateMenuItem(restaurantId, id, data) {
        return db_1.prisma.menuItem.update({
            where: { id, restaurantId },
            data,
        });
    }
    static async deleteMenuItem(restaurantId, id) {
        return db_1.prisma.menuItem.delete({
            where: { id, restaurantId },
        });
    }
    static async reorderMenuItems(restaurantId, items) {
        return db_1.prisma.$transaction(items.map((i) => db_1.prisma.menuItem.update({
            where: { id: i.id, restaurantId },
            data: { position: i.position },
        })));
    }
}
exports.MenuService = MenuService;
