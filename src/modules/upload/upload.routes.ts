import { Router } from 'express';
import multer from 'multer';
import { uploadController } from './upload.controller';
import { authMiddleware } from '../../middleware/auth.middleware';

const router = Router();
const upload = multer({ storage: multer.memoryStorage() });

router.post('/logo', authMiddleware, upload.single('logo'), uploadController.uploadLogo);
router.post('/image', authMiddleware, upload.single('image'), uploadController.uploadImage);
router.delete('/logo', authMiddleware, uploadController.removeLogo);

export default router;
