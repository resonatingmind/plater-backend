import { Response } from 'express';
import { AuthRequest } from '../../middleware/auth.middleware';
import { TableService } from './table.service';
import { restaurantService } from '../restaurant/restaurant.service';

export class TableController {
  async list(req: AuthRequest, res: Response) {
    try {
      const userId = req.user?.userId;
      if (!userId) return res.status(401).json({ message: 'Unauthorized' });

      const restaurant = await restaurantService.getByOwnerId(userId);
      if (!restaurant) return res.status(404).json({ message: 'Restaurant not found' });

      const pageStr = Array.isArray(req.query.page) ? req.query.page[0] : req.query.page;
      const limitStr = Array.isArray(req.query.limit) ? req.query.limit[0] : req.query.limit;
      
      const page = parseInt(pageStr as string) || 1;
      const limit = parseInt(limitStr as string) || 15;

      const tables = await TableService.getTables(restaurant.id, page, limit);
      return res.status(200).json(tables);
    } catch (error: any) {
      return res.status(500).json({ message: error.message });
    }
  }

  async create(req: AuthRequest, res: Response) {
    try {
      const userId = req.user?.userId;
      if (!userId) return res.status(401).json({ message: 'Unauthorized' });

      const { name } = req.body;
      if (!name) return res.status(400).json({ message: 'Table name is required' });

      const restaurant = await restaurantService.getByOwnerId(userId);
      if (!restaurant) return res.status(404).json({ message: 'Restaurant not found' });

      const table = await TableService.createTable(restaurant.id, name);
      return res.status(201).json(table);
    } catch (error: any) {
      return res.status(500).json({ message: error.message });
    }
  }

  async delete(req: AuthRequest, res: Response) {
    try {
      const userId = req.user?.userId;
      if (!userId) return res.status(401).json({ message: 'Unauthorized' });

      const { id } = req.params;
      const restaurant = await restaurantService.getByOwnerId(userId);
      if (!restaurant) return res.status(404).json({ message: 'Restaurant not found' });

      await TableService.deleteTable(restaurant.id, id as string);
      return res.status(200).json({ message: 'Table deleted successfully' });
    } catch (error: any) {
      if (error.message === 'Table not found') {
        return res.status(404).json({ message: error.message });
      }
      if (error.message === 'Cannot delete table with active or past orders') {
        return res.status(400).json({ message: error.message });
      }
      return res.status(500).json({ message: error.message });
    }
  }

  async getOrders(req: AuthRequest, res: Response) {
    try {
      const userId = req.user?.userId;
      if (!userId) return res.status(401).json({ message: 'Unauthorized' });

      const restaurant = await restaurantService.getByOwnerId(userId);
      if (!restaurant) return res.status(404).json({ message: 'Restaurant not found' });

      const { id } = req.params;
      const orders = await TableService.getTableOrders(restaurant.id, id as string);
      return res.status(200).json(orders);
    } catch (error: any) {
      return res.status(500).json({ message: error.message });
    }
  }

  async getQR(req: AuthRequest, res: Response) {
    try {
      const userId = req.user?.userId;
      if (!userId) return res.status(401).json({ message: 'Unauthorized' });

      const restaurant = await restaurantService.getByOwnerId(userId);
      if (!restaurant) return res.status(404).json({ message: 'Restaurant not found' });

      const { id } = req.params;
      const table = await TableService.getTableQRInfo(restaurant.id, id as string);
      
      const appBaseUrl = process.env.FRONTEND_URL || 'https://plater.in';
      const qrUrl = `${appBaseUrl}/r/${restaurant.publicId}?tableCode=${table.code}`;
      
      return res.status(200).json({ url: qrUrl });
    } catch (error: any) {
      return res.status(500).json({ message: error.message });
    }
  }
}

export const tableController = new TableController();
