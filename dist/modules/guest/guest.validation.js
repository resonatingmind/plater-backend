"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createOrderSchema = void 0;
const zod_1 = require("zod");
exports.createOrderSchema = zod_1.z.object({
    body: zod_1.z.object({
        restaurantId: zod_1.z.string().min(1, "Restaurant ID is required"),
        tableId: zod_1.z.string().nullable().optional(),
        items: zod_1.z.array(zod_1.z.object({
            itemId: zod_1.z.string().min(1, "Item ID is required"),
            quantity: zod_1.z.number().int().positive("Quantity must be positive")
        })).min(1, "Order must contain at least one item"),
        paymentMethod: zod_1.z.string().optional(),
        customerName: zod_1.z.string().optional(),
        customerPhone: zod_1.z.string().optional(),
        note: zod_1.z.string().optional()
    })
});
