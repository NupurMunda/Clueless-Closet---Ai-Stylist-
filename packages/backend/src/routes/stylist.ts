import { Router } from 'express';
import { stylistController } from '../controllers/stylistController.js';
import { authMiddleware } from '../middleware/auth.js';

const router = Router();

// All stylist routes require authentication
router.use(authMiddleware);

router.post('/outfits', stylistController.generateOutfits);
router.get('/outfits', stylistController.getOutfits);

export default router;
