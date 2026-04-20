import { Router } from 'express';
import restaurantRoutes from '../modules/restaurant/restaurant.routes';
import uploadRoutes from '../modules/upload/upload.routes';

const router = Router();

router.use('/restaurant', restaurantRoutes);
router.use('/upload', uploadRoutes);

export default router;
