import { Router } from 'express';
import * as paymentController from './payment.controller';

const router = Router();

router.post('/create-order', paymentController.createOrder);
router.post('/verify', paymentController.verifyPayment);

export default router;
