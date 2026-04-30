"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.verifyPaymentSignature = exports.createRazorpayOrder = void 0;
const razorpay_1 = __importDefault(require("razorpay"));
const crypto_1 = __importDefault(require("crypto"));
const env_1 = require("../../config/env");
const razorpay = new razorpay_1.default({
    key_id: env_1.env.razorpayKeyId,
    key_secret: env_1.env.razorpayKeySecret,
});
const createRazorpayOrder = async (amount, receipt) => {
    const options = {
        amount: Math.round(amount * 100), // amount in paise
        currency: 'INR',
        receipt: receipt,
    };
    try {
        const order = await razorpay.orders.create(options);
        return order;
    }
    catch (error) {
        console.error('Razorpay Order Creation Error:', error);
        throw new Error('Failed to create Razorpay order');
    }
};
exports.createRazorpayOrder = createRazorpayOrder;
const verifyPaymentSignature = (orderId, paymentId, signature) => {
    const body = orderId + '|' + paymentId;
    const expectedSignature = crypto_1.default
        .createHmac('sha256', env_1.env.razorpayKeySecret)
        .update(body.toString())
        .digest('hex');
    return expectedSignature === signature;
};
exports.verifyPaymentSignature = verifyPaymentSignature;
