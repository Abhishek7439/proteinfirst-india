/**
 * ProteinFirst India — Food Controller
 */

import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import * as foodService from '../services/foodService';

export const searchQuerySchema = z.object({
  q: z.string().optional(),
  veg: z.string().optional().transform((v) => v === 'true' ? true : v === 'false' ? false : undefined),
  vegan: z.string().optional().transform((v) => v === 'true' ? true : v === 'false' ? false : undefined),
  category: z.string().optional(),
  cuisine: z.string().optional(),
  page: z.string().optional().transform((v) => v ? parseInt(v) : 1),
  limit: z.string().optional().transform((v) => v ? Math.min(parseInt(v), 50) : 20),
});

export const customFoodSchema = z.object({
  name: z.string().min(2).max(200),
  nameHindi: z.string().max(200).optional(),
  proteinPer100g: z.number().min(0).max(100),
  calsPer100g: z.number().min(0).optional(),
  carbsPer100g: z.number().min(0).optional(),
  fatPer100g: z.number().min(0).optional(),
  category: z.string().optional(),
  isVegetarian: z.boolean().optional(),
  isVegan: z.boolean().optional(),
  barcode: z.string().optional(),
  servingSizeG: z.number().min(1).optional(),
});

/** GET /api/v1/foods */
export async function searchFoods(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const result = await foodService.searchFoods(req.query as any);
    res.json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
}

/** GET /api/v1/foods/popular */
export async function getPopularFoods(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const foods = await foodService.getPopularFoods();
    res.json({ success: true, data: foods });
  } catch (error) {
    next(error);
  }
}

/** GET /api/v1/foods/:id */
export async function getFoodById(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const food = await foodService.getFoodById(req.params.id as string);
    if (!food) {
      res.status(404).json({ success: false, message: 'Food item not found' });
      return;
    }
    res.json({ success: true, data: food });
  } catch (error) {
    next(error);
  }
}

/** GET /api/v1/foods/barcode/:code */
export async function getFoodByBarcode(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const food = await foodService.getFoodByBarcode(req.params.code as string);
    if (!food) {
      res.status(404).json({ success: false, message: 'Product not found for this barcode' });
      return;
    }
    res.json({ success: true, data: food });
  } catch (error) {
    next(error);
  }
}

/** POST /api/v1/foods/custom */
export async function createCustomFood(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const food = await foodService.createCustomFood(req.body);
    res.status(201).json({ success: true, data: food, message: 'Custom food created (pending verification)' });
  } catch (error) {
    next(error);
  }
}
