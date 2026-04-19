import express, { Application } from 'express';
import cors from 'cors';

// Initialize express
const app: Application = express();

// Add middlewares
app.use(cors());
app.use(express.json());

// Basic health check route
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok', message: 'Server is running now' });
});

app.get('/', (req, res) => {
  res.status(200).json({ status: 'ok', message: 'Welcome to Plater' });
});

export default app;
