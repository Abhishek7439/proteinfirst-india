/**
 * ProteinFirst India — Food Routes
 */

import { Router } from 'express';
import * as foodController from '../controllers/foodController';
import { validate } from '../middlewares/validate';
import { authMiddleware } from '../middlewares/auth';

const router = Router();

// Public routes (no auth required for browsing food database)
router.get('/', validate(foodController.searchQuerySchema, 'query'), foodController.searchFoods);
router.get('/popular', foodController.getPopularFoods);
router.get('/barcode/:code', foodController.getFoodByBarcode);
router.get('/:id', foodController.getFoodById);

// Protected routes
router.post('/custom', authMiddleware, validate(foodController.customFoodSchema), foodController.createCustomFood);

export default router;
