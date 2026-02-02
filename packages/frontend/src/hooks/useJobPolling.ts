import { useState, useEffect, useCallback } from 'react';
import { jobsApi } from '../services/apiClient';
import type { JobStatus } from '@clueless-closet/shared';

interface UseJobPollingResult {
  status: JobStatus | null;
  progress: number;
  result: any;
  error: string | null;
  isLoading: boolean;
  isCompleted: boolean;
  isFailed: boolean;
}

export const useJobPolling = (
  jobId: string | null,
  pollingInterval = 3000
): UseJobPollingResult => {
  const [status, setStatus] = useState<JobStatus | null>(null);
  const [progress, setProgress] = useState(0);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  const pollJob = useCallback(async () => {
    if (!jobId) return;

    try {
      const response = await jobsApi.getStatus(jobId);
      const job = response.data;

      setStatus(job.status);
      setProgress(job.progress || 0);

      if (job.status === 'completed') {
        setResult(job.result);
      } else if (job.status === 'failed') {
        setError(job.error || 'Job failed');
      }
    } catch (err: any) {
      console.error('Failed to poll job:', err);
      setError(err.response?.data?.error || 'Failed to check job status');
    }
  }, [jobId]);

  useEffect(() => {
    if (!jobId) {
      setStatus(null);
      setProgress(0);
      setResult(null);
      setError(null);
      return;
    }

    // Poll immediately
    pollJob();

    // Continue polling until completed or failed
    const interval = setInterval(() => {
      if (status !== 'completed' && status !== 'failed') {
        pollJob();
      }
    }, pollingInterval);

    return () => clearInterval(interval);
  }, [jobId, status, pollingInterval, pollJob]);

  return {
    status,
    progress,
    result,
    error,
    isLoading: status === 'pending' || status === 'active',
    isCompleted: status === 'completed',
    isFailed: status === 'failed',
  };
};
