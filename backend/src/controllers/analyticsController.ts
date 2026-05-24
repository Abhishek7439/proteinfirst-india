/**
 * ProteinFirst India — Analytics Controller
 */

import { Response, NextFunction } from 'express';
import { AuthRequest } from '../middlewares/auth';
import * as analyticsService from '../services/analyticsService';
import { generateDailyInsight } from '../services/aiInsightService';
import { redis } from '../config/redis';
import { logger } from '../utils/logger';

/** GET /api/v1/analytics/weekly */
export async function getWeekly(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const data = await analyticsService.getWeeklyAnalytics(req.userId!);
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
}

/** GET /api/v1/analytics/monthly */
export async function getMonthly(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const data = await analyticsService.getMonthlyAnalytics(req.userId!);
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
}

/** GET /api/v1/analytics/streak */
export async function getStreak(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const data = await analyticsService.getStreakData(req.userId!);
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
}

/** GET /api/v1/analytics/report */
export async function getReport(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const data = await analyticsService.generateReport(req.userId!);
    res.json({
      success: true,
      message: data.url ? 'Report generated and uploaded' : 'Report generated (S3 not configured)',
      data,
    });
  } catch (error) {
    next(error);
  }
}

/** GET /api/v1/analytics/ai-insight */
export async function getAIInsight(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const cacheKey = `ai:insight:${req.userId}`;

    // Check Redis cache first
    try {
      const cached = await redis.get(cacheKey);
      if (cached) {
        const parsed = JSON.parse(cached) as { insight: string; generatedAt: string };
        res.json({ success: true, data: parsed });
        return;
      }
    } catch (cacheErr) {
      logger.warn('Redis cache read failed for AI insight:', cacheErr);
    }

    // Cache miss — generate new insight
    const insight = await generateDailyInsight(req.userId!);
    const generatedAt = new Date().toISOString();

    res.json({
      success: true,
      data: { insight, generatedAt },
    });
  } catch (error) {
    next(error);
  }
}

