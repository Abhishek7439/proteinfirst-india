/**
 * ProteinFirst India — Meal Controller
 */

import { Response, NextFunction } from 'express';
import { z } from 'zod';
import { AuthRequest } from '../middlewares/auth';
import * as mealService from '../services/mealService';
import { checkAndAwardBadges } from '../services/achievementService';
import { detectMealFromPhoto } from '../services/visionService';

export const logMealSchema = z.object({
  foodItemId: z.string().uuid().optional(),
  customFood: z.object({
    name: z.string().min(1),
    proteinG: z.number().min(0),
  }).optional(),
  quantityG: z.number().min(1).max(10000),
  mealType: z.enum(['breakfast', 'lunch', 'dinner', 'snacks', 'pre_workout', 'post_workout']),
  notes: z.string().max(500).optional(),
}).refine(
  (data) => data.foodItemId || data.customFood,
  { message: 'Either foodItemId or customFood must be provided' }
);

/** POST /api/v1/meals */
export async function logMeal(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const meal = await mealService.logMeal({
      userId: req.userId!,
      ...req.body,
    });

    // Check for new achievements in the background
    checkAndAwardBadges(req.userId!).catch(() => {});

    res.status(201).json({
      success: true,
      message: `Logged ${Number(meal.proteinG)}g protein! 💪`,
      data: meal,
    });
  } catch (error) {
    next(error);
  }
}

/** GET /api/v1/meals/today */
export async function getTodaySummary(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const summary = await mealService.getTodaySummary(req.userId!);
    res.json({ success: true, data: summary });
  } catch (error) {
    next(error);
  }
}

/** GET /api/v1/meals/date/:date */
export async function getMealsByDate(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const dateStr = req.params.date as string;
    // Validate date format
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
      res.status(400).json({ success: false, message: 'Invalid date format. Use YYYY-MM-DD.' });
      return;
    }
    const data = await mealService.getMealsByDate(req.userId!, dateStr);
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
}

/** DELETE /api/v1/meals/:id */
export async function deleteMeal(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const deleted = await mealService.deleteMeal(req.params.id as string, req.userId!);
    if (!deleted) {
      res.status(404).json({ success: false, message: 'Meal log not found' });
      return;
    }
    res.json({ success: true, message: 'Meal log deleted' });
  } catch (error) {
    next(error);
  }
}

/** GET /api/v1/meals/recent */
export async function getRecentFoods(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const foods = await mealService.getRecentFoods(req.userId!);
    res.json({ success: true, data: foods });
  } catch (error) {
    next(error);
  }
}

/** POST /api/v1/meals/detect-photo */
export async function detectMealPhoto(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const { image, dietType } = req.body;

    if (!image || typeof image !== 'string') {
      res.status(400).json({ success: false, message: 'Base64 image is required' });
      return;
    }

    // Validate size before sending to service
    const sizeBytes = Buffer.from(image, 'base64').length;
    if (sizeBytes > 4_000_000) {
      res.status(400).json({
        success: false,
        message: 'Image too large. Maximum size is 4MB.',
        code: 'IMAGE_TOO_LARGE',
      });
      return;
    }

    const userDietType = dietType || req.user?.dietType || 'non_vegetarian';
    const foods = await detectMealFromPhoto(image, userDietType);

    res.json({
      success: true,
      data: { foods },
    });
  } catch (error) {
    if (error instanceof Error && error.message === 'IMAGE_TOO_LARGE') {
      res.status(400).json({
        success: false,
        message: 'Image too large. Maximum size is 4MB.',
        code: 'IMAGE_TOO_LARGE',
      });
      return;
    }
    next(error);
  }
}

