"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const user_controller_1 = require("./user.controller");
const auth_middleware_1 = require("../../middleware/auth.middleware");
const userRouter = (0, express_1.Router)();
userRouter.get('/me', auth_middleware_1.authMiddleware, user_controller_1.userController.getMe);
userRouter.put('/me', auth_middleware_1.authMiddleware, user_controller_1.userController.updateMe);
exports.default = userRouter;
