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
exports.createOrder = exports.updatePayment = exports.getAnalytics = exports.updateStatus = exports.getOrders = void 0;
const ordersService = __importStar(require("./orders.service"));
const db_1 = require("../../config/db");
const client_1 = require("@prisma/client");
const getOwnerRestaurant = async (userId) => {
    return await db_1.prisma.restaurant.findUnique({
        where: { ownerId: userId },
    });
};
const getOrders = async (req, res) => {
    try {
        const userId = req.user?.userId;
        if (!userId)
            return res.status(401).json({ message: 'Unauthorized' });
        const restaurant = await getOwnerRestaurant(userId);
        if (!restaurant)
            return res.status(404).json({ message: 'Restaurant not found' });
        const orders = await ordersService.getRestaurantOrders(restaurant.id);
        res.json(orders);
    }
    catch (error) {
        res.status(500).json({ message: 'Internal server error' });
    }
};
exports.getOrders = getOrders;
const updateStatus = async (req, res) => {
    try {
        const userId = req.user?.userId;
        const { id } = req.params;
        const { status } = req.body;
        if (!userId)
            return res.status(401).json({ message: 'Unauthorized' });
        if (!Object.values(client_1.OrderStatus).includes(status)) {
            return res.status(400).json({ message: 'Invalid status' });
        }
        const restaurant = await getOwnerRestaurant(userId);
        if (!restaurant)
            return res.status(404).json({ message: 'Restaurant not found' });
        const order = await ordersService.updateOrderStatus(id, status, restaurant.id);
        res.json(order);
    }
    catch (error) {
        res.status(500).json({ message: 'Internal server error' });
    }
};
exports.updateStatus = updateStatus;
const getAnalytics = async (req, res) => {
    try {
        const userId = req.user?.userId;
        const { range } = req.query;
        if (!userId)
            return res.status(401).json({ message: 'Unauthorized' });
        const restaurant = await getOwnerRestaurant(userId);
        if (!restaurant)
            return res.status(404).json({ message: 'Restaurant not found' });
        const analytics = await ordersService.getAnalyticsData(restaurant.id, range || 'today');
        res.json(analytics);
    }
    catch (error) {
        res.status(500).json({ message: 'Internal server error' });
    }
};
exports.getAnalytics = getAnalytics;
const updatePayment = async (req, res) => {
    try {
        const userId = req.user?.userId;
        const { id } = req.params;
        const { isPaid } = req.body;
        if (!userId)
            return res.status(401).json({ message: 'Unauthorized' });
        const restaurant = await getOwnerRestaurant(userId);
        if (!restaurant)
            return res.status(404).json({ message: 'Restaurant not found' });
        const order = await ordersService.updateOrderPayment(id, isPaid, restaurant.id);
        res.json(order);
    }
    catch (error) {
        res.status(500).json({ message: 'Internal server error' });
    }
};
exports.updatePayment = updatePayment;
const createOrder = async (req, res) => {
    try {
        const userId = req.user?.userId;
        if (!userId)
            return res.status(401).json({ message: 'Unauthorized' });
        const restaurant = await getOwnerRestaurant(userId);
        if (!restaurant)
            return res.status(404).json({ message: 'Restaurant not found' });
        const order = await ordersService.createOrder(restaurant.id, req.body);
        res.status(201).json(order);
    }
    catch (error) {
        res.status(500).json({ message: error.message || 'Internal server error' });
    }
};
exports.createOrder = createOrder;
