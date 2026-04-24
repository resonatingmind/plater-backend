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

// Initialize Socket.io
initSocket(server);

server.listen(PORT, () => {
  // Log success message
  console.log(`🚀 Server is running successfully on port ${PORT}`);
  
  // Optionally verify connections to show they are initialized
  if (prisma) console.log('✅ Prisma client initialized');
  if (supabase) console.log('✅ Supabase client initialized');
  if (s3) console.log('✅ AWS S3 client initialized');

  // Start background tasks
  startShopAutoCloseScheduler();
  initBestsellerWorker();
});