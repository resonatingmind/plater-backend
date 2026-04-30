"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const multer_1 = __importDefault(require("multer"));
const upload_controller_1 = require("./upload.controller");
const auth_middleware_1 = require("../../middleware/auth.middleware");
const router = (0, express_1.Router)();
const upload = (0, multer_1.default)({ storage: multer_1.default.memoryStorage() });
router.post('/logo', auth_middleware_1.authMiddleware, upload.single('logo'), upload_controller_1.uploadController.uploadLogo);
router.post('/image', auth_middleware_1.authMiddleware, upload.single('image'), upload_controller_1.uploadController.uploadImage);
router.delete('/logo', auth_middleware_1.authMiddleware, upload_controller_1.uploadController.removeLogo);
exports.default = router;
