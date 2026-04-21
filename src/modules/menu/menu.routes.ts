import { Router } from 'express';
import * as menuController from './menu.controller';
import { authMiddleware } from '../../middleware/auth.middleware';

const router = Router();

router.use(authMiddleware);

// Menu structure
router.get('/', menuController.getMenu);

// Category routes
router.post('/categories', menuController.createCategory);
router.put('/categories/reorder', menuController.reorderCategories);
router.put('/categories/:id', menuController.updateCategory);
router.delete('/categories/:id', menuController.deleteCategory);

// Item routes
router.post('/items', menuController.createMenuItem);
router.put('/items/reorder', menuController.reorderMenuItems);
router.put('/items/:id', menuController.updateMenuItem);
router.delete('/items/:id', menuController.deleteMenuItem);

export default router;
