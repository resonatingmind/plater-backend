"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.userController = void 0;
const user_service_1 = require("./user.service");
const user_validation_1 = require("./user.validation");
exports.userController = {
    async getMe(req, res) {
        try {
            const userId = req.user?.userId;
            if (!userId)
                return res.status(401).json({ message: 'Unauthorized' });
            const user = await user_service_1.userService.getById(userId);
            if (!user)
                return res.status(404).json({ message: 'User not found' });
            res.status(200).json(user);
        }
        catch (error) {
            res.status(500).json({ message: error.message });
        }
    },
    async updateMe(req, res) {
        try {
            const userId = req.user?.userId;
            if (!userId)
                return res.status(401).json({ message: 'Unauthorized' });
            const validatedData = user_validation_1.updateUserSchema.parse(req.body);
            const result = await user_service_1.userService.update(userId, validatedData);
            res.status(200).json({
                message: result.emailChanged
                    ? 'Profile updated. Please verify your new email address.'
                    : 'Profile updated successfully',
                ...result
            });
        }
        catch (error) {
            if (error.name === 'ZodError') {
                return res.status(400).json({ message: 'Validation failed', errors: error.errors });
            }
            const clientErrors = ['Phone number already in use', 'Email already in use', 'User not found'];
            if (clientErrors.includes(error.message)) {
                return res.status(400).json({ message: error.message });
            }
            res.status(500).json({ message: error.message });
        }
    }
};
