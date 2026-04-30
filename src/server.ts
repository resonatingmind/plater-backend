import http from 'http';
import app from './app';
import { env } from './config/env';
import { prisma, supabase } from './config/db';
import s3 from './config/s3';
import { startShopAutoCloseScheduler } from './utils/scheduler';
import { initBestsellerWorker } from './modules/menu/menu.worker';
import { initSocket } from './config/socket';

// Load environment variables (done via import from ./config/env)

// Start server on PORT
const PORT = env.port || 8000;
const server = http.createServer(app);

// Log startup PID for debugging
console.log(`[Process] Starting server with PID: ${process.pid}`);

// Initialize Socket.io
initSocket(server);

// Explicit error handling for the server
server.on('error', (err: any) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`\n❌ ERROR: Port ${PORT} is already in use.`);
    console.error(`Check for ghost processes with: sudo lsof -i :${PORT}`);
    console.error(`Then kill it with: sudo kill -9 <PID>\n`);
    process.exit(1);
  } else {
    console.error('Server error:', err);
  }
});

server.listen(PORT, '0.0.0.0', () => {
  // Log success message
  console.log(`🚀 Server is running successfully on port ${PORT} (PID: ${process.pid})`);
  
  // Optionally verify connections to show they are initialized
  if (prisma) console.log('✅ Prisma client initialized');
  if (supabase) console.log('✅ Supabase client initialized');
  if (s3) console.log('✅ AWS S3 client initialized');

  // Start background tasks
  startShopAutoCloseScheduler();
  initBestsellerWorker();
});