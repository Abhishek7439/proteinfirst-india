/**
 * ProteinFirst India — AI Daily Insight Service
 * Generates personalized nutrition insights using Claude claude-sonnet-4-20250514
 */

import Anthropic from '@anthropic-ai/sdk';
import { db } from '../config/db';
import { redis } from '../config/redis';
import { logger } from '../utils/logger';

const client = new Anthropic();

const CACHE_KEY_PREFIX = 'ai:insight:';
const CACHE_TTL = 86400; // 24 hours

export async function generateDailyInsight(userId: string): Promise<string> {
  try {
    // 1. Fetch user profile
    const user = await db.user.findUnique({
      where: { id: userId },
      select: {
        name: true,
        dietType: true,
        proteinGoalG: true,
        weightKg: true,
        activityLevel: true,
      },
    });

    if (!user) {
      throw new Error('User not found');
    }

    const goalG = Number(user.proteinGoalG || 60);

    // 2. Fetch weekly stats (last 7 days meal aggregation)
    const weeklyData: Array<{ date: string; totalProtein: number; mealCount: number }> = [];

    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split('T')[0];
      const start = new Date(`${dateStr}T00:00:00+05:30`);
      const end = new Date(start.getTime() + 24 * 60 * 60 * 1000);

      const result = await db.mealLog.aggregate({
        where: {
          userId,
          loggedAt: { gte: start, lt: end },
        },
        _sum: { proteinG: true },
        _count: { id: true },
      });

      weeklyData.push({
        date: dateStr,
        totalProtein: Math.round(Number(result._sum.proteinG || 0) * 10) / 10,
        mealCount: result._count.id,
      });
    }

    // Calculate weekly averages
    const activeDays = weeklyData.filter((d) => d.mealCount > 0);
    const weeklyAvg = activeDays.length > 0
      ? Math.round((activeDays.reduce((sum, d) => sum + d.totalProtein, 0) / activeDays.length) * 10) / 10
      : 0;

    // Find weakest day (lowest protein among tracked days)
    const weakestDay = activeDays.length > 0
      ? activeDays.reduce((worst, d) => d.totalProtein < worst.totalProtein ? d : worst, activeDays[0])
      : null;

    // 3. Fetch top 5 foods by frequency
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const topFoodsRaw = await db.mealLog.findMany({
      where: {
        userId,
        loggedAt: { gte: sevenDaysAgo },
        foodItemId: { not: null },
      },
      include: {
        foodItem: { select: { name: true } },
      },
      orderBy: { loggedAt: 'desc' },
      take: 50,
    });

    const foodCounts = new Map<string, number>();
    for (const meal of topFoodsRaw) {
      const name = meal.foodItem?.name || 'Custom food';
      foodCounts.set(name, (foodCounts.get(name) || 0) + 1);
    }

    const topFoods = Array.from(foodCounts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([name]) => name);

    // 4. Get day names for weakest day
    const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const weakestDayName = weakestDay ? dayNames[new Date(weakestDay.date).getDay()] : 'N/A';

    // 5. Call Claude claude-sonnet-4-20250514
    const userMessage = `Weekly avg: ${weeklyAvg}g protein/day. Goal: ${goalG}g/day. Weakest day: ${weakestDayName} (${weakestDay?.totalProtein || 0}g). Top foods: ${topFoods.join(', ') || 'none logged yet'}. Days tracked: ${activeDays.length}/7.`;

    const response = await client.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 150,
      messages: [
        {
          role: 'user',
          content: userMessage,
        },
      ],
      system: `You are a protein nutrition coach for Indians. Be specific, warm, data-driven. Max 2 sentences. Reference actual Indian foods. User diet: ${user.dietType || 'not specified'}. Do NOT start with "I".`,
    });

    const insight = response.content[0].type === 'text'
      ? response.content[0].text
      : 'Keep tracking your protein — every meal counts! 💪';

    // 6. Cache in Redis
    const cacheKey = `${CACHE_KEY_PREFIX}${userId}`;
    try {
      await redis.set(cacheKey, JSON.stringify({
        insight,
        generatedAt: new Date().toISOString(),
      }), 'EX', CACHE_TTL);
    } catch (cacheErr) {
      logger.warn('Failed to cache AI insight:', cacheErr);
    }

    return insight;
  } catch (error) {
    logger.error('AI Insight generation failed:', error);
    throw error;
  }
}

export async function extractFoodFromTranscript(transcript: string): Promise<Array<{ name: string; quantityG: number; proteinG: number }>> {
  try {
    const response = await client.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 300,
      messages: [
        {
          role: 'user',
          content: `Extract food items, quantity in grams, and estimated protein in grams from this transcript: "${transcript}".
Return ONLY a valid JSON array of objects with keys: "name", "quantityG", "proteinG". No markdown, no explanations. Make reasonable estimates if quantity is vague (e.g., "1 katori dal" = ~150g).`,
        },
      ],
      system: `You are an Indian nutrition expert. Output strictly valid JSON arrays.`,
    });

    const text = response.content[0].type === 'text' ? response.content[0].text : '[]';
    // Clean up potential markdown blocks if Claude includes them despite instructions
    const cleanedText = text.replace(/```json/g, '').replace(/```/g, '').trim();
    
    return JSON.parse(cleanedText);
  } catch (error) {
    logger.error('Failed to extract food from transcript:', error);
    return [];
  }
}
