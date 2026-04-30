"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.restaurantController = exports.RestaurantController = void 0;
const zod_1 = require("zod");
const restaurant_service_1 = require("./restaurant.service");
const restaurant_validation_1 = require("./restaurant.validation");
class RestaurantController {
    async getMe(req, res) {
        try {
            const userId = req.user?.userId;
            console.log(`[RestaurantController.getMe] Fetching for userId: ${userId}`);
            if (!userId) {
                return res.status(401).json({ message: 'Unauthorized' });
            }
            const restaurant = await restaurant_service_1.restaurantService.getByOwnerId(userId);
            if (!restaurant) {
                console.log(`[RestaurantController.getMe] Restaurant not found for userId: ${userId}`);
                return res.status(404).json({ message: 'Restaurant not found' });
            }
            return res.status(200).json(restaurant);
        }
        catch (error) {
            console.error(`[RestaurantController.getMe] Error:`, error);
            return res.status(500).json({ message: error.message });
        }
    }
    async update(req, res) {
        try {
            const userId = req.user?.userId;
            console.log(`[RestaurantController.update] Updating for userId: ${userId}`);
            if (!userId) {
                return res.status(401).json({ message: 'Unauthorized' });
            }
            console.log(`[RestaurantController.update] Body:`, JSON.stringify(req.body));
            const validatedData = restaurant_validation_1.updateRestaurantSchema.parse(req.body);
            const restaurant = await restaurant_service_1.restaurantService.update(userId, validatedData);
            console.log(`[RestaurantController.update] Success for userId: ${userId}`);
            return res.status(200).json(restaurant);
        }
        catch (error) {
            console.error('[RestaurantController.update] Error:', error);
            if (error instanceof zod_1.z.ZodError) {
                return res.status(400).json({
                    message: 'Validation failed',
                    errors: error.issues
                });
            }
            return res.status(500).json({
                message: 'Internal server error',
                error: error.message
            });
        }
    }
}
exports.RestaurantController = RestaurantController;
exports.restaurantController = new RestaurantController();
