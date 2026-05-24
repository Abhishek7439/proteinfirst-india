/**
 * ProteinFirst India — Meal Routes
 */

import { Router } from 'express';
import * as mealController from '../controllers/mealController';
import { validate } from '../middlewares/validate';
import { authMiddleware } from '../middlewares/auth';

const router = Router();

// All meal routes require authentication
router.use(authMiddleware);

router.post('/', validate(mealController.logMealSchema), mealController.logMeal);
router.get('/today', mealController.getTodaySummary);
router.get('/recent', mealController.getRecentFoods);
router.get('/date/:date', mealController.getMealsByDate);
router.delete('/:id', mealController.deleteMeal);
router.post('/detect-photo', mealController.detectMealPhoto);

export default router;
