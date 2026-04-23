import { z } from 'zod';

export const createOrderSchema = z.object({
  body: z.object({
    restaurantId: z.string().min(1, "Restaurant ID is required"),
    tableId: z.string().nullable().optional(),
    items: z.array(z.object({
      itemId: z.string().min(1, "Item ID is required"),
      quantity: z.number().int().positive("Quantity must be positive")
    })).min(1, "Order must contain at least one item"),
    paymentMethod: z.string().optional(),
    customerName: z.string().optional(),
    customerPhone: z.string().optional(),
    note: z.string().optional()
  })
});
