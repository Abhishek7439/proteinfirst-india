/**
 * ProteinFirst India — Analytics Service
 * Weekly/monthly data aggregation, streak tracking, and PDF reports
 */

import { db } from '../config/db';
import { calculateStreak } from '../utils/streak';
import { generatePDFReport } from '../utils/pdf.util';
import { uploadToS3 } from '../config/s3';
import { logger } from '../utils/logger';

/**
 * Get weekly analytics (last 7 days)
 */
export async function getWeeklyAnalytics(userId: string) {
  const days: Array<{
    date: string;
    totalProtein: number;
    goalG: number;
    percentage: number;
    mealCount: number;
  }> = [];

  const user = await db.user.findUnique({
    where: { id: userId },
    select: { proteinGoalG: true },
  });

  const goalG = Number(user?.proteinGoalG || 60);

  // Get last 7 days of data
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

    const totalProtein = Math.round(Number(result._sum.proteinG || 0) * 10) / 10;

    days.push({
      date: dateStr,
      totalProtein,
      goalG,
      percentage: Math.min(Math.round((totalProtein / goalG) * 100), 100),
      mealCount: result._count.id,
    });
  }

  // Calculate averages
  const totalDays = days.filter((d) => d.mealCount > 0).length;
  const avgProtein = totalDays > 0
    ? Math.round((days.reduce((sum, d) => sum + d.totalProtein, 0) / totalDays) * 10) / 10
    : 0;

  const bestDay = days.reduce((best, d) => d.totalProtein > best.totalProtein ? d : best, days[0]);

  // Protein source split
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

  const mealsByType = await db.mealLog.groupBy({
    by: ['mealType'],
    where: {
      userId,
      loggedAt: { gte: sevenDaysAgo },
    },
    _sum: { proteinG: true },
  });

  const sourceSplit = mealsByType.reduce((acc, m) => {
    acc[m.mealType] = Math.round(Number(m._sum.proteinG || 0) * 10) / 10;
    return acc;
  }, {} as Record<string, number>);

  return {
    period: 'weekly',
    days,
    summary: {
      avgProtein,
      bestDay: bestDay.date,
      bestDayProtein: bestDay.totalProtein,
      daysTracked: totalDays,
      goalMetDays: days.filter((d) => d.percentage >= 80).length,
    },
    sourceSplit,
  };
}

/**
 * Get monthly analytics (last 30 days)
 */
export async function getMonthlyAnalytics(userId: string) {
  const days: Array<{
    date: string;
    totalProtein: number;
    goalG: number;
    percentage: number;
  }> = [];

  const user = await db.user.findUnique({
    where: { id: userId },
    select: { proteinGoalG: true, name: true },
  });

  const goalG = Number(user?.proteinGoalG || 60);

  for (let i = 29; i >= 0; i--) {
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

    const totalProtein = Math.round(Number(result._sum.proteinG || 0) * 10) / 10;

    days.push({
      date: dateStr,
      totalProtein,
      goalG,
      percentage: Math.min(Math.round((totalProtein / goalG) * 100), 100),
    });
  }

  const streak = await calculateStreak(userId);

  const daysTracked = days.filter((d) => d.totalProtein > 0).length;
  const avgProtein = daysTracked > 0
    ? Math.round((days.reduce((sum, d) => sum + d.totalProtein, 0) / daysTracked) * 10) / 10
    : 0;

  return {
    period: 'monthly',
    days,
    summary: {
      avgProtein,
      daysTracked,
      goalMetDays: days.filter((d) => d.percentage >= 80).length,
      totalProtein: Math.round(days.reduce((sum, d) => sum + d.totalProtein, 0) * 10) / 10,
    },
    streak,
  };
}

/**
 * Get streak data
 */
export async function getStreakData(userId: string) {
  return calculateStreak(userId);
}

/**
 * Generate PDF report and upload to S3
 */
export async function generateReport(userId: string): Promise<{
  url: string | null;
  report: any;
}> {
  const user = await db.user.findUnique({
    where: { id: userId },
    select: {
      name: true,
      email: true,
      proteinGoalG: true,
      dietType: true,
      activityLevel: true,
      weightKg: true,
      age: true,
    },
  });

  if (!user) {
    throw new Error('User not found');
  }

  const weekly = await getWeeklyAnalytics(userId);
  const streak = await calculateStreak(userId);
  const achievements = await db.achievement.findMany({
    where: { userId },
    orderBy: { earnedAt: 'desc' },
  });

  const reportData = {
    user,
    weekly,
    streak,
    achievements,
    generatedAt: new Date().toISOString(),
  };

  try {
    // Generate PDF
    const pdfBuffer = await generatePDFReport(reportData);

    // Upload to S3
    const key = `reports/${userId}/${Date.now()}-weekly-report.pdf`;
    const url = await uploadToS3(key, pdfBuffer);

    return { url, report: reportData };
  } catch (error) {
    logger.error('Report generation failed:', error);
    // Return data without PDF URL
    return { url: null, report: reportData };
  }
}
