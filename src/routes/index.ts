import { Router } from 'express';
import restaurantRoutes from '../modules/restaurant/restaurant.routes';
import uploadRoutes from '../modules/upload/upload.routes';
import userRoutes from '../modules/user/user.routes';
import tableRoutes from '../modules/tables/table.routes';
import menuRoutes from '../modules/menu/menu.routes';

const router = Router();

router.use('/restaurant', restaurantRoutes);
router.use('/upload', uploadRoutes);
router.use('/user', userRoutes);
router.use('/tables', tableRoutes);
router.use('/menu', menuRoutes);

export default router;
