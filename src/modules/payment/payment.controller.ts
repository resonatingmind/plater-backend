import { Request, Response } from 'express';
import { prisma } from '../../config/db';
import * as paymentService from './payment.service';
import { env } from '../../config/env';
import { getIO } from '../../config/socket';

export const createOrder = async (req: Request, res: Response) => {
  try {
    const { orderId } = req.body;

    if (!orderId) {
      return res.status(400).json({ message: 'Internal Order ID is required' });
    }

    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: { items: true },
    });

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    if (order.isPaid) {
      return res.status(400).json({ message: 'Order is already paid' });
    }

    // Razorpay amount is in paise
    const razorpayOrder = await paymentService.createRazorpayOrder(
      order.totalAmount,
      order.id
    );

    // Save razorpayOrderId in DB
    await prisma.order.update({
      where: { id: order.id },
      data: { razorpayOrderId: razorpayOrder.id },
    });

    return res.status(200).json({
      razorpayOrderId: razorpayOrder.id,
      amount: razorpayOrder.amount,
      currency: razorpayOrder.currency,
      keyId: env.razorpayKeyId,
    });
  } catch (error: any) {
    console.error('Create Payment Order Error:', error);
    return res.status(500).json({ message: error.message || 'Internal server error' });
  }
};

export const verifyPayment = async (req: Request, res: Response) => {
  try {
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      internalOrderId,
    } = req.body;

    const isValid = paymentService.verifyPaymentSignature(
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature
    );

    if (!isValid) {
      return res.status(400).json({ message: 'Invalid payment signature' });
    }

    // Update order status
    const order = await prisma.order.update({
      where: { id: internalOrderId },
      data: {
        isPaid: true,
        razorpayPaymentId: razorpay_payment_id,
        status: 'ACCEPTED', 
      },
      include: {
        items: true,
        table: true,
      }
    });

    // Notify restaurant about payment and status update
    const io = getIO();
    io.to(`restaurant:${order.restaurantId}`).emit('order:status_updated', order);
    io.to(`restaurant:${order.restaurantId}`).emit('order:payment_updated', order);

    return res.status(200).json({ message: 'Payment verified successfully', data: order });
  } catch (error: any) {
    console.error('Verify Payment Error:', error);
    return res.status(500).json({ message: error.message || 'Internal server error' });
  }
};
