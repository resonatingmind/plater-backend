import { Router } from 'express';
import { authController, logout } from './auth.controller';

const router = Router();

router.post('/signup', authController.signup);
router.get('/verify-email', authController.verifyEmail);
router.post('/resend-verification', authController.resendVerification);
router.post('/login', authController.login);
router.post('/forgot-password', authController.forgotPassword);
router.post('/reset-password', authController.resetPassword);
router.post('/logout', logout);

export default router;
