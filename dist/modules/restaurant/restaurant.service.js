"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.restaurantService = exports.RestaurantService = void 0;
const db_1 = require("../../config/db");
const time_1 = require("../../utils/time");
const cache_1 = require("../../utils/cache");
class RestaurantService {
    async getByOwnerId(ownerId) {
        return db_1.prisma.restaurant.findUnique({
            where: { ownerId },
        });
    }
    async update(ownerId, data) {
        // 🔹 Extra Logic: Cleanup conditional fields only if they are present in the input
        const updateData = { ...data };
        if (data.openingTime) {
            updateData.openingTimeMinutes = (0, time_1.timeToMinutes)(data.openingTime);
            delete updateData.openingTime;
        }
        if (data.closingTime) {
            updateData.closingTimeMinutes = (0, time_1.timeToMinutes)(data.closingTime);
            delete updateData.closingTime;
        }
        if (data.daysOpen) {
            updateData.daysOpen = { set: data.daysOpen };
        }
        if (data.phone !== undefined) {
            updateData.phone = data.phone?.trim() || null;
        }
        // Only update upiId if acceptUPI is specifically changed or upiId itself is changed
        if (data.acceptUPI !== undefined || data.upiId !== undefined) {
            // If we are turning off UPI, wipe the ID. Otherwise only update if provided.
            if (data.acceptUPI === false) {
                updateData.upiId = null;
            }
            else if (data.upiId !== undefined) {
                updateData.upiId = data.upiId;
            }
        }
        // Only update gstPercentage if gstEnabled specifically changed or value changed
        if (data.gstEnabled !== undefined || data.gstPercentage !== undefined) {
            if (data.gstEnabled === false) {
                updateData.gstPercentage = null;
            }
            else if (data.gstPercentage !== undefined) {
                updateData.gstPercentage = data.gstPercentage;
            }
        }
        if (data.gstNumber !== undefined) {
            updateData.gstNumber = data.gstNumber === '' ? null : data.gstNumber?.trim() || null;
        }
        console.log(`[RestaurantService.update] Executing update for ownerId: ${ownerId}`);
        console.log(`[RestaurantService.update] Final UpdateData:`, JSON.stringify(updateData, null, 2));
        try {
            const result = await db_1.prisma.restaurant.update({
                where: { ownerId },
                data: updateData,
            });
            // Clear menu cache so guest-side menu reflects changes immediately
            cache_1.menuCache.delete(`menu:${result.publicId}`);
            console.log(`[RestaurantService.update] Update successful`);
            return result;
        }
        catch (error) {
            console.error(`[RestaurantService.update] Prisma Error:`, error);
            throw error;
        }
    }
}
exports.RestaurantService = RestaurantService;
exports.restaurantService = new RestaurantService();
