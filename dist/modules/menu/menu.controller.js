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
exports.reorderMenuItems = exports.deleteMenuItem = exports.updateMenuItem = exports.createMenuItem = exports.reorderCategories = exports.deleteCategory = exports.updateCategory = exports.createCategory = exports.getMenu = void 0;
const menu_service_1 = require("./menu.service");
const v = __importStar(require("./menu.validation"));
const restaurant_service_1 = require("../restaurant/restaurant.service");
const getRestaurant = async (req, res) => {
    const userId = req.user?.userId;
    if (!userId) {
        res.status(401).json({ success: false, message: 'Unauthorized' });
        return null;
    }
    const restaurant = await restaurant_service_1.restaurantService.getByOwnerId(userId);
    if (!restaurant) {
        res.status(404).json({ success: false, message: 'Restaurant not found' });
        return null;
    }
    return restaurant;
};
const getMenu = async (req, res) => {
    try {
        const restaurant = await getRestaurant(req, res);
        if (!restaurant)
            return;
        const menu = await menu_service_1.MenuService.getMenu(restaurant.id);
        res.json({ success: true, data: menu });
    }
    catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};
exports.getMenu = getMenu;
const createCategory = async (req, res) => {
    try {
        const restaurant = await getRestaurant(req, res);
        if (!restaurant)
            return;
        const data = v.createCategorySchema.parse(req.body);
        const category = await menu_service_1.MenuService.createCategory(restaurant.id, data.name);
        res.status(201).json({ success: true, data: category });
    }
    catch (error) {
        res.status(400).json({ success: false, error: error.message });
    }
};
exports.createCategory = createCategory;
const updateCategory = async (req, res) => {
    try {
        const restaurant = await getRestaurant(req, res);
        if (!restaurant)
            return;
        const data = v.updateCategorySchema.parse(req.body);
        const category = await menu_service_1.MenuService.updateCategory(restaurant.id, req.params.id, data.name);
        res.json({ success: true, data: category });
    }
    catch (error) {
        res.status(400).json({ success: false, error: error.message });
    }
};
exports.updateCategory = updateCategory;
const deleteCategory = async (req, res) => {
    try {
        const restaurant = await getRestaurant(req, res);
        if (!restaurant)
            return;
        await menu_service_1.MenuService.deleteCategory(restaurant.id, req.params.id);
        res.json({ success: true, message: 'Category deleted' });
    }
    catch (error) {
        res.status(400).json({ success: false, error: error.message });
    }
};
exports.deleteCategory = deleteCategory;
const reorderCategories = async (req, res) => {
    try {
        const restaurant = await getRestaurant(req, res);
        if (!restaurant)
            return;
        const data = v.reorderCategoriesSchema.parse(req.body);
        await menu_service_1.MenuService.reorderCategories(restaurant.id, data.categories);
        res.json({ success: true, message: 'Categories reordered' });
    }
    catch (error) {
        res.status(400).json({ success: false, error: error.message });
    }
};
exports.reorderCategories = reorderCategories;
const createMenuItem = async (req, res) => {
    try {
        const restaurant = await getRestaurant(req, res);
        if (!restaurant)
            return;
        const data = v.createMenuItemSchema.parse(req.body);
        const item = await menu_service_1.MenuService.createMenuItem(restaurant.id, data);
        res.status(201).json({ success: true, data: item });
    }
    catch (error) {
        res.status(400).json({ success: false, error: error.message });
    }
};
exports.createMenuItem = createMenuItem;
const updateMenuItem = async (req, res) => {
    try {
        const restaurant = await getRestaurant(req, res);
        if (!restaurant)
            return;
        const data = v.updateMenuItemSchema.parse(req.body);
        const item = await menu_service_1.MenuService.updateMenuItem(restaurant.id, req.params.id, data);
        res.json({ success: true, data: item });
    }
    catch (error) {
        res.status(400).json({ success: false, error: error.message });
    }
};
exports.updateMenuItem = updateMenuItem;
const deleteMenuItem = async (req, res) => {
    try {
        const restaurant = await getRestaurant(req, res);
        if (!restaurant)
            return;
        await menu_service_1.MenuService.deleteMenuItem(restaurant.id, req.params.id);
        res.json({ success: true, message: 'Item deleted' });
    }
    catch (error) {
        res.status(400).json({ success: false, error: error.message });
    }
};
exports.deleteMenuItem = deleteMenuItem;
const reorderMenuItems = async (req, res) => {
    try {
        const restaurant = await getRestaurant(req, res);
        if (!restaurant)
            return;
        const data = v.reorderMenuItemsSchema.parse(req.body);
        await menu_service_1.MenuService.reorderMenuItems(restaurant.id, data.items);
        res.json({ success: true, message: 'Items reordered' });
    }
    catch (error) {
        res.status(400).json({ success: false, error: error.message });
    }
};
exports.reorderMenuItems = reorderMenuItems;
