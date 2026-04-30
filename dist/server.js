"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const http_1 = __importDefault(require("http"));
const app_1 = __importDefault(require("./app"));
const env_1 = require("./config/env");
const db_1 = require("./config/db");
const s3_1 = __importDefault(require("./config/s3"));
const scheduler_1 = require("./utils/scheduler");
const menu_worker_1 = require("./modules/menu/menu.worker");
const socket_1 = require("./config/socket");
// Load environment variables (done via import from ./config/env)
// Start server on PORT
const PORT = env_1.env.port || 8000;
const server = http_1.default.createServer(app_1.default);
// Initialize Socket.io
(0, socket_1.initSocket)(server);
server.listen(PORT, () => {
    // Log success message
    console.log(`🚀 Server is running successfully on port ${PORT}`);
    // Optionally verify connections to show they are initialized
    if (db_1.prisma)
        console.log('✅ Prisma client initialized');
    if (db_1.supabase)
        console.log('✅ Supabase client initialized');
    if (s3_1.default)
        console.log('✅ AWS S3 client initialized');
    // Start background tasks
    (0, scheduler_1.startShopAutoCloseScheduler)();
    (0, menu_worker_1.initBestsellerWorker)();
});
