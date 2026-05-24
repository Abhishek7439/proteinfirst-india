import { useMemo } from 'react';

export interface WeeklyData {
  day: string;
  protein: number;
  goal: number;
}

export interface Achievement {
  id: string;
  emoji: string;
  name: string;
  description: string;
  unlocked: boolean;
  unlockedAt?: string;
}

// ── Mock weekly data ────────────────────────────────────────────────────
const MOCK_WEEKLY: WeeklyData[] = [
  { day: 'Mon', protein: 95, goal: 120 },
  { day: 'Tue', protein: 110, goal: 120 },
  { day: 'Wed', protein: 128, goal: 120 },
  { day: 'Thu', protein: 85, goal: 120 },
  { day: 'Fri', protein: 134, goal: 120 },
  { day: 'Sat', protein: 105, goal: 120 },
  { day: 'Sun', protein: 74.9, goal: 120 },
];

const MOCK_MONTHLY: WeeklyData[] = [
  { day: 'W1', protein: 98, goal: 120 },
  { day: 'W2', protein: 112, goal: 120 },
  { day: 'W3', protein: 105, goal: 120 },
  { day: 'W4', protein: 118, goal: 120 },
];

const MOCK_ACHIEVEMENTS: Achievement[] = [
  { id: 'a01', emoji: '🔥', name: 'First Log', description: 'Log your first meal', unlocked: true, unlockedAt: '2025-01-15' },
  { id: 'a02', emoji: '🎯', name: 'Goal Crusher', description: 'Hit your protein goal', unlocked: true, unlockedAt: '2025-01-16' },
  { id: 'a03', emoji: '⚡', name: '3-Day Streak', description: 'Log meals 3 days in a row', unlocked: true, unlockedAt: '2025-01-18' },
  { id: 'a04', emoji: '🏆', name: '7-Day Streak', description: 'Log meals 7 days in a row', unlocked: true, unlockedAt: '2025-01-22' },
  { id: 'a05', emoji: '💎', name: '30-Day Streak', description: 'Log meals 30 days in a row', unlocked: false },
  { id: 'a06', emoji: '🥇', name: 'Protein Pro', description: 'Hit goal 10 times', unlocked: true, unlockedAt: '2025-02-01' },
  { id: 'a07', emoji: '🌱', name: 'Veggie Power', description: 'Log 5 veg protein sources', unlocked: true, unlockedAt: '2025-01-20' },
  { id: 'a08', emoji: '📊', name: 'Data Nerd', description: 'Check analytics 10 times', unlocked: false },
  { id: 'a09', emoji: '🇮🇳', name: 'Desi Diet', description: 'Log 10 Indian foods', unlocked: true, unlockedAt: '2025-02-05' },
  { id: 'a10', emoji: '💪', name: 'Century Club', description: 'Log 100g+ protein in one day', unlocked: true, unlockedAt: '2025-01-17' },
  { id: 'a11', emoji: '🌅', name: 'Early Bird', description: 'Log breakfast before 8 AM', unlocked: false },
  { id: 'a12', emoji: '👑', name: 'Consistency King', description: 'Hit goal 5 days straight', unlocked: false },
];

export function useAnalytics() {
  const streak = 12;
  const bestStreak = 18;
  const totalDaysLogged = 87;
  const avgDailyProtein = 108.5;
  const goalHitRate = 68;

  const weeklyData = useMemo(() => MOCK_WEEKLY, []);
  const monthlyData = useMemo(() => MOCK_MONTHLY, []);
  const achievements = useMemo(() => MOCK_ACHIEVEMENTS, []);

  const unlockedCount = achievements.filter((a) => a.unlocked).length;

  return {
    streak,
    bestStreak,
    totalDaysLogged,
    avgDailyProtein,
    goalHitRate,
    weeklyData,
    monthlyData,
    achievements,
    unlockedCount,
    totalAchievements: achievements.length,
  };
}
