import { Router } from 'express';
import * as guestController from './guest.controller';

const router = Router();

router.get('/restaurant/:publicId', guestController.getRestaurantMenu);

export default router;
