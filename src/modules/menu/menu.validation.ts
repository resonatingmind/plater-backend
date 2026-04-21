import { z } from 'zod';
import { FoodType } from '@prisma/client';

export const createCategorySchema = z.object({
  name: z.string().min(1, 'Category name is required'),
});

export const updateCategorySchema = z.object({
  name: z.string().min(1, 'Category name is required'),
});

export const reorderCategoriesSchema = z.object({
  categories: z.array(
    z.object({
      id: z.string(),
      position: z.number(),
    })
  ),
});

export const createMenuItemSchema = z.object({
  categoryId: z.string().uuid(),
  name: z.string().min(1, 'Name is required'),
  price: z.number().min(0, 'Price must be valid'),
  foodType: z.nativeEnum(FoodType),
  description: z.string().optional(),
  imageUrl: z.string().optional(),
  isAvailable: z.boolean().optional(),
  isBestseller: z.boolean().optional(),
});

export const updateMenuItemSchema = z.object({
  name: z.string().min(1).optional(),
  price: z.number().min(0).optional(),
  categoryId: z.string().uuid().optional(),
  foodType: z.nativeEnum(FoodType).optional(),
  description: z.string().optional(),
  imageUrl: z.string().optional(),
  isAvailable: z.boolean().optional(),
  isBestseller: z.boolean().optional(),
});

export const reorderMenuItemsSchema = z.object({
  items: z.array(
    z.object({
      id: z.string(),
      position: z.number(),
    })
  ),
});
