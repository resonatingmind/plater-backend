import { Router } from 'express';
import * as guestController from './guest.controller';

const router = Router();

router.get('/restaurants', guestController.getAllRestaurants);
router.get('/restaurant/:publicId', guestController.getRestaurantMenu);
router.post('/restaurant/:publicId/order', guestController.createOrder);

router.get('/order/:orderId', guestController.getOrderDetails);

export default router;