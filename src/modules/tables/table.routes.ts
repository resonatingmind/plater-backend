import { Router } from 'express';
import { tableController } from './table.controller';
import { authMiddleware } from '../../middleware/auth.middleware';

const router = Router();

router.use(authMiddleware);

router.get('/', tableController.list);
router.post('/', tableController.create);
router.delete('/:id', tableController.delete);

export default router;
