/**
 * ProteinFirst India — Redis Client Configuration
 * IORedis with reconnection logic for caching and session management
 */

import Redis from 'ioredis';
import { env } from './env';
import { logger } from '../utils/logger';

let redis: Redis;

try {
  redis = new Redis(env.REDIS_URL, {
    maxRetriesPerRequest: 3,
    retryStrategy(times) {
      const delay = Math.min(times * 50, 2000);
      logger.warn(`Redis reconnecting... attempt ${times}, delay ${delay}ms`);
      return delay;
    },
    lazyConnect: true,
  });

  redis.on('connect', () => {
    logger.info('✅ Redis connected');
  });

  redis.on('error', (err) => {
    logger.error('❌ Redis error:', err.message);
  });

  redis.on('close', () => {
    logger.warn('⚠️  Redis connection closed');
  });
} catch (error) {
  logger.error('❌ Failed to create Redis client:', error);
  // Create a mock Redis for graceful degradation
  redis = new Redis({ lazyConnect: true });
}

export { redis };
export default redis;
