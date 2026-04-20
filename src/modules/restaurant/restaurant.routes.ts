import { Router } from 'express';
import { restaurantController } from './restaurant.controller';
import { authMiddleware } from '../../middleware/auth.middleware';

const router = Router();

router.get('/me', authMiddleware, restaurantController.getMe);
router.put('/', authMiddleware, restaurantController.update);

export default router;
