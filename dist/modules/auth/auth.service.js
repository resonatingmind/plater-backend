"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.authService = void 0;
const db_1 = require("../../config/db");
const hash_1 = require("../../utils/hash");
const jwt_1 = require("../../utils/jwt");
const email_1 = require("../../utils/email");
const generateId_1 = require("../../utils/generateId");
exports.authService = {
    async signup(data) {
        const existingUser = await db_1.prisma.user.findUnique({
            where: { email: data.email },
        });
        if (existingUser) {
            throw new Error('Email already exists');
        }
        const hashedPassword = await (0, hash_1.hashPassword)(data.password);
        const { user, restaurant } = await db_1.prisma.$transaction(async (tx) => {
            const newUser = await tx.user.create({
                data: {
                    email: data.email,
                    password: hashedPassword,
                    firstName: data.firstName,
                    lastName: data.lastName,
                    phone: data.phone,
                    isVerified: false,
                },
            });
            let publicId = (0, generateId_1.generatePublicId)();
            let isUnique = false;
            let attempts = 0;
            while (!isUnique && attempts < 5) {
                const existing = await tx.restaurant.findUnique({
                    where: { publicId },
                });
                if (!existing) {
                    isUnique = true;
                }
                else {
                    publicId = (0, generateId_1.generatePublicId)();
                    attempts++;
                }
            }
            const newRestaurant = await tx.restaurant.create({
                data: {
                    name: data.restaurantName,
                    publicId,
                    ownerId: newUser.id,
                    isLive: false,
                },
            });
            return { user: newUser, restaurant: newRestaurant };
        });
        const token = (0, jwt_1.generateVerificationToken)(user.id);
        await (0, email_1.sendVerificationEmail)(user.email, token);
        return { user, restaurant };
    },
    async verifyEmail(token) {
        let payload;
        try {
            payload = (0, jwt_1.verifyToken)(token);
        }
        catch (e) {
            const error = new Error('Invalid or expired token');
            error.name = 'TokenError';
            throw error;
        }
        const user = await db_1.prisma.user.findUnique({
            where: { id: payload.userId },
            include: { restaurant: true }
        });
        if (!user) {
            throw new Error('User not found');
        }
        const updateData = { isVerified: true };
        if (payload.newEmail) {
            updateData.email = payload.newEmail;
        }
        const updatedUser = await db_1.prisma.user.update({
            where: { id: user.id },
            data: updateData,
            include: { restaurant: true }
        });
        const authToken = (0, jwt_1.generateToken)({ userId: updatedUser.id });
        return {
            token: authToken,
            user: {
                id: updatedUser.id,
                email: updatedUser.email,
                firstName: updatedUser.firstName,
                lastName: updatedUser.lastName
            },
            restaurant: updatedUser.restaurant ? {
                id: updatedUser.restaurant.id,
                publicId: updatedUser.restaurant.publicId,
                name: updatedUser.restaurant.name,
                isLive: updatedUser.restaurant.isLive
            } : null
        };
    },
    async resendVerification(email) {
        const user = await db_1.prisma.user.findUnique({ where: { email } });
        if (!user) {
            throw new Error('User not found');
        }
        if (user.isVerified) {
            throw new Error('Email already verified');
        }
        const token = (0, jwt_1.generateVerificationToken)(user.id);
        await (0, email_1.sendVerificationEmail)(user.email, token);
        return true;
    },
    async login(data) {
        const user = await db_1.prisma.user.findUnique({
            where: { email: data.email },
            include: { restaurant: true },
        });
        if (!user) {
            throw new Error('Invalid credentials');
        }
        const isMatch = await (0, hash_1.comparePassword)(data.password, user.password);
        if (!isMatch) {
            throw new Error('Invalid credentials');
        }
        if (!user.isVerified) {
            const error = new Error('Unverified email');
            error.name = 'ValidationError';
            throw error;
        }
        const token = (0, jwt_1.generateToken)({ userId: user.id });
        return {
            token,
            user: {
                id: user.id,
                email: user.email,
                firstName: user.firstName,
                lastName: user.lastName
            },
            restaurant: user.restaurant ? {
                id: user.restaurant.id,
                publicId: user.restaurant.publicId,
                name: user.restaurant.name,
                isLive: user.restaurant.isLive
            } : null
        };
    },
    async forgotPassword(data) {
        const user = await db_1.prisma.user.findUnique({
            where: { email: data.email },
        });
        if (!user) {
            return true;
        }
        const token = (0, jwt_1.generateResetToken)(user.id);
        await (0, email_1.sendPasswordResetEmail)(user.email, token);
        return true;
    },
    async resetPassword(data) {
        let payload;
        try {
            payload = (0, jwt_1.verifyToken)(data.token);
        }
        catch (e) {
            const error = new Error('Invalid or expired token');
            error.name = 'TokenError';
            throw error;
        }
        const hashedPassword = await (0, hash_1.hashPassword)(data.newPassword);
        await db_1.prisma.user.update({
            where: { id: payload.userId },
            data: { password: hashedPassword },
        });
        return true;
    },
};
