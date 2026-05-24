/**
 * ProteinFirst India — User Controller
 */

import { Response, NextFunction } from 'express';
import { z } from 'zod';
import { AuthRequest } from '../middlewares/auth';
import { db } from '../config/db';
import { calculateProteinGoal, explainProteinGoal } from '../services/goalService';
import { calculateStreak } from '../utils/streak';
import { getUserAchievements } from '../services/achievementService';

export const updateProfileSchema = z.object({
  name: z.string().min(2).max(100).optional(),
  age: z.number().int().min(10).max(120).optional(),
  weightKg: z.number().min(20).max(300).optional(),
  heightCm: z.number().min(100).max(250).optional(),
  gender: z.enum(['male', 'female', 'other']).optional(),
  activityLevel: z.enum(['sedentary', 'light', 'moderate', 'active', 'very_active']).optional(),
  dietType: z.enum(['vegetarian', 'vegan', 'non_vegetarian', 'eggetarian']).optional(),
});

export const fcmTokenSchema = z.object({
  fcmToken: z.string().min(1),
});

export const notifyPrefsSchema = z.object({
  morning: z.boolean().optional(),
  meal_reminder: z.boolean().optional(),
  achievement: z.boolean().optional(),
  weekly: z.boolean().optional(),
});

/** GET /api/v1/users/me */
export async function getMe(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const user = await db.user.findUnique({
      where: { id: req.userId },
      select: {
        id: true,
        name: true,
        email: true,
        avatarUrl: true,
        age: true,
        weightKg: true,
        heightCm: true,
        gender: true,
        activityLevel: true,
        dietType: true,
        proteinGoalG: true,
        notifyPrefs: true,
        createdAt: true,
      },
    });

    if (!user) {
      res.status(404).json({ success: false, message: 'User not found' });
      return;
    }

    const streak = await calculateStreak(req.userId!);
    const achievements = await getUserAchievements(req.userId!);

    res.json({
      success: true,
      data: {
        ...user,
        currentStreak: streak.current,
        longestStreak: streak.longest,
        achievements,
      },
    });
  } catch (error) {
    next(error);
  }
}

/** PUT /api/v1/users/me */
export async function updateMe(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const updateData: any = { ...req.body };

    // Recalculate protein goal if relevant fields changed
    const currentUser = await db.user.findUnique({ where: { id: req.userId } });
    if (!currentUser) {
      res.status(404).json({ success: false, message: 'User not found' });
      return;
    }

    const weightKg = updateData.weightKg || Number(currentUser.weightKg);
    const activityLevel = updateData.activityLevel || currentUser.activityLevel;
    const age = updateData.age || currentUser.age;
    const dietType = updateData.dietType || currentUser.dietType;

    if (weightKg && activityLevel && age && dietType) {
      updateData.proteinGoalG = calculateProteinGoal({
        weightKg,
        activityLevel,
        age,
        dietType,
      });
    }

    const user = await db.user.update({
      where: { id: req.userId },
      data: updateData,
      select: {
        id: true,
        name: true,
        email: true,
        age: true,
        weightKg: true,
        heightCm: true,
        gender: true,
        activityLevel: true,
        dietType: true,
        proteinGoalG: true,
        avatarUrl: true,
      },
    });

    // Get goal explanation
    let goalExplanation;
    if (weightKg && activityLevel && age && dietType) {
      goalExplanation = explainProteinGoal({ weightKg, activityLevel, age, dietType });
    }

    res.json({
      success: true,
      message: 'Profile updated successfully',
      data: { user, goalExplanation },
    });
  } catch (error) {
    next(error);
  }
}

/** PUT /api/v1/users/me/fcm-token */
export async function updateFcmToken(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    await db.user.update({
      where: { id: req.userId },
      data: { fcmToken: req.body.fcmToken },
    });

    res.json({ success: true, message: 'FCM token updated' });
  } catch (error) {
    next(error);
  }
}

/** PUT /api/v1/users/me/notify-prefs */
export async function updateNotifyPrefs(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const currentUser = await db.user.findUnique({
      where: { id: req.userId },
      select: { notifyPrefs: true },
    });

    const currentPrefs = (currentUser?.notifyPrefs as Record<string, boolean>) || {};
    const updatedPrefs = { ...currentPrefs, ...req.body };

    await db.user.update({
      where: { id: req.userId },
      data: { notifyPrefs: updatedPrefs },
    });

    res.json({ success: true, message: 'Notification preferences updated', data: updatedPrefs });
  } catch (error) {
    next(error);
  }
}
