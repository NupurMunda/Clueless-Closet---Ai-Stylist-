import { Redis } from 'ioredis';
import { config } from './env.js';

export const redisConnection = new Redis(config.redisUrl, {
  maxRetriesPerRequest: null,
  enableReadyCheck: false,
});

redisConnection.on('connect', () => {
  console.log('✓ Redis connected');
});

redisConnection.on('error', (err) => {
  console.error('Redis error:', err);
});

export default redisConnection;
