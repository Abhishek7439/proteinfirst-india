/**
 * ProteinFirst India — Notification Job (Cron-based)
 * Push notification schedule per Figuring Out FO501 recommendations
 */

import cron from 'node-cron';
import { db } from '../config/db';
import { redis } from '../config/redis';
import { sendFCM, initializeFirebase } from '../config/firebase';
import { logger } from '../utils/logger';

/**
 * Get today's date string in IST
 */
function today(): string {
  const now = new Date();
  const istOffset = 5.5 * 60 * 60 * 1000;
  const istDate = new Date(now.getTime() + istOffset);
  return istDate.toISOString().split('T')[0];
}

/**
 * Get users with a specific notification preference enabled
 */
async function getUsersWithNotifPref(pref: string) {
  const users = await db.user.findMany({
    where: {
      fcmToken: { not: null },
    },
    select: {
      id: true,
      name: true,
      email: true,
      fcmToken: true,
      proteinGoalG: true,
      notifyPrefs: true,
    },
  });

  return users.filter((u) => {
    const prefs = u.notifyPrefs as Record<string, boolean>;
    return prefs?.[pref] === true;
  });
}

/**
 * Get today's protein consumption for a user
 */
async function getTodayProtein(userId: string): Promise<number> {
  const dateStr = today();
  const start = new Date(`${dateStr}T00:00:00+05:30`);
  const end = new Date(start.getTime() + 24 * 60 * 60 * 1000);

  const result = await db.mealLog.aggregate({
    where: {
      userId,
      loggedAt: { gte: start, lt: end },
    },
    _sum: { proteinG: true },
  });

  return Number(result._sum.proteinG || 0);
}

// Motivational quotes from the podcast context
const MOTIVATIONAL_QUOTES = [
  "Protein is the building block of life — Prashant Desai",
  "Your muscles don't care about your excuses, they care about protein 💪",
  "Every dal, every paneer, every egg counts towards your goal!",
  "Indians are protein deficient. You don't have to be. 🇮🇳",
  "Small protein wins add up to big health gains",
  "Your future self will thank you for that extra serving of dal",
  "Consistency beats perfection. Log your meals! 📱",
];

/**
 * Initialize all notification cron jobs
 */
export function initNotificationJobs(): void {
  initializeFirebase();

  // ═══════════════════════════════════════
  // Morning Reminder — 8 AM IST daily
  // ═══════════════════════════════════════
  cron.schedule('0 8 * * *', async () => {
    logger.info('⏰ Running morning reminder job...');
    const users = await getUsersWithNotifPref('morning');

    for (const user of users) {
      try {
        const isDuplicate = await redis.get(`notify:sent:${user.id}:MORNING:${today()}`);
        if (isDuplicate || !user.fcmToken) continue;

        const quote = MOTIVATIONAL_QUOTES[Math.floor(Math.random() * MOTIVATIONAL_QUOTES.length)];

        await sendFCM(user.fcmToken, {
          title: `Today's goal: ${Number(user.proteinGoalG)}g protein 💪`,
          body: quote,
        });

        await redis.setex(`notify:sent:${user.id}:MORNING:${today()}`, 86400, '1');

        await db.notification.create({
          data: {
            userId: user.id,
            type: 'MORNING_REMINDER',
            title: `Today's goal: ${Number(user.proteinGoalG)}g protein 💪`,
            message: quote,
            status: 'sent',
            sentAt: new Date(),
          },
        });
      } catch (error) {
        logger.error(`Morning reminder failed for user ${user.id}:`, error);
      }
    }

    logger.info(`✅ Morning reminders sent to ${users.length} users`);
  }, { timezone: 'Asia/Kolkata' });

  // ═══════════════════════════════════════
  // Meal Nudge — 1 PM IST (if < 30% of goal)
  // ═══════════════════════════════════════
  cron.schedule('0 13 * * *', async () => {
    logger.info('⏰ Running meal nudge job...');
    const users = await getUsersWithNotifPref('meal_reminder');

    for (const user of users) {
      try {
        if (!user.fcmToken || !user.proteinGoalG) continue;

        const consumed = await getTodayProtein(user.id);
        const goalG = Number(user.proteinGoalG);

        if (consumed >= goalG * 0.3) continue; // Skip if already > 30%

        const isDuplicate = await redis.get(`notify:sent:${user.id}:NUDGE:${today()}`);
        if (isDuplicate) continue;

        const remaining = Math.round(goalG - consumed);

        await sendFCM(user.fcmToken, {
          title: '🍽️ Protein check-in!',
          body: `You've had ${Math.round(consumed)}g so far. ${remaining}g to go! Time for a protein-rich lunch.`,
        });

        await redis.setex(`notify:sent:${user.id}:NUDGE:${today()}`, 86400, '1');

        await db.notification.create({
          data: {
            userId: user.id,
            type: 'MEAL_NUDGE',
            title: '🍽️ Protein check-in!',
            message: `You've had ${Math.round(consumed)}g so far. ${remaining}g to go!`,
            status: 'sent',
            sentAt: new Date(),
          },
        });
      } catch (error) {
        logger.error(`Meal nudge failed for user ${user.id}:`, error);
      }
    }
  }, { timezone: 'Asia/Kolkata' });

  // ═══════════════════════════════════════
  // Low Protein Warning — 9 PM IST (if < 50% of goal)
  // ═══════════════════════════════════════
  cron.schedule('0 21 * * *', async () => {
    logger.info('⏰ Running low protein warning job...');
    const users = await getUsersWithNotifPref('meal_reminder');

    for (const user of users) {
      try {
        if (!user.fcmToken || !user.proteinGoalG) continue;

        const consumed = await getTodayProtein(user.id);
        const goalG = Number(user.proteinGoalG);

        if (consumed >= goalG * 0.5) continue; // Skip if already > 50%

        const remaining = Math.round(goalG - consumed);

        await sendFCM(user.fcmToken, {
          title: '⚠️ Low protein today!',
          body: `Only ${Math.round(consumed)}g out of ${goalG}g so far. A quick protein shake (27g) or paneer (18g/100g) can help!`,
        });

        await db.notification.create({
          data: {
            userId: user.id,
            type: 'MEAL_NUDGE',
            title: '⚠️ Low protein today!',
            message: `Only ${Math.round(consumed)}g out of ${goalG}g. ${remaining}g remaining.`,
            status: 'sent',
            sentAt: new Date(),
          },
        });
      } catch (error) {
        logger.error(`Low protein warning failed for user ${user.id}:`, error);
      }
    }
  }, { timezone: 'Asia/Kolkata' });

  // ═══════════════════════════════════════
  // Weekly Summary — Sunday 7 PM IST
  // ═══════════════════════════════════════
  cron.schedule('0 19 * * 0', async () => {
    logger.info('⏰ Running weekly summary job...');
    const users = await getUsersWithNotifPref('weekly');

    for (const user of users) {
      try {
        if (!user.fcmToken) continue;

        // Calculate last 7 days average
        let totalProtein = 0;
        let daysTracked = 0;

        for (let i = 1; i <= 7; i++) {
          const date = new Date();
          date.setDate(date.getDate() - i);
          const dateStr = date.toISOString().split('T')[0];
          const start = new Date(`${dateStr}T00:00:00+05:30`);
          const end = new Date(start.getTime() + 24 * 60 * 60 * 1000);

          const result = await db.mealLog.aggregate({
            where: {
              userId: user.id,
              loggedAt: { gte: start, lt: end },
            },
            _sum: { proteinG: true },
          });

          const dayProtein = Number(result._sum.proteinG || 0);
          if (dayProtein > 0) {
            totalProtein += dayProtein;
            daysTracked++;
          }
        }

        const avgProtein = daysTracked > 0 ? Math.round(totalProtein / daysTracked) : 0;

        await sendFCM(user.fcmToken, {
          title: '📊 Your weekly protein summary',
          body: `Avg: ${avgProtein}g/day across ${daysTracked} days. ${
            avgProtein >= Number(user.proteinGoalG) * 0.8
              ? 'Great job! 🎉'
              : 'Let\'s aim higher next week! 💪'
          }`,
        });

        await db.notification.create({
          data: {
            userId: user.id,
            type: 'WEEKLY_SUMMARY',
            title: '📊 Weekly Protein Summary',
            message: `Average: ${avgProtein}g/day over ${daysTracked} days tracked`,
            data: { avgProtein, daysTracked, totalProtein } as any,
            status: 'sent',
            sentAt: new Date(),
          },
        });
      } catch (error) {
        logger.error(`Weekly summary failed for user ${user.id}:`, error);
      }
    }
  }, { timezone: 'Asia/Kolkata' });

  logger.info('📅 Notification cron jobs initialized (IST timezone)');
}

/**
 * Real-time goal achieved notification (called from MealService)
 */
export async function checkAndSendGoalAchieved(
  userId: string,
  consumedG: number,
  goalG: number
): Promise<void> {
  if (consumedG < goalG) return;

  try {
    const alreadySent = await redis.get(`notify:sent:${userId}:GOAL:${today()}`);
    if (alreadySent) return;

    const user = await db.user.findUnique({
      where: { id: userId },
      select: { fcmToken: true, notifyPrefs: true, name: true },
    });

    if (!user?.fcmToken) return;

    const prefs = user.notifyPrefs as Record<string, boolean>;
    if (!prefs?.achievement) return;

    await sendFCM(user.fcmToken, {
      title: '🎉 Goal reached!',
      body: `${Math.round(consumedG)}g today — you're a ProteinFirst champion, ${user.name}!`,
    });

    await redis.setex(`notify:sent:${userId}:GOAL:${today()}`, 86400, '1');

    await db.notification.create({
      data: {
        userId,
        type: 'GOAL_ACHIEVED',
        title: '🎉 Goal reached!',
        message: `${Math.round(consumedG)}g protein today!`,
        status: 'sent',
        sentAt: new Date(),
      },
    });

    logger.info(`🎉 Goal achieved notification sent to ${user.name}`);
  } catch (error) {
    logger.error('Goal achieved notification failed:', error);
  }
}
