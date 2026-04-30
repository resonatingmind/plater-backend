"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.userService = void 0;
const db_1 = require("../../config/db");
exports.userService = {
    async getById(id) {
        return db_1.prisma.user.findUnique({
            where: { id },
            select: {
                id: true,
                email: true,
                firstName: true,
                lastName: true,
                phone: true,
                isVerified: true,
                createdAt: true,
            },
        });
    },
    async update(id, data) {
        const user = await db_1.prisma.user.findUnique({ where: { id } });
        if (!user)
            throw new Error('User not found');
        const phoneValue = data.phone?.trim() || null;
        // Check if phone already exists for another user
        if (phoneValue && phoneValue !== user.phone) {
            const existingUserWithPhone = await db_1.prisma.user.findUnique({
                where: { phone: phoneValue },
            });
            if (existingUserWithPhone) {
                throw new Error('Phone number already in use');
            }
        }
        const updatedUser = await db_1.prisma.user.update({
            where: { id },
            data: {
                firstName: data.firstName,
                lastName: data.lastName,
                phone: phoneValue,
            },
        });
        return {
            user: updatedUser,
            emailChanged: false,
        };
    },
};
