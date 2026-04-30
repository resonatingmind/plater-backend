"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.verifyPayment = exports.createOrder = void 0;
const db_1 = require("../../config/db");
const paymentService = __importStar(require("./payment.service"));
const env_1 = require("../../config/env");
const createOrder = async (req, res) => {
    try {
        const { orderId } = req.body;
        if (!orderId) {
            return res.status(400).json({ message: 'Internal Order ID is required' });
        }
        const order = await db_1.prisma.order.findUnique({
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
        const razorpayOrder = await paymentService.createRazorpayOrder(order.totalAmount, order.id);
        // Save razorpayOrderId in DB
        await db_1.prisma.order.update({
            where: { id: order.id },
            data: { razorpayOrderId: razorpayOrder.id },
        });
        return res.status(200).json({
            razorpayOrderId: razorpayOrder.id,
            amount: razorpayOrder.amount,
            currency: razorpayOrder.currency,
            keyId: env_1.env.razorpayKeyId,
        });
    }
    catch (error) {
        console.error('Create Payment Order Error:', error);
        return res.status(500).json({ message: error.message || 'Internal server error' });
    }
};
exports.createOrder = createOrder;
const verifyPayment = async (req, res) => {
    try {
        const { razorpay_order_id, razorpay_payment_id, razorpay_signature, internalOrderId, } = req.body;
        const isValid = paymentService.verifyPaymentSignature(razorpay_order_id, razorpay_payment_id, razorpay_signature);
        if (!isValid) {
            return res.status(400).json({ message: 'Invalid payment signature' });
        }
        // Update order status
        const order = await db_1.prisma.order.update({
            where: { id: internalOrderId },
            data: {
                isPaid: true,
                razorpayPaymentId: razorpay_payment_id,
                status: 'ACCEPTED',
            },
        });
        return res.status(200).json({ message: 'Payment verified successfully', data: order });
    }
    catch (error) {
        console.error('Verify Payment Error:', error);
        return res.status(500).json({ message: error.message || 'Internal server error' });
    }
};
exports.verifyPayment = verifyPayment;
