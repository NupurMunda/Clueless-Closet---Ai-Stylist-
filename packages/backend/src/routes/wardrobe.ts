import { Router } from 'express';
import { wardrobeController } from '../controllers/wardrobeController.js';
import { authMiddleware } from '../middleware/auth.js';

const router = Router();

// All wardrobe routes require authentication
router.use(authMiddleware);

router.get('/', wardrobeController.getAll);
router.post('/', wardrobeController.create);
router.put('/:id', wardrobeController.update);
router.delete('/:id', wardrobeController.delete);
router.post('/:id/regenerate-tryon', wardrobeController.regenerateTryOn);

export default router;
