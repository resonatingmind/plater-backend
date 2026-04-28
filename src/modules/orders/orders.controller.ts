import { Response } from 'express';
import { AuthRequest } from '../../middleware/auth.middleware';
import * as ordersService from './orders.service';
import { prisma } from '../../config/db';
import { OrderStatus } from '@prisma/client';

const getOwnerRestaurant = async (userId: string) => {
  return await prisma.restaurant.findUnique({
    where: { ownerId: userId },
  });
};

export const getOrders = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.userId;
    if (!userId) return res.status(401).json({ message: 'Unauthorized' });

    const restaurant = await getOwnerRestaurant(userId);
    if (!restaurant) return res.status(404).json({ message: 'Restaurant not found' });

    const orders = await ordersService.getRestaurantOrders(restaurant.id);
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: 'Internal server error' });
  }
};

export const updateStatus = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.userId;
    const { id } = req.params;
    const { status } = req.body;

    if (!userId) return res.status(401).json({ message: 'Unauthorized' });
    if (!Object.values(OrderStatus).includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }

    const restaurant = await getOwnerRestaurant(userId);
    if (!restaurant) return res.status(404).json({ message: 'Restaurant not found' });

    const order = await ordersService.updateOrderStatus(id as string, status as OrderStatus, restaurant.id);
    res.json(order);
  } catch (error) {
    res.status(500).json({ message: 'Internal server error' });
  }
};

export const getAnalytics = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.userId;
    const { range } = req.query;

    if (!userId) return res.status(401).json({ message: 'Unauthorized' });

    const restaurant = await getOwnerRestaurant(userId);
    if (!restaurant) return res.status(404).json({ message: 'Restaurant not found' });

    const analytics = await ordersService.getAnalyticsData(
        restaurant.id, 
        (range as 'today' | '7days') || 'today'
    );
    res.json(analytics);
  } catch (error) {
    res.status(500).json({ message: 'Internal server error' });
  }
};

export const updatePayment = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.userId;
    const { id } = req.params;
    const { isPaid } = req.body;

    if (!userId) return res.status(401).json({ message: 'Unauthorized' });

    const restaurant = await getOwnerRestaurant(userId);
    if (!restaurant) return res.status(404).json({ message: 'Restaurant not found' });

    const order = await ordersService.updateOrderPayment(id as string, isPaid, restaurant.id);
    res.json(order);
  } catch (error) {
    res.status(500).json({ message: 'Internal server error' });
  }
};

export const createOrder = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.userId;
    if (!userId) return res.status(401).json({ message: 'Unauthorized' });

    const restaurant = await getOwnerRestaurant(userId);
    if (!restaurant) return res.status(404).json({ message: 'Restaurant not found' });

    const order = await ordersService.createOrder(restaurant.id, req.body);
    res.status(201).json(order);
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Internal server error' });
  }
};