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
