/**
 * ProteinFirst India — Meal Service
 * Handles meal logging, daily aggregation, and protein tracking
 */

import { db } from '../config/db';
import { redis } from '../config/redis';
import { logger } from '../utils/logger';
import { checkAndSendGoalAchieved } from '../jobs/notificationJob';
import { Decimal } from '@prisma/client/runtime/library';

const DAILY_CACHE_PREFIX = 'daily:protein:';
const DAILY_CACHE_TTL = 24 * 60 * 60; // 24 hours

/**
 * Get today's date string in IST
 */
function todayIST(): string {
  const now = new Date();
  // IST offset: UTC+5:30
  const istOffset = 5.5 * 60 * 60 * 1000;
  const istDate = new Date(now.getTime() + istOffset);
  return istDate.toISOString().split('T')[0];
}

/**
 * Get IST date boundaries for a given date string (YYYY-MM-DD)
 */
function getISTDateBounds(dateStr: string): { start: Date; end: Date } {
  // IST is UTC+5:30, so IST midnight = UTC 18:30 previous day
  const start = new Date(`${dateStr}T00:00:00+05:30`);
  const end = new Date(start.getTime() + 24 * 60 * 60 * 1000);
  return { start, end };
}

/**
 * Log a new meal
 */
export async function logMeal(data: {
  userId: string;
  foodItemId?: string;
  customFood?: { name: string; proteinG: number };
  quantityG: number;
  mealType: string;
  notes?: string;
}): Promise<any> {
  let proteinG: number;

  if (data.foodItemId) {
    // Calculate protein from food item
    const foodItem = await db.foodItem.findUnique({
      where: { id: data.foodItemId },
    });

    if (!foodItem) {
      throw new Error('Food item not found');
    }

    // protein = (proteinPer100g / 100) * quantityG
    proteinG = (Number(foodItem.proteinPer100g) / 100) * data.quantityG;
  } else if (data.customFood) {
    proteinG = data.customFood.proteinG;
  } else {
    throw new Error('Either foodItemId or customFood must be provided');
  }

  // Round to 2 decimal places
  proteinG = Math.round(proteinG * 100) / 100;

  // Create meal log
  const mealLog = await db.mealLog.create({
    data: {
      userId: data.userId,
      foodItemId: data.foodItemId,
      customFood: data.customFood as any,
      quantityG: data.quantityG,
      proteinG,
      mealType: data.mealType,
      notes: data.notes,
    },
    include: {
      foodItem: true,
    },
  });

  // Update Redis cache for daily total
  const today = todayIST();
  const cacheKey = `${DAILY_CACHE_PREFIX}${data.userId}:${today}`;

  try {
    const cached = await redis.get(cacheKey);
    if (cached) {
      const newTotal = parseFloat(cached) + proteinG;
      await redis.setex(cacheKey, DAILY_CACHE_TTL, newTotal.toString());
    } else {
      // Calculate fresh daily total
      const dailyTotal = await getDailyProtein(data.userId, today);
      await redis.setex(cacheKey, DAILY_CACHE_TTL, dailyTotal.toString());
    }

    // Check if goal achieved and send notification
    const totalConsumed = parseFloat((await redis.get(cacheKey)) || '0');
    const user = await db.user.findUnique({
      where: { id: data.userId },
      select: { proteinGoalG: true },
    });

    if (user?.proteinGoalG) {
      await checkAndSendGoalAchieved(
        data.userId,
        totalConsumed,
        Number(user.proteinGoalG)
      );
    }
  } catch (error) {
    logger.warn('Redis cache update failed:', error);
    // Non-critical — continue without caching
  }

  logger.info(`🍽️  Meal logged: ${proteinG}g protein for user ${data.userId}`);

  return mealLog;
}

/**
 * Get daily protein total for a user on a specific date
 */
async function getDailyProtein(userId: string, dateStr: string): Promise<number> {
  const { start, end } = getISTDateBounds(dateStr);

  const result = await db.mealLog.aggregate({
    where: {
      userId,
      loggedAt: { gte: start, lt: end },
    },
    _sum: { proteinG: true },
  });

  return Number(result._sum.proteinG || 0);
}

/**
 * Get today's meal summary for a user
 */
export async function getTodaySummary(userId: string) {
  const today = todayIST();
  const { start, end } = getISTDateBounds(today);

  // Try Redis cache first
  const cacheKey = `${DAILY_CACHE_PREFIX}${userId}:${today}`;
  let totalProtein: number;

  try {
    const cached = await redis.get(cacheKey);
    if (cached) {
      totalProtein = parseFloat(cached);
    } else {
      totalProtein = await getDailyProtein(userId, today);
      await redis.setex(cacheKey, DAILY_CACHE_TTL, totalProtein.toString());
    }
  } catch {
    totalProtein = await getDailyProtein(userId, today);
  }

  // Get meal logs for today
  const meals = await db.mealLog.findMany({
    where: {
      userId,
      loggedAt: { gte: start, lt: end },
    },
    include: { foodItem: true },
    orderBy: { loggedAt: 'desc' },
  });

  // Get user's protein goal
  const user = await db.user.findUnique({
    where: { id: userId },
    select: { proteinGoalG: true, dietType: true },
  });

  const goalG = Number(user?.proteinGoalG || 60);
  const percentage = Math.min(Math.round((totalProtein / goalG) * 100), 100);

  // Meal type breakdown
  const breakdown = {
    breakfast: 0,
    lunch: 0,
    dinner: 0,
    snacks: 0,
    pre_workout: 0,
    post_workout: 0,
  };

  for (const meal of meals) {
    const type = meal.mealType as keyof typeof breakdown;
    if (type in breakdown) {
      breakdown[type] += Number(meal.proteinG);
    }
  }

  // Round all breakdowns
  for (const key of Object.keys(breakdown) as (keyof typeof breakdown)[]) {
    breakdown[key] = Math.round(breakdown[key] * 10) / 10;
  }

  // Generate suggestion
  const remaining = Math.max(0, goalG - totalProtein);
  let suggestion = '';

  if (percentage >= 100) {
    suggestion = '🎉 You\'ve hit your protein goal today! Great job!';
  } else if (percentage >= 80) {
    suggestion = `Almost there! Just ${Math.round(remaining)}g more to go. A glass of milk or some paneer will do!`;
  } else if (percentage >= 50) {
    suggestion = `${Math.round(remaining)}g remaining. Try adding chicken breast (31g/100g) or soya chunks (52g/100g dry).`;
  } else {
    suggestion = `${Math.round(remaining)}g to go. Start with a protein-rich snack like roasted chana (20g/100g) or peanuts (26g/100g).`;
  }

  return {
    date: today,
    totalProtein: Math.round(totalProtein * 10) / 10,
    goalG,
    percentage,
    remaining: Math.round(remaining * 10) / 10,
    breakdown,
    meals,
    suggestion,
  };
}

/**
 * Get meals for a specific date
 */
export async function getMealsByDate(userId: string, dateStr: string) {
  const { start, end } = getISTDateBounds(dateStr);

  const meals = await db.mealLog.findMany({
    where: {
      userId,
      loggedAt: { gte: start, lt: end },
    },
    include: { foodItem: true },
    orderBy: { loggedAt: 'asc' },
  });

  const totalProtein = meals.reduce((sum, m) => sum + Number(m.proteinG), 0);

  return {
    date: dateStr,
    totalProtein: Math.round(totalProtein * 10) / 10,
    mealCount: meals.length,
    meals,
  };
}

/**
 * Delete a meal log
 */
export async function deleteMeal(mealId: string, userId: string): Promise<boolean> {
  const meal = await db.mealLog.findFirst({
    where: { id: mealId, userId },
  });

  if (!meal) return false;

  await db.mealLog.delete({ where: { id: mealId } });

  // Invalidate daily cache
  const today = todayIST();
  const cacheKey = `${DAILY_CACHE_PREFIX}${userId}:${today}`;
  try {
    await redis.del(cacheKey);
  } catch {
    // Non-critical
  }

  return true;
}

/**
 * Get recent distinct foods for quick re-log
 */
export async function getRecentFoods(userId: string, limit: number = 10) {
  const recentLogs = await db.mealLog.findMany({
    where: {
      userId,
      foodItemId: { not: null },
    },
    select: {
      foodItemId: true,
      loggedAt: true,
      foodItem: true,
    },
    orderBy: { loggedAt: 'desc' },
    take: 50, // Fetch more to deduplicate
  });

  // Deduplicate by foodItemId
  const seen = new Set<string>();
  const uniqueFoods: any[] = [];

  for (const log of recentLogs) {
    if (log.foodItemId && !seen.has(log.foodItemId)) {
      seen.add(log.foodItemId);
      uniqueFoods.push(log.foodItem);
      if (uniqueFoods.length >= limit) break;
    }
  }

  return uniqueFoods;
}
