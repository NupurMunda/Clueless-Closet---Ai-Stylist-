import { Worker } from 'bullmq';
import redisConnection from '../../config/redis.js';
import { analyzeUserProfile } from '../../services/geminiService.js';
import { UserAnalysisModel } from '../../models/UserAnalysis.js';
import { JobModel } from '../../models/Job.js';

interface ProfileAnalysisJobData {
  jobId: string;
  userId: string;
  photo: string;
  preferences: string;
}

export const profileAnalysisWorker = new Worker(
  'profile-analysis',
  async (job) => {
    const { jobId, userId, photo, preferences } = job.data as ProfileAnalysisJobData;

    try {
      console.log(`[ProfileAnalysis] Starting job ${jobId} for user ${userId}`);

      // Update job status to active
      await JobModel.updateStatus(jobId, 'active', 10);

      // Run AI analysis
      const analysis = await analyzeUserProfile(photo, preferences);

      // Update job progress
      await JobModel.updateStatus(jobId, 'active', 70);

      // Save analysis to database
      await UserAnalysisModel.create(userId, analysis);

      // Mark job as completed
      await JobModel.updateStatus(jobId, 'completed', 100, analysis);

      console.log(`[ProfileAnalysis] Completed job ${jobId}`);

      return { success: true, analysis };
    } catch (error: any) {
      console.error(`[ProfileAnalysis] Failed job ${jobId}:`, error);
      await JobModel.updateStatus(jobId, 'failed', undefined, undefined, error.message);
      throw error;
    }
  },
  {
    connection: redisConnection,
    concurrency: 2,
  }
);

profileAnalysisWorker.on('completed', (job) => {
  console.log(`✓ Profile analysis job ${job.id} completed`);
});

profileAnalysisWorker.on('failed', (job, err) => {
  console.error(`✗ Profile analysis job ${job?.id} failed:`, err);
});

console.log('✓ Profile analysis worker started');

export default profileAnalysisWorker;
