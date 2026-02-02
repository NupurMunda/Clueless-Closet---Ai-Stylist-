import { Router } from 'express';
import { jobsController } from '../controllers/jobsController.js';
import { authMiddleware } from '../middleware/auth.js';

const router = Router();

// All job routes require authentication
router.use(authMiddleware);

router.get('/:id', jobsController.getJobStatus);
router.get('/', jobsController.getUserJobs);

export default router;
