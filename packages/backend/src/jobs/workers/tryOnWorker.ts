import { Worker } from 'bullmq';
import redisConnection from '../../config/redis.js';
import { generateSingleItemTryOn } from '../../services/geminiService.js';
import { JobModel } from '../../models/Job.js';
import pool from '../../config/database.js';

interface TryOnJobData {
  jobId: string;
  userId: string;
  itemId: string;
  userPhoto: string;
  itemPhoto: string;
  category: string;
}

export const tryOnWorker = new Worker(
  'try-on-generation',
  async (job) => {
    const { jobId, userId, itemId, userPhoto, itemPhoto, category } = job.data as TryOnJobData;

    try {
      console.log(`[TryOn] Starting job ${jobId} for item ${itemId}`);

      // Update job status to active
      await JobModel.updateStatus(jobId, 'active', 10);

      // Generate try-on image
      const tryOnImage = await generateSingleItemTryOn(userPhoto, itemPhoto, category);

      // Update job progress
      await JobModel.updateStatus(jobId, 'active', 70);

      // Update wardrobe item with try-on image
      await pool.query(
        'UPDATE wardrobe_items SET try_on_image_url = $1 WHERE id = $2',
        [tryOnImage, itemId]
      );

      // Mark job as completed
      await JobModel.updateStatus(jobId, 'completed', 100, { tryOnImage, itemId });

      console.log(`[TryOn] Completed job ${jobId}`);

      return { success: true, tryOnImage, itemId };
    } catch (error: any) {
      console.error(`[TryOn] Failed job ${jobId}:`, error);
      await JobModel.updateStatus(jobId, 'failed', undefined, undefined, error.message);
      throw error;
    }
  },
  {
    connection: redisConnection,
    concurrency: 2,
  }
);

tryOnWorker.on('completed', (job) => {
  console.log(`✓ Try-on job ${job.id} completed`);
});

tryOnWorker.on('failed', (job, err) => {
  console.error(`✗ Try-on job ${job?.id} failed:`, err);
});

console.log('✓ Try-on worker started');

export default tryOnWorker;
