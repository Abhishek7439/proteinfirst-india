/**
 * ProteinFirst India — XP & Leveling Service
 * Gamification system with XP rewards and level progression
 */

import { db } from '../config/db';
import { logger } from '../utils/logger';

const XP_REWARDS = {
  MEAL_LOGGED: 10,
  GOAL_ACHIEVED: 50,
  STREAK_DAY: 25,
  FIRST_LOG: 100,
  SHARE_CARD: 30,
  PHOTO_DETECT: 20,
} as const;

const LEVELS = [
  { level: 1, name: 'Rookie', xpRequired: 0 },
  { level: 2, name: 'Aware', xpRequired: 200 },
  { level: 3, name: 'Consistent', xpRequired: 600 },
  { level: 4, name: 'Protein Warrior', xpRequired: 1400 },
  { level: 5, name: 'Elite', xpRequired: 3000 },
  { level: 6, name: 'Legendary', xpRequired: 6000 },
] as const;

type XPAction = keyof typeof XP_REWARDS;

export async function awardXP(userId: string, action: XPAction) {
  const xpGain = XP_REWARDS[action];
  const user = await db.user.update({
    where: { id: userId },
    data: { xp: { increment: xpGain } },
    select: { xp: true, level: true, levelName: true },
  });

  // Check for level up
  const newLevel = LEVELS.slice().reverse().find((l) => user.xp >= l.xpRequired);
  if (newLevel && newLevel.level > user.level) {
    await db.user.update({
      where: { id: userId },
      data: { level: newLevel.level, levelName: newLevel.name },
    });
    logger.info(`🎮 Level up! ${userId} → Level ${newLevel.level} (${newLevel.name})`);
    return { xp: user.xp, level: newLevel.level, levelName: newLevel.name, leveledUp: true, xpGain };
  }

  return { xp: user.xp, level: user.level, levelName: user.levelName, leveledUp: false, xpGain };
}

export function getUserLevel(xp: number) {
  const current = LEVELS.slice().reverse().find((l) => xp >= l.xpRequired) || LEVELS[0];
  const nextIdx = LEVELS.findIndex((l) => l.level === current.level) + 1;
  const next = nextIdx < LEVELS.length ? LEVELS[nextIdx] : null;
  const progressToNext = next
    ? ((xp - current.xpRequired) / (next.xpRequired - current.xpRequired)) * 100
    : 100;
  return { ...current, xp, nextLevel: next, progressToNext: Math.round(progressToNext) };
}

export { XP_REWARDS, LEVELS };
export type { XPAction };
