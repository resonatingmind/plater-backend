import express, { Application } from 'express';
import cors from 'cors';
import compression from 'compression';
import { env } from './config/env';
import authRouter from './modules/auth/auth.routes';
import apiRouter from './routes/index';

// Initialize express
const app: Application = express();

// Add middlewares
app.use(compression());

// Centralized CORS configuration
const corsOrigins = [
  env.frontendUrl,
  'http://localhost:3000',
  'http://127.0.0.1:3000',
  'https://www.plater.live',
  'https://plater.live',
  ...env.allowedOrigins
];

app.use(cors({
  origin: Array.from(new Set(corsOrigins.filter(Boolean))), // Remove duplicates and empty values
  credentials: true,
}));
app.use(express.json());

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
app.use('/api/auth', authRouter);
app.use('/api', apiRouter);

app.get('/', (req, res) => {
  res.status(200).json({ status: 'ok', message: 'Welcome to Plater' });
});

// 404 handler for API routes
app.use('/api', (req, res) => {
  res.status(404).json({ error: 'Route not found', message: `Cannot ${req.method} ${req.url}` });
});

// Global error handler
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('Unhandled Error:', err);
  
  const status = err.status || err.statusCode || 500;
  const message = err.message || 'Internal server error';
  
  res.status(status).json({
    error: message,
    message: message,
    stack: process.env.NODE_ENV === 'development' ? err.stack : undefined
  });
});

export default app;