import { Router } from 'express';
import { CareersController } from './careers.controller';
import { careersRateLimiter } from '../../middleware/rateLimiter';
import { verifyRecaptcha } from '../../middleware/verifyRecaptcha';

const router = Router();

router.post('/', careersRateLimiter, CareersController.handleCareerSubmission);

export default router;
