/**
 * ProteinFirst India — Achievement / Badge Service
 * Awards badges for streaks and milestones
 */

import { db } from '../config/db';
import { calculateStreak } from '../utils/streak';
import { logger } from '../utils/logger';

interface BadgeDefinition {
  type: string;
  name: string;
  description: string;
  check: (userId: string) => Promise<boolean>;
}

const BADGE_DEFINITIONS: BadgeDefinition[] = [
  {
    type: 'STREAK_7',
    name: '7-Day Warrior 🔥',
    description: 'Hit your protein goal for 7 consecutive days!',
    check: async (userId) => {
      const streak = await calculateStreak(userId);
      return streak.current >= 7 || streak.longest >= 7;
    },
  },
  {
    type: 'STREAK_14',
    name: 'Protein Fortnight 💪',
    description: 'Maintained a 14-day protein streak!',
    check: async (userId) => {
      const streak = await calculateStreak(userId);
      return streak.current >= 14 || streak.longest >= 14;
    },
  },
  {
    type: 'STREAK_30',
    name: 'Monthly Champion 🏆',
    description: '30 days of consistent protein intake!',
    check: async (userId) => {
      const streak = await calculateStreak(userId);
      return streak.current >= 30 || streak.longest >= 30;
    },
  },
  {
    type: 'GOAL_10X',
    name: 'Goal Crusher ⚡',
    description: 'Hit your daily protein goal 10 times!',
    check: async (userId) => {
      const user = await db.user.findUnique({
        where: { id: userId },
        select: { proteinGoalG: true },
      });
      if (!user?.proteinGoalG) return false;

      const goalG = Number(user.proteinGoalG);
      const threshold = goalG * 0.8;

      const result = await db.$queryRaw<[{ count: bigint }]>`
        SELECT COUNT(DISTINCT DATE(logged_at AT TIME ZONE 'Asia/Kolkata')) as count
        FROM meal_logs
        WHERE user_id = ${userId}
        GROUP BY DATE(logged_at AT TIME ZONE 'Asia/Kolkata')
        HAVING SUM(protein_g) >= ${threshold}
      `;

      return result.length >= 10;
    },
  },
  {
    type: 'PROTEIN_PRO',
    name: 'Protein Pro 🥇',
    description: 'Logged 50 or more meals!',
    check: async (userId) => {
      const count = await db.mealLog.count({ where: { userId } });
      return count >= 50;
    },
  },
  {
    type: 'WEEK_PERFECT',
    name: 'Perfect Week ✨',
    description: 'Hit 100% of your protein goal every day for a full week!',
    check: async (userId) => {
      const user = await db.user.findUnique({
        where: { id: userId },
        select: { proteinGoalG: true },
      });
      if (!user?.proteinGoalG) return false;

      const goalG = Number(user.proteinGoalG);

      // Check last 7 days
      for (let i = 1; i <= 7; i++) {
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
        });

        if (Number(result._sum.proteinG || 0) < goalG) {
          return false;
        }
      }

      return true;
    },
  },
];

/**
 * Check and award any new badges for a user
 */
export async function checkAndAwardBadges(userId: string): Promise<string[]> {
  const awarded: string[] = [];

  // Get existing badges
  const existingBadges = await db.achievement.findMany({
    where: { userId },
    select: { badgeType: true },
  });

  const existingTypes = new Set(existingBadges.map((b) => b.badgeType));

  for (const badge of BADGE_DEFINITIONS) {
    if (existingTypes.has(badge.type)) continue;

    try {
      const earned = await badge.check(userId);
      if (earned) {
        await db.achievement.create({
          data: {
            userId,
            badgeType: badge.type,
            badgeName: badge.name,
            description: badge.description,
          },
        });
        awarded.push(badge.name);
        logger.info(`🏅 Badge awarded: ${badge.name} to user ${userId}`);
      }
    } catch (error) {
      logger.error(`Badge check failed for ${badge.type}:`, error);
    }
  }

  return awarded;
}

/**
 * Get all achievements for a user
 */
export async function getUserAchievements(userId: string) {
  const earned = await db.achievement.findMany({
    where: { userId },
    orderBy: { earnedAt: 'desc' },
  });

  // Build full list with locked/unlocked status
  return BADGE_DEFINITIONS.map((badge) => {
    const achievement = earned.find((e) => e.badgeType === badge.type);
    return {
      type: badge.type,
      name: badge.name,
      description: badge.description,
      earned: !!achievement,
      earnedAt: achievement?.earnedAt || null,
    };
  });
}
