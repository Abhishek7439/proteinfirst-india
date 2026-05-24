/**
 * ProteinFirst India — Streak Calculation Utility
 * A "success day" is when consumed protein ≥ 80% of daily goal
 */

import { db } from '../config/db';
import { Decimal } from '@prisma/client/runtime/library';

const SUCCESS_THRESHOLD = 0.8; // 80% of goal = success day

export interface StreakResult {
  current: number;
  longest: number;
  lastAchieved: string | null; // ISO date string
}

/**
 * Calculate current and longest streak for a user
 */
export async function calculateStreak(userId: string): Promise<StreakResult> {
  // Get user's protein goal
  const user = await db.user.findUnique({
    where: { id: userId },
    select: { proteinGoalG: true },
  });

  if (!user?.proteinGoalG) {
    return { current: 0, longest: 0, lastAchieved: null };
  }

  const goalG = Number(user.proteinGoalG);
  const threshold = goalG * SUCCESS_THRESHOLD;

  // Get daily protein totals for the last 365 days
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - 365);
  startDate.setHours(0, 0, 0, 0);

  const dailyTotals = await db.$queryRaw<Array<{ log_date: Date; total_protein: Decimal }>>`
    SELECT 
      DATE(logged_at AT TIME ZONE 'Asia/Kolkata') as log_date,
      SUM(protein_g) as total_protein
    FROM meal_logs 
    WHERE user_id = ${userId}
      AND logged_at >= ${startDate}
    GROUP BY DATE(logged_at AT TIME ZONE 'Asia/Kolkata')
    ORDER BY log_date DESC
  `;

  if (dailyTotals.length === 0) {
    return { current: 0, longest: 0, lastAchieved: null };
  }

  // Convert to a map of date -> total protein
  const dateMap = new Map<string, number>();
  for (const row of dailyTotals) {
    const dateStr = new Date(row.log_date).toISOString().split('T')[0];
    dateMap.set(dateStr, Number(row.total_protein));
  }

  // Calculate streaks
  let current = 0;
  let longest = 0;
  let tempStreak = 0;
  let lastAchieved: string | null = null;

  // Start from today and go backwards
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // Adjust for IST (UTC+5:30)
  const istOffset = 5.5 * 60 * 60 * 1000;
  const istNow = new Date(Date.now() + istOffset);
  const todayIST = istNow.toISOString().split('T')[0];

  let currentDate = new Date(todayIST);
  let isCurrentStreak = true;

  for (let i = 0; i < 365; i++) {
    const dateStr = currentDate.toISOString().split('T')[0];
    const dailyProtein = dateMap.get(dateStr) || 0;

    if (dailyProtein >= threshold) {
      tempStreak++;
      if (!lastAchieved) {
        lastAchieved = dateStr;
      }
    } else {
      if (isCurrentStreak) {
        // First non-success day from today determines current streak
        // But allow today to be incomplete (give grace for today)
        if (i === 0) {
          // Today hasn't ended yet — check if yesterday continues the streak
          tempStreak = 0;
          currentDate.setDate(currentDate.getDate() - 1);
          continue;
        }
        current = tempStreak;
        isCurrentStreak = false;
      }
      longest = Math.max(longest, tempStreak);
      tempStreak = 0;
    }

    currentDate.setDate(currentDate.getDate() - 1);
  }

  // Handle edge cases
  longest = Math.max(longest, tempStreak);
  if (isCurrentStreak) {
    current = tempStreak;
  }

  return { current, longest, lastAchieved };
}

export default calculateStreak;
