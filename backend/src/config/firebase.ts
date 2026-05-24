/**
 * ProteinFirst India — Firebase Admin SDK Configuration
 * For Firebase Cloud Messaging (FCM) push notifications
 */

import admin from 'firebase-admin';
import { env } from './env';
import { logger } from '../utils/logger';

let firebaseApp: admin.app.App | null = null;

export function initializeFirebase(): admin.app.App | null {
  if (firebaseApp) return firebaseApp;

  if (!env.FIREBASE_PROJECT_ID || !env.FIREBASE_PRIVATE_KEY || !env.FIREBASE_CLIENT_EMAIL) {
    logger.warn('⚠️  Firebase credentials not configured. Push notifications disabled.');
    return null;
  }

  try {
    firebaseApp = admin.initializeApp({
      credential: admin.credential.cert({
        projectId: env.FIREBASE_PROJECT_ID,
        privateKey: env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n'),
        clientEmail: env.FIREBASE_CLIENT_EMAIL,
      }),
    });

    logger.info('✅ Firebase Admin SDK initialized');
    return firebaseApp;
  } catch (error) {
    logger.error('❌ Firebase initialization failed:', error);
    return null;
  }
}

export async function sendFCM(
  token: string,
  notification: { title: string; body: string },
  data?: Record<string, string>
): Promise<boolean> {
  if (!firebaseApp) {
    logger.warn('Firebase not initialized. Skipping FCM send.');
    return false;
  }

  try {
    await admin.messaging().send({
      token,
      notification,
      data,
      android: {
        priority: 'high',
        notification: {
          channelId: 'proteinfirst-main',
          icon: 'ic_notification',
          color: '#F97316', // Saffron orange
        },
      },
      apns: {
        payload: {
          aps: {
            alert: notification,
            badge: 1,
            sound: 'default',
          },
        },
      },
    });
    logger.info(`📱 FCM sent to user token: ${token.substring(0, 20)}...`);
    return true;
  } catch (error: any) {
    if (error.code === 'messaging/registration-token-not-registered') {
      logger.warn(`FCM token expired/invalid: ${token.substring(0, 20)}...`);
    } else {
      logger.error('FCM send error:', error);
    }
    return false;
  }
}

export default firebaseApp;
