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

    const tableCode = req.query.tableCode as string;
    let table = null;

    if (tableCode) {
      table = await prisma.table.findUnique({
        where: { code: tableCode },
        select: { id: true, name: true, code: true, restaurantId: true }
      });

      if (table && table.restaurantId !== restaurant.id) {
        table = null;
      }
    }

    return res.status(200).json({ 
      data: { 
        ...restaurant,
        table: table ? { id: table.id, name: table.name, code: table.code } : null
      } 
    });
  } catch (error) {
    console.error('Error fetching restaurant menu:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
};

export const createOrder = async (req: Request, res: Response) => {
  try {
    const publicId = req.params.publicId as string;
    const { restaurantId, tableId, items, paymentMethod, note } = req.body;

    const restaurant = await prisma.restaurant.findUnique({
      where: { publicId }
    });

    if (!restaurant || (restaurant.id !== restaurantId && restaurant.publicId !== restaurantId)) {
      return res.status(404).json({ message: 'Restaurant not found' });
    }

    if (!restaurant.isActive) {
      return res.status(403).json({ 
        message: 'This restaurant is currently closed and not accepting orders.' 
      });
    }

    console.log(`[CreateOrder] Processing order for restaurant ${publicId}`);

    // Fetch DB Items to recalculate
    if (!items || items.length === 0) {
      console.warn('[CreateOrder] Empty items list received');
      return res.status(400).json({ message: 'Cart is empty' });
    }

    const itemIds = items.map((i: any) => i.itemId);
    const dbItems = await prisma.menuItem.findMany({
      where: {
        id: { in: itemIds },
        restaurantId: restaurant.id
      }
    });

    console.log(`[CreateOrder] Found ${dbItems.length} valid items in DB`);

    // Check if we found all items structurally
    if (dbItems.length === 0) {
      return res.status(400).json({ message: 'Invalid items in cart' });
    }

    let totalAmount = 0;
    const orderItemsToCreate = [];

    for (const item of items) {
      const dbItem = dbItems.find(i => i.id === item.itemId);
      if (!dbItem) continue;

      const price = dbItem.price; 
      
      totalAmount += price * item.quantity;

      orderItemsToCreate.push({
        menuItemId: dbItem.id,
        name: dbItem.name,
        price: price,
        quantity: item.quantity,
        notes: null
      });
    }

    // Safety check for tableId
    let finalTableId = null;
    if (tableId && tableId !== "anonymous") {
      const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
      if (uuidRegex.test(tableId)) {
        finalTableId = tableId;
      }
    }

    // Generate order number
    const today = new Date().toISOString().split('T')[0];
    const counter = await prisma.dailyOrderCounter.upsert({
      where: {
        restaurantId_date: {
          restaurantId: restaurant.id,
          date: today
        }
      },
      update: {
        count: {
          increment: 1
        }
      },
      create: {
        restaurantId: restaurant.id,
        date: today,
        count: 1
      }
    });

    const orderNumber = counter.count.toString().padStart(3, '0');

    const order = await prisma.order.create({
      data: {
        restaurantId: restaurant.id,
        tableId: finalTableId,
        status: 'NOT_ACCEPTED',
        totalAmount: totalAmount,
        isPaid: false,
        specialInstructions: note || null,
        orderNumber: orderNumber,
        items: {
          create: orderItemsToCreate
        }
      }
    });

    console.log(`[CreateOrder] Success! Order ID: ${order.id}, Order Number: ${orderNumber}`);

    return res.status(201).json({ 
      message: 'Order created', 
      data: {
        orderId: order.id,
        orderNumber: order.orderNumber,
        status: order.status
      } 
    });
  } catch (error: any) {
    console.error('Error creating order:', error);
    return res.status(500).json({ 
      message: error?.message || 'Internal server error',
      error: error
    });
  }
};

export const getOrderDetails = async (req: Request, res: Response) => {
  try {
    const orderId = req.params.orderId as string;

    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: {
        restaurant: true,
        items: true,
        table: true
      }
    });

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    return res.status(200).json({ data: order });
  } catch (error) {
    console.error('Error fetching order details:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
};
