import { Router } from 'express';
import { ContactController } from './contact.controller';
import { contactRateLimiter } from '../../middleware/rateLimiter';
import { verifyRecaptcha } from '../../middleware/verifyRecaptcha';

const router = Router();

router.post('/', contactRateLimiter, ContactController.handleContactSubmission);

export default router;
