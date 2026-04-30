"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const restaurant_controller_1 = require("./restaurant.controller");
const auth_middleware_1 = require("../../middleware/auth.middleware");
const router = (0, express_1.Router)();
router.get('/me', auth_middleware_1.authMiddleware, restaurant_controller_1.restaurantController.getMe);
router.put('/', auth_middleware_1.authMiddleware, restaurant_controller_1.restaurantController.update);
exports.default = router;
