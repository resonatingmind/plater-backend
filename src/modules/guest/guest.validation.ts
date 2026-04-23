import { z } from 'zod';

export const createOrderSchema = z.object({
  body: z.object({
    restaurantId: z.string().uuid("Invalid restaurant ID"),
    tableId: z.string().uuid("Invalid table ID").nullable().optional(),
    items: z.array(z.object({
      itemId: z.string().uuid("Invalid item ID"),
      quantity: z.number().int().positive("Quantity must be positive")
    })).min(1, "Order must contain at least one item"),
    paymentMethod: z.string().optional(),
    note: z.string().optional()
  })
});
