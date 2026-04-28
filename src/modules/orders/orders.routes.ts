import { Router } from 'express';
import * as ordersController from './orders.controller';
import { authMiddleware } from '../../middleware/auth.middleware';

const ordersRouter = Router();

ordersRouter.use(authMiddleware);

ordersRouter.get('/', ordersController.getOrders);
ordersRouter.post('/', ordersController.createOrder);
ordersRouter.get('/analytics', ordersController.getAnalytics);
ordersRouter.patch('/:id/status', ordersController.updateStatus);
ordersRouter.patch('/:id/payment', ordersController.updatePayment);

export default ordersRouter;