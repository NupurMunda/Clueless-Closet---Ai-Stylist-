import { Request, Response } from 'express';
import { JobModel } from '../models/Job.js';

export const jobsController = {
  async getJobStatus(req: Request, res: Response) {
    try {
      const id = req.params.id as string;
      const userId = req.userId!;

      const job = await JobModel.findById(id);

      if (!job) {
        return res.status(404).json({ error: 'Job not found' });
      }

      // Verify job belongs to user
      if (job.user_id !== userId) {
        return res.status(403).json({ error: 'Access denied' });
      }

      res.json({
        jobId: job.id,
        status: job.status,
        progress: job.progress,
        result: job.result_data,
        error: job.error_message,
        createdAt: job.created_at,
        updatedAt: job.updated_at,
      });
    } catch (error: any) {
      console.error('Get job status error:', error);
      res.status(500).json({ error: 'Failed to get job status' });
    }
  },

  async getUserJobs(req: Request, res: Response) {
    try {
      const userId = req.userId!;
      const limitParam = req.query.limit;
      const limitStr = Array.isArray(limitParam) ? limitParam[0] : limitParam;
      const limit = limitStr && typeof limitStr === 'string' ? parseInt(limitStr, 10) : 10;

      const jobs = await JobModel.findByUserId(userId, limit);

      res.json({
        jobs: jobs.map(job => ({
          jobId: job.id,
          type: job.type,
          status: job.status,
          progress: job.progress,
          createdAt: job.created_at,
          updatedAt: job.updated_at,
        })),
      });
    } catch (error: any) {
      console.error('Get user jobs error:', error);
      res.status(500).json({ error: 'Failed to get jobs' });
    }
  },
};
