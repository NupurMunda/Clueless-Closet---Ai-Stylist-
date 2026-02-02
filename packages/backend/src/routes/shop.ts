import { Router } from 'express';
import { shopController } from '../controllers/shopController.js';
import { authMiddleware } from '../middleware/auth.js';

const router = Router();

// All shop routes require authentication
router.use(authMiddleware);

router.post('/evaluate', shopController.evaluate);

export default router;
