import { Request, Response } from 'express';
import { MenuService } from './menu.service';
import * as v from './menu.validation';
import { restaurantService } from '../restaurant/restaurant.service';
import { AuthRequest } from '../../middleware/auth.middleware';

const getRestaurant = async (req: AuthRequest, res: Response) => {
  const userId = req.user?.userId;
  if (!userId) {
    res.status(401).json({ success: false, message: 'Unauthorized' });
    return null;
  }
  const restaurant = await restaurantService.getByOwnerId(userId);
  if (!restaurant) {
    res.status(404).json({ success: false, message: 'Restaurant not found' });
    return null;
  }
  return restaurant;
};

export const getMenu = async (req: Request, res: Response) => {
  try {
    const restaurant = await getRestaurant(req as AuthRequest, res);
    if (!restaurant) return;
    const menu = await MenuService.getMenu(restaurant.id);
    res.json({ success: true, data: menu });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const createCategory = async (req: Request, res: Response) => {
  try {
    const restaurant = await getRestaurant(req as AuthRequest, res);
    if (!restaurant) return;
    const data = v.createCategorySchema.parse(req.body);
    const category = await MenuService.createCategory(restaurant.id, data.name);
    res.status(201).json({ success: true, data: category });
  } catch (error: any) {
    res.status(400).json({ success: false, error: error.message });
  }
};

export const updateCategory = async (req: Request, res: Response) => {
  try {
    const restaurant = await getRestaurant(req as AuthRequest, res);
    if (!restaurant) return;
    const data = v.updateCategorySchema.parse(req.body);
    const category = await MenuService.updateCategory(restaurant.id, req.params.id as string, data.name);
    res.json({ success: true, data: category });
  } catch (error: any) {
    res.status(400).json({ success: false, error: error.message });
  }
};

export const deleteCategory = async (req: Request, res: Response) => {
  try {
    const restaurant = await getRestaurant(req as AuthRequest, res);
    if (!restaurant) return;
    await MenuService.deleteCategory(restaurant.id, req.params.id as string);
    res.json({ success: true, message: 'Category deleted' });
  } catch (error: any) {
    res.status(400).json({ success: false, error: error.message });
  }
};

export const reorderCategories = async (req: Request, res: Response) => {
  try {
    const restaurant = await getRestaurant(req as AuthRequest, res);
    if (!restaurant) return;
    const data = v.reorderCategoriesSchema.parse(req.body);
    await MenuService.reorderCategories(restaurant.id, data.categories);
    res.json({ success: true, message: 'Categories reordered' });
  } catch (error: any) {
    res.status(400).json({ success: false, error: error.message });
  }
};

export const createMenuItem = async (req: Request, res: Response) => {
  try {
    const restaurant = await getRestaurant(req as AuthRequest, res);
    if (!restaurant) return;
    const data = v.createMenuItemSchema.parse(req.body);
    const item = await MenuService.createMenuItem(restaurant.id, data);
    res.status(201).json({ success: true, data: item });
  } catch (error: any) {
    res.status(400).json({ success: false, error: error.message });
  }
};

export const updateMenuItem = async (req: Request, res: Response) => {
  try {
    const restaurant = await getRestaurant(req as AuthRequest, res);
    if (!restaurant) return;
    const data = v.updateMenuItemSchema.parse(req.body);
    const item = await MenuService.updateMenuItem(restaurant.id, req.params.id as string, data);
    res.json({ success: true, data: item });
  } catch (error: any) {
    res.status(400).json({ success: false, error: error.message });
  }
};

export const deleteMenuItem = async (req: Request, res: Response) => {
  try {
    const restaurant = await getRestaurant(req as AuthRequest, res);
    if (!restaurant) return;
    await MenuService.deleteMenuItem(restaurant.id, req.params.id as string);
    res.json({ success: true, message: 'Item deleted' });
  } catch (error: any) {
    res.status(400).json({ success: false, error: error.message });
  }
};

export const reorderMenuItems = async (req: Request, res: Response) => {
  try {
    const restaurant = await getRestaurant(req as AuthRequest, res);
    if (!restaurant) return;
    const data = v.reorderMenuItemsSchema.parse(req.body);
    await MenuService.reorderMenuItems(restaurant.id, data.items);
    res.json({ success: true, message: 'Items reordered' });
  } catch (error: any) {
    res.status(400).json({ success: false, error: error.message });
  }
};
