import { Request, Response } from 'express';
import { prisma } from '../../config/db';

export const getRestaurantMenu = async (req: Request, res: Response) => {
  try {
    const publicId = req.params.publicId as string;

    const restaurant = await prisma.restaurant.findUnique({
      where: { publicId },
      include: {
        categories: {
          orderBy: { position: 'asc' },
          include: {
            items: {
              where: { isAvailable: true },
              orderBy: { position: 'asc' }
            }
          }
        }
      }
    });

    if (!restaurant) {
      return res.status(404).json({ message: 'Restaurant not found' });
    }

    return res.status(200).json({ data: restaurant });
  } catch (error) {
    console.error('Error fetching restaurant menu:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
};

export const createOrder = async (req: Request, res: Response) => {
  try {
    const publicId = req.params.publicId as string;

    const restaurant = await prisma.restaurant.findUnique({
      where: { publicId }
    });

    if (!restaurant) {
      return res.status(404).json({ message: 'Restaurant not found' });
    }

    // Critical block: ensure orders cannot be placed if the restaurant is not accepting orders
    if (!restaurant.isActive) {
      return res.status(403).json({ 
        message: 'This restaurant is currently closed and not accepting orders.' 
      });
    }

    // Continue with actual order creation logic when fully implemented
    return res.status(201).json({ message: 'Order placeholder created', data: null });
  } catch (error) {
    console.error('Error creating order:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
};
