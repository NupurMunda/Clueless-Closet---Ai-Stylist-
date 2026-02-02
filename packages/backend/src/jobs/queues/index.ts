import { Queue } from 'bullmq';
import redisConnection from '../../config/redis.js';

// Queue for profile analysis jobs
export const profileAnalysisQueue = new Queue('profile-analysis', {
  connection: redisConnection,
  defaultJobOptions: {
    attempts: 3,
    backoff: {
      type: 'exponential',
      delay: 2000,
    },
    removeOnComplete: {
      count: 100,
    },
    removeOnFail: {
      count: 50,
    },
  },
});

// Queue for try-on generation jobs
export const tryOnQueue = new Queue('try-on-generation', {
  connection: redisConnection,
  defaultJobOptions: {
    attempts: 3,
    backoff: {
      type: 'exponential',
      delay: 2000,
    },
    removeOnComplete: {
      count: 100,
    },
    removeOnFail: {
      count: 50,
    },
  },
});

// Queue for cleaning clothing images
export const cleanImageQueue = new Queue('clean-image', {
  connection: redisConnection,
  defaultJobOptions: {
    attempts: 2,
    backoff: {
      type: 'exponential',
      delay: 1000,
    },
    removeOnComplete: {
      count: 50,
    },
    removeOnFail: {
      count: 20,
    },
  },
});

console.log('✓ Job queues initialized');

export default {
  profileAnalysisQueue,
  tryOnQueue,
  cleanImageQueue,
};
