import { Router } from 'express';
import { userController } from './user.controller';
import { authMiddleware } from '../../middleware/auth.middleware';

const userRouter = Router();

userRouter.get('/me', authMiddleware, userController.getMe);
userRouter.put('/me', authMiddleware, userController.updateMe);

export default userRouter;
