import { prisma } from '../../config/db';
import { OrderStatus } from '@prisma/client';
import { getIO } from '../../config/socket';

export const getRestaurantOrders = async (restaurantId: string) => {
  return await prisma.order.findMany({
    where: { restaurantId },
    include: {
      items: true,
      table: true,
    },
    orderBy: { createdAt: 'desc' },
  });
};

export const updateOrderStatus = async (orderId: string, status: OrderStatus, restaurantId: string) => {
  const order = await prisma.order.update({
    where: { id: orderId, restaurantId },
    data: { status },
    include: {
      items: true,
      table: true,
    },
  });

  // Emit event to restaurant room
  const io = getIO();
  io.to(`restaurant:${restaurantId}`).emit('order:status_updated', order);

  return order;
};

export const updateOrderPayment = async (orderId: string, isPaid: boolean, restaurantId: string) => {
  const order = await prisma.order.update({
    where: { id: orderId, restaurantId },
    data: { isPaid },
    include: {
      items: true,
      table: true,
    },
  });

  // Emit event to restaurant room
  const io = getIO();
  io.to(`restaurant:${restaurantId}`).emit('order:payment_updated', order);

  return order;
};

export const notifyNewOrder = (order: any) => {
    const io = getIO();
    io.to(`restaurant:${order.restaurantId}`).emit('order:new', order);
};
