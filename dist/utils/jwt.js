"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.verifyToken = exports.generateResetToken = exports.generateVerificationToken = exports.generateToken = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const JWT_SECRET = process.env.JWT_SECRET || 'fallback-secret-for-dev';
// For SaaS, access token typically lives shorter, but per user request we use simply "access tokens only for now".
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';
const VERIFY_EXPIRES_IN = '15m';
const RESET_EXPIRES_IN = '15m';
const generateToken = (payload, expiresIn = JWT_EXPIRES_IN) => {
    return jsonwebtoken_1.default.sign(payload, JWT_SECRET, { expiresIn: expiresIn });
};
exports.generateToken = generateToken;
const generateVerificationToken = (userId, extraData = {}) => {
    return (0, exports.generateToken)({ userId, ...extraData }, VERIFY_EXPIRES_IN);
};
exports.generateVerificationToken = generateVerificationToken;
const generateResetToken = (userId) => {
    return (0, exports.generateToken)({ userId }, RESET_EXPIRES_IN);
};
exports.generateResetToken = generateResetToken;
const verifyToken = (token) => {
    return jsonwebtoken_1.default.verify(token, JWT_SECRET);
};
exports.verifyToken = verifyToken;
