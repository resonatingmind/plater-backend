"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const compression_1 = __importDefault(require("compression"));
const env_1 = require("./config/env");
const auth_routes_1 = __importDefault(require("./modules/auth/auth.routes"));
const index_1 = __importDefault(require("./routes/index"));
// Initialize express
const app = (0, express_1.default)();
// Add middlewares
app.use((0, compression_1.default)());
// Centralized CORS configuration
const corsOrigins = [
    env_1.env.frontendUrl,
    'http://localhost:3000',
    'http://127.0.0.1:3000',
    'https://www.plater.live',
    'https://plater.live',
    ...env_1.env.allowedOrigins
];
app.use((0, cors_1.default)({
    origin: Array.from(new Set(corsOrigins.filter(Boolean))), // Remove duplicates and empty values
    credentials: true,
}));
app.use(express_1.default.json());
// Request logger
app.use((req, res, next) => {
    console.log(`${req.method} ${req.url}`);
    next();
});
// Basic health check route
app.get('/health', (req, res) => {
    res.status(200).json({ status: 'ok', message: 'Server is running now' });
});
// Mount Routes
app.use('/api/auth', auth_routes_1.default);
app.use('/api', index_1.default);
app.get('/', (req, res) => {
    res.status(200).json({ status: 'ok', message: 'Welcome to Plater' });
});
// 404 handler for API routes
app.use('/api', (req, res) => {
    res.status(404).json({ error: 'Route not found', message: `Cannot ${req.method} ${req.url}` });
});
// Global error handler
app.use((err, req, res, next) => {
    console.error('Unhandled Error:', err);
    const status = err.status || err.statusCode || 500;
    const message = err.message || 'Internal server error';
    res.status(status).json({
        error: message,
        message: message,
        stack: process.env.NODE_ENV === 'development' ? err.stack : undefined
    });
});
exports.default = app;
