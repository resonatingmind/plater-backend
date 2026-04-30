"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.tableController = exports.TableController = void 0;
const table_service_1 = require("./table.service");
const restaurant_service_1 = require("../restaurant/restaurant.service");
const env_1 = require("../../config/env");
class TableController {
    async list(req, res) {
        try {
            const userId = req.user?.userId;
            if (!userId)
                return res.status(401).json({ message: 'Unauthorized' });
            const restaurant = await restaurant_service_1.restaurantService.getByOwnerId(userId);
            if (!restaurant)
                return res.status(404).json({ message: 'Restaurant not found' });
            const pageStr = Array.isArray(req.query.page) ? req.query.page[0] : req.query.page;
            const limitStr = Array.isArray(req.query.limit) ? req.query.limit[0] : req.query.limit;
            const page = parseInt(pageStr) || 1;
            const limit = parseInt(limitStr) || 15;
            const tables = await table_service_1.TableService.getTables(restaurant.id, page, limit);
            return res.status(200).json(tables);
        }
        catch (error) {
            return res.status(500).json({ message: error.message });
        }
    }
    async create(req, res) {
        try {
            const userId = req.user?.userId;
            if (!userId)
                return res.status(401).json({ message: 'Unauthorized' });
            const { name } = req.body;
            if (!name)
                return res.status(400).json({ message: 'Table name is required' });
            const restaurant = await restaurant_service_1.restaurantService.getByOwnerId(userId);
            if (!restaurant)
                return res.status(404).json({ message: 'Restaurant not found' });
            const table = await table_service_1.TableService.createTable(restaurant.id, name);
            return res.status(201).json(table);
        }
        catch (error) {
            return res.status(500).json({ message: error.message });
        }
    }
    async delete(req, res) {
        try {
            const userId = req.user?.userId;
            if (!userId)
                return res.status(401).json({ message: 'Unauthorized' });
            const { id } = req.params;
            const restaurant = await restaurant_service_1.restaurantService.getByOwnerId(userId);
            if (!restaurant)
                return res.status(404).json({ message: 'Restaurant not found' });
            await table_service_1.TableService.deleteTable(restaurant.id, id);
            return res.status(200).json({ message: 'Table deleted successfully' });
        }
        catch (error) {
            if (error.message === 'Table not found') {
                return res.status(404).json({ message: error.message });
            }
            if (error.message === 'Cannot delete table with active or past orders') {
                return res.status(400).json({ message: error.message });
            }
            return res.status(500).json({ message: error.message });
        }
    }
    async getOrders(req, res) {
        try {
            const userId = req.user?.userId;
            if (!userId)
                return res.status(401).json({ message: 'Unauthorized' });
            const restaurant = await restaurant_service_1.restaurantService.getByOwnerId(userId);
            if (!restaurant)
                return res.status(404).json({ message: 'Restaurant not found' });
            const { id } = req.params;
            const orders = await table_service_1.TableService.getTableOrders(restaurant.id, id);
            return res.status(200).json(orders);
        }
        catch (error) {
            return res.status(500).json({ message: error.message });
        }
    }
    async getQR(req, res) {
        try {
            const userId = req.user?.userId;
            if (!userId)
                return res.status(401).json({ message: 'Unauthorized' });
            const restaurant = await restaurant_service_1.restaurantService.getByOwnerId(userId);
            if (!restaurant)
                return res.status(404).json({ message: 'Restaurant not found' });
            const { id } = req.params;
            const table = await table_service_1.TableService.getTableQRInfo(restaurant.id, id);
            const qrUrl = `${env_1.env.frontendUrl}/r/${restaurant.publicId}?tableCode=${table.code}`;
            return res.status(200).json({ url: qrUrl });
        }
        catch (error) {
            return res.status(500).json({ message: error.message });
        }
    }
}
exports.TableController = TableController;
exports.tableController = new TableController();
