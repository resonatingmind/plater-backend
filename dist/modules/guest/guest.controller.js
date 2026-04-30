"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getAllRestaurants = exports.getOrderDetails = exports.createOrder = exports.getRestaurantMenu = void 0;
const db_1 = require("../../config/db");
const cache_1 = require("../../utils/cache");
const orders_service_1 = require("../orders/orders.service");
const getRestaurantMenu = async (req, res) => {
    try {
        const publicId = req.params.publicId;
        const tableCode = req.query.tableCode;
        // 1. Check cache for base menu data
        const cacheKey = `menu:${publicId}`;
        let baseData = cache_1.menuCache.get(cacheKey);
        if (!baseData) {
            // 2. Fetch from DB with minimal fields
            const restaurant = await db_1.prisma.restaurant.findUnique({
                where: { publicId },
                select: {
                    id: true,
                    name: true,
                    logoUrl: true,
                    isActive: true,
                    publicId: true,
                    currency: true,
                    categories: {
                        orderBy: { position: 'asc' },
                        select: {
                            id: true,
                            name: true,
                            position: true,
                            items: {
                                where: { isAvailable: true },
                                orderBy: { position: 'asc' },
                                select: {
                                    id: true,
                                    name: true,
                                    price: true,
                                    imageUrl: true,
                                    foodType: true,
                                    isAvailable: true,
                                    isBestseller: true,
                                    description: true,
                                    position: true
                                }
                            }
                        }
                    }
                }
            });
            if (!restaurant) {
                return res.status(404).json({ message: 'Restaurant not found' });
            }
            // Structure data as requested
            baseData = {
                restaurant: {
                    id: restaurant.id,
                    name: restaurant.name,
                    logoUrl: restaurant.logoUrl,
                    isActive: restaurant.isActive,
                    publicId: restaurant.publicId,
                    currency: restaurant.currency
                },
                categories: restaurant.categories.map(cat => ({
                    id: cat.id,
                    name: cat.name,
                    position: cat.position,
                    items: cat.items.map(item => ({
                        id: item.id,
                        name: item.name,
                        price: item.price,
                        imageUrl: item.imageUrl,
                        isVeg: item.foodType === 'VEG',
                        isAvailable: item.isAvailable,
                        isBestseller: item.isBestseller,
                        description: item.description,
                        foodType: item.foodType, // Keep for frontend legacy if needed
                        position: item.position
                    }))
                }))
            };
            // 3. Cache for 2 minutes (120s)
            cache_1.menuCache.set(cacheKey, baseData, 120);
        }
        // 4. Handle table info (not cached as it's dynamic per request)
        let table = null;
        if (tableCode) {
            table = await db_1.prisma.table.findUnique({
                where: { code: tableCode },
                select: { id: true, name: true, code: true, restaurantId: true }
            });
            if (table && table.restaurantId !== baseData.restaurant.id) {
                table = null;
            }
        }
        return res.status(200).json({
            success: true,
            data: {
                ...baseData,
                table: table ? { id: table.id, name: table.name, code: table.code } : null
            }
        });
    }
    catch (error) {
        console.error('Error fetching restaurant menu:', error);
        return res.status(500).json({ message: 'Internal server error' });
    }
};
exports.getRestaurantMenu = getRestaurantMenu;
const createOrder = async (req, res) => {
    try {
        const publicId = req.params.publicId;
        const { restaurantId, tableId, items, paymentMethod, note } = req.body;
        const restaurant = await db_1.prisma.restaurant.findUnique({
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
        const itemIds = items.map((i) => i.itemId);
        const dbItems = await db_1.prisma.menuItem.findMany({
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
            if (!dbItem)
                continue;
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
        const counter = await db_1.prisma.dailyOrderCounter.upsert({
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
        const order = await db_1.prisma.order.create({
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
        // Notify restaurant owner via socket
        (0, orders_service_1.notifyNewOrder)({
            ...order,
            items: orderItemsToCreate, // Include items for the dashboard card
            table: finalTableId ? await db_1.prisma.table.findUnique({ where: { id: finalTableId } }) : null
        });
        return res.status(201).json({
            message: 'Order created',
            data: {
                orderId: order.id,
                orderNumber: order.orderNumber,
                status: order.status
            }
        });
    }
    catch (error) {
        console.error('Error creating order:', error);
        return res.status(500).json({
            message: error?.message || 'Internal server error',
            error: error
        });
    }
};
exports.createOrder = createOrder;
const getOrderDetails = async (req, res) => {
    try {
        const orderId = req.params.orderId;
        const order = await db_1.prisma.order.findUnique({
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
    }
    catch (error) {
        console.error('Error fetching order details:', error);
        return res.status(500).json({ message: 'Internal server error' });
    }
};
exports.getOrderDetails = getOrderDetails;
const getAllRestaurants = async (req, res) => {
    try {
        const restaurants = await db_1.prisma.restaurant.findMany({
            where: { isActive: true },
            select: {
                id: true,
                name: true,
                publicId: true,
                logoUrl: true,
                city: true,
                state: true,
                isActive: true
            }
        });
        return res.status(200).json({ data: restaurants });
    }
    catch (error) {
        console.error('Error fetching restaurants:', error);
        return res.status(500).json({ message: 'Internal server error' });
    }
};
exports.getAllRestaurants = getAllRestaurants;
