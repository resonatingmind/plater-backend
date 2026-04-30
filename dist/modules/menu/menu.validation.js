"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.reorderMenuItemsSchema = exports.updateMenuItemSchema = exports.createMenuItemSchema = exports.reorderCategoriesSchema = exports.updateCategorySchema = exports.createCategorySchema = void 0;
const zod_1 = require("zod");
const client_1 = require("@prisma/client");
exports.createCategorySchema = zod_1.z.object({
    name: zod_1.z.string().min(1, 'Category name is required'),
});
exports.updateCategorySchema = zod_1.z.object({
    name: zod_1.z.string().min(1, 'Category name is required'),
});
exports.reorderCategoriesSchema = zod_1.z.object({
    categories: zod_1.z.array(zod_1.z.object({
        id: zod_1.z.string(),
        position: zod_1.z.number(),
    })),
});
exports.createMenuItemSchema = zod_1.z.object({
    categoryId: zod_1.z.string().uuid(),
    name: zod_1.z.string().min(1, 'Name is required'),
    price: zod_1.z.number().min(0, 'Price must be valid'),
    foodType: zod_1.z.nativeEnum(client_1.FoodType),
    description: zod_1.z.string().optional(),
    imageUrl: zod_1.z.string().optional(),
    isAvailable: zod_1.z.boolean().optional(),
    isBestseller: zod_1.z.boolean().optional(),
});
exports.updateMenuItemSchema = zod_1.z.object({
    name: zod_1.z.string().min(1).optional(),
    price: zod_1.z.number().min(0).optional(),
    categoryId: zod_1.z.string().uuid().optional(),
    foodType: zod_1.z.nativeEnum(client_1.FoodType).optional(),
    description: zod_1.z.string().optional(),
    imageUrl: zod_1.z.string().optional(),
    isAvailable: zod_1.z.boolean().optional(),
    isBestseller: zod_1.z.boolean().optional(),
});
exports.reorderMenuItemsSchema = zod_1.z.object({
    items: zod_1.z.array(zod_1.z.object({
        id: zod_1.z.string(),
        position: zod_1.z.number(),
    })),
});
