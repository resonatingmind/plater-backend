"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createOrder = exports.getAnalyticsData = exports.notifyNewOrder = exports.updateOrderPayment = exports.updateOrderStatus = exports.getRestaurantOrders = void 0;
const db_1 = require("../../config/db");
const socket_1 = require("../../config/socket");
const time_1 = require("../../utils/time");
const getRestaurantOrders = async (restaurantId) => {
    const restaurant = await db_1.prisma.restaurant.findUnique({
        where: { id: restaurantId },
        select: { openingTimeMinutes: true, closingTimeMinutes: true }
    });
    const orders = await db_1.prisma.order.findMany({
        where: { restaurantId },
        include: {
            items: true,
            table: true,
        },
        orderBy: { createdAt: 'desc' },
    });
    // If no timing info, return all orders (fallback)
    if (!restaurant || restaurant.openingTimeMinutes === null || restaurant.closingTimeMinutes === null) {
        return orders;
    }
    const currentMinutes = (0, time_1.getCurrentMinutes)();
    const { openingTimeMinutes, closingTimeMinutes } = restaurant;
    // Determine if the shop is currently "closed" (between closing and opening)
    let isClosedNow = false;
    if (closingTimeMinutes > openingTimeMinutes) {
        // Normal day: open 9:00, close 22:00
        isClosedNow = currentMinutes >= closingTimeMinutes || currentMinutes < openingTimeMinutes;
    }
    else {
        // Overnight: open 18:00, close 02:00
        isClosedNow = currentMinutes >= closingTimeMinutes && currentMinutes < openingTimeMinutes;
    }
    // Calculate the start of the current business session
    const now = new Date();
    const sessionStart = new Date(now);
    if (currentMinutes < openingTimeMinutes) {
        sessionStart.setDate(sessionStart.getDate() - 1);
    }
    sessionStart.setHours(Math.floor(openingTimeMinutes / 60), openingTimeMinutes % 60, 0, 0);
    // Filter orders:
    // 1. Keep all non-SERVED orders (staff might still be finishing them)
    // 2. Hide all SERVED orders if the shop is currently closed
    // 3. Hide SERVED orders created before the current business session
    return orders.filter(order => {
        if (order.status !== 'SERVED')
            return true;
        if (isClosedNow)
            return false;
        return new Date(order.createdAt) >= sessionStart;
    });
};
exports.getRestaurantOrders = getRestaurantOrders;
const updateOrderStatus = async (orderId, status, restaurantId) => {
    const order = await db_1.prisma.order.update({
        where: { id: orderId, restaurantId },
        data: { status },
        include: {
            items: true,
            table: true,
        },
    });
    // Emit event to restaurant room
    const io = (0, socket_1.getIO)();
    io.to(`restaurant:${restaurantId}`).emit('order:status_updated', order);
    return order;
};
exports.updateOrderStatus = updateOrderStatus;
const updateOrderPayment = async (orderId, isPaid, restaurantId) => {
    const order = await db_1.prisma.order.update({
        where: { id: orderId, restaurantId },
        data: { isPaid },
        include: {
            items: true,
            table: true,
        },
    });
    // Emit event to restaurant room
    const io = (0, socket_1.getIO)();
    io.to(`restaurant:${restaurantId}`).emit('order:payment_updated', order);
    return order;
};
exports.updateOrderPayment = updateOrderPayment;
const notifyNewOrder = (order) => {
    const io = (0, socket_1.getIO)();
    io.to(`restaurant:${order.restaurantId}`).emit('order:new', order);
};
exports.notifyNewOrder = notifyNewOrder;
const getAnalyticsData = async (restaurantId, range) => {
    const now = new Date();
    let startDate;
    let prevStartDate;
    let prevEndDate;
    if (range === 'today') {
        startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        prevStartDate = new Date(startDate);
        prevStartDate.setDate(prevStartDate.getDate() - 1);
        prevEndDate = new Date(startDate);
    }
    else if (range === '7days') {
        startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 7);
        prevStartDate = new Date(startDate);
        prevStartDate.setDate(prevStartDate.getDate() - 7);
        prevEndDate = new Date(startDate);
    }
    else {
        // 30 days
        startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 30);
        prevStartDate = new Date(startDate);
        prevStartDate.setDate(prevStartDate.getDate() - 30);
        prevEndDate = new Date(startDate);
    }
    // Fetch current period orders
    const orders = await db_1.prisma.order.findMany({
        where: {
            restaurantId,
            createdAt: { gte: startDate },
        },
        include: { items: true },
        orderBy: { createdAt: 'desc' },
    });
    // Fetch previous period orders for KPIs
    const prevOrders = await db_1.prisma.order.findMany({
        where: {
            restaurantId,
            createdAt: { gte: prevStartDate, lt: prevEndDate },
        },
        select: { totalAmount: true },
    });
    // Calculate current KPIs
    const totalRevenue = orders.reduce((sum, order) => sum + order.totalAmount, 0);
    const totalOrders = orders.length;
    const averageOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;
    // Calculate previous KPIs
    const prevRevenue = prevOrders.reduce((sum, order) => sum + order.totalAmount, 0);
    const prevTotalOrders = prevOrders.length;
    const prevAov = prevTotalOrders > 0 ? prevRevenue / prevTotalOrders : 0;
    const calculateChange = (current, previous) => {
        if (previous === 0)
            return current > 0 ? 100 : 0;
        return Number(((current - previous) / previous * 100).toFixed(1));
    };
    // Revenue Chart Data
    const chartData = [];
    if (range === 'today') {
        for (let i = 0; i <= now.getHours(); i++) {
            const hour = i.toString().padStart(2, '0') + ':00';
            const revenue = orders
                .filter(o => new Date(o.createdAt).getHours() === i)
                .reduce((sum, o) => sum + o.totalAmount, 0);
            chartData.push({ time: hour, revenue });
        }
    }
    else if (range === '7days') {
        for (let i = 6; i >= 0; i--) {
            const d = new Date();
            d.setDate(d.getDate() - i);
            const dateStr = d.toLocaleDateString('en-US', { weekday: 'short' });
            const revenue = orders
                .filter(o => new Date(o.createdAt).toDateString() === d.toDateString())
                .reduce((sum, o) => sum + o.totalAmount, 0);
            chartData.push({ time: dateStr, revenue });
        }
    }
    else {
        // 30 days - show every 3rd day to keep it clean
        for (let i = 29; i >= 0; i--) {
            const d = new Date();
            d.setDate(d.getDate() - i);
            const dateStr = d.toLocaleDateString('en-US', { day: 'numeric', month: 'short' });
            const revenue = orders
                .filter(o => new Date(o.createdAt).toDateString() === d.toDateString())
                .reduce((sum, o) => sum + o.totalAmount, 0);
            // Push every day but label fewer if needed? Actually recharts handles this well.
            chartData.push({ time: dateStr, revenue });
        }
    }
    // Top Selling Items (All items)
    const itemMap = new Map();
    // First, get all menu items to ensure we include items with 0 sales
    const allMenuItems = await db_1.prisma.menuItem.findMany({
        where: { restaurantId },
        select: { name: true, price: true, imageUrl: true }
    });
    allMenuItems.forEach(item => {
        itemMap.set(item.name, { name: item.name, orders: 0, revenue: 0, price: item.price, imageUrl: item.imageUrl });
    });
    orders.forEach(order => {
        order.items.forEach(item => {
            const existing = itemMap.get(item.name);
            if (existing) {
                existing.orders += item.quantity;
                existing.revenue += item.price * item.quantity;
            }
            else {
                // Fallback for items that might have been deleted from menu but exist in orders
                itemMap.set(item.name, {
                    name: item.name,
                    orders: item.quantity,
                    revenue: item.price * item.quantity,
                    price: item.price
                });
            }
        });
    });
    const topItems = Array.from(itemMap.values())
        .sort((a, b) => b.orders - a.orders || b.revenue - a.revenue);
    // Recent Orders (Last 10)
    const recentOrders = orders.slice(0, 10).map(order => ({
        id: order.id,
        orderNumber: order.orderNumber,
        amount: order.totalAmount,
        status: order.status,
        time: order.createdAt
    }));
    return {
        kpis: {
            totalRevenue: { value: totalRevenue, change: calculateChange(totalRevenue, prevRevenue) },
            totalOrders: { value: totalOrders, change: calculateChange(totalOrders, prevTotalOrders) },
            averageOrderValue: { value: averageOrderValue, change: calculateChange(averageOrderValue, prevAov) }
        },
        revenueChart: chartData,
        topItems,
        recentOrders
    };
};
exports.getAnalyticsData = getAnalyticsData;
const createOrder = async (restaurantId, data) => {
    const { tableId, items, specialInstructions, isPaid = false } = data;
    const dbItems = await db_1.prisma.menuItem.findMany({
        where: {
            id: { in: items.map(i => i.menuItemId) },
            restaurantId
        }
    });
    let totalAmount = 0;
    const orderItemsToCreate = items.map(item => {
        const dbItem = dbItems.find(i => i.id === item.menuItemId);
        if (!dbItem)
            throw new Error(`Item ${item.menuItemId} not found`);
        totalAmount += dbItem.price * item.quantity;
        return {
            menuItemId: dbItem.id,
            name: dbItem.name,
            price: dbItem.price,
            quantity: item.quantity
        };
    });
    const today = new Date().toISOString().split('T')[0];
    const counter = await db_1.prisma.dailyOrderCounter.upsert({
        where: {
            restaurantId_date: {
                restaurantId,
                date: today
            }
        },
        update: { count: { increment: 1 } },
        create: { restaurantId, date: today, count: 1 }
    });
    const orderNumber = counter.count.toString().padStart(3, '0');
    const order = await db_1.prisma.order.create({
        data: {
            restaurantId,
            tableId: tableId || null,
            status: 'NOT_ACCEPTED',
            totalAmount,
            isPaid,
            specialInstructions,
            orderNumber,
            items: {
                create: orderItemsToCreate
            }
        },
        include: {
            items: true,
            table: true
        }
    });
    (0, exports.notifyNewOrder)(order);
    return order;
};
exports.createOrder = createOrder;
