"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.uploadController = exports.UploadController = void 0;
const upload_service_1 = require("./upload.service");
const restaurant_service_1 = require("../restaurant/restaurant.service");
class UploadController {
    async uploadLogo(req, res) {
        try {
            const userId = req.user?.userId;
            if (!userId) {
                return res.status(401).json({ message: 'Unauthorized' });
            }
            const file = req.file;
            if (!file) {
                return res.status(400).json({ message: 'No file uploaded' });
            }
            // 1. Get existing restaurant to check for old logo
            const restaurant = await restaurant_service_1.restaurantService.getByOwnerId(userId);
            if (restaurant?.logoUrl) {
                console.log(`[UploadController] Found existing logo, deleting: ${restaurant.logoUrl}`);
                await upload_service_1.uploadService.deleteFile(restaurant.logoUrl);
            }
            // 2. Upload new logo
            const url = await upload_service_1.uploadService.uploadLogo(file);
            // 3. Persist to database immediately
            console.log(`[UploadController] Uploaded to S3. Updating database for userId: ${userId} with new URL`);
            const updatedRestaurant = await restaurant_service_1.restaurantService.update(userId, { logoUrl: url });
            if (!updatedRestaurant) {
                console.warn(`[UploadController] Database update appeared to fail or returned null for userId: ${userId}`);
            }
            else {
                console.log(`[UploadController] Database successfully updated with logoUrl: ${updatedRestaurant.logoUrl}`);
            }
            return res.status(200).json({ url, message: 'Logo updated successfully' });
        }
        catch (error) {
            console.error(`[UploadController] Error:`, error);
            return res.status(500).json({ message: error.message });
        }
    }
    async uploadImage(req, res) {
        try {
            const file = req.file;
            if (!file) {
                return res.status(400).json({ message: 'No file uploaded' });
            }
            const folder = req.query.folder || 'images';
            const url = await upload_service_1.uploadService.uploadImage(file, folder);
            return res.status(200).json({ url, message: 'Image uploaded successfully' });
        }
        catch (error) {
            console.error(`[UploadController.uploadImage] Error:`, error);
            return res.status(500).json({ message: error.message });
        }
    }
    async removeLogo(req, res) {
        try {
            const userId = req.user?.userId;
            if (!userId) {
                return res.status(401).json({ message: 'Unauthorized' });
            }
            const restaurant = await restaurant_service_1.restaurantService.getByOwnerId(userId);
            if (restaurant?.logoUrl) {
                await upload_service_1.uploadService.deleteFile(restaurant.logoUrl);
                await restaurant_service_1.restaurantService.update(userId, { logoUrl: null });
            }
            return res.status(200).json({ message: 'Logo removed successfully' });
        }
        catch (error) {
            console.error(`[UploadController.removeLogo] Error:`, error);
            return res.status(500).json({ message: error.message });
        }
    }
}
exports.UploadController = UploadController;
exports.uploadController = new UploadController();
