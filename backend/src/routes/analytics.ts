/**
 * ProteinFirst India — Analytics Routes
 */

import { Router } from 'express';
import * as analyticsController from '../controllers/analyticsController';
import { authMiddleware } from '../middlewares/auth';

const router = Router();

// All analytics routes require authentication
router.use(authMiddleware);

router.get('/weekly', analyticsController.getWeekly);
router.get('/monthly', analyticsController.getMonthly);
router.get('/streak', analyticsController.getStreak);
router.get('/report', analyticsController.getReport);
router.get('/ai-insight', analyticsController.getAIInsight);

export default router;
