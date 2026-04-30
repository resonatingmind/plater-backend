"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TableService = void 0;
const db_1 = require("../../config/db");
const generateId_1 = require("../../utils/generateId");
class TableService {
    static async createTable(restaurantId, name) {
        // Generate a unique code for the table
        let code = (0, generateId_1.generatePublicId)(6);
        // Ensure uniqueness
        let exists = await db_1.prisma.table.findUnique({ where: { code } });
        while (exists) {
            code = (0, generateId_1.generatePublicId)(6);
            exists = await db_1.prisma.table.findUnique({ where: { code } });
        }
        return await db_1.prisma.table.create({
            data: {
                name,
                code,
                restaurantId,
            },
        });
    }
    static async getTables(restaurantId, page = 1, limit = 15) {
        const skip = (page - 1) * limit;
        const tables = await db_1.prisma.table.findMany({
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
        const total = await db_1.prisma.table.count({ where: { restaurantId } });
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
    static async getTableOrders(restaurantId, tableId) {
        return await db_1.prisma.order.findMany({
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
    static async getTableQRInfo(restaurantId, tableId) {
        const table = await db_1.prisma.table.findFirst({
            where: { id: tableId, restaurantId },
            select: { code: true }
        });
        if (!table)
            throw new Error('Table not found');
        return table;
    }
    static async deleteTable(restaurantId, tableId) {
        // Check if table exists and belongs to restaurant
        const table = await db_1.prisma.table.findFirst({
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
        return await db_1.prisma.table.delete({
            where: { id: tableId },
        });
    }
}
exports.TableService = TableService;
