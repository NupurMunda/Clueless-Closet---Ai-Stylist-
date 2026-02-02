import pool from '../config/database.js';
import type { JobStatus } from '@clueless-closet/shared';

export interface JobRecord {
  id: string;
  user_id: string;
  type: 'profile_analysis' | 'try_on_generation' | 'clean_image';
  status: JobStatus;
  progress: number;
  result_data: any;
  error_message: string | null;
  reference_id: string | null;
  created_at: Date;
  updated_at: Date;
}

export const JobModel = {
  async create(
    userId: string,
    type: JobRecord['type'],
    referenceId?: string
  ): Promise<JobRecord> {
    const result = await pool.query(
      `INSERT INTO jobs (user_id, type, status, progress, reference_id)
       VALUES ($1, $2, 'pending', 0, $3)
       RETURNING *`,
      [userId, type, referenceId || null]
    );
    return result.rows[0];
  },

  async findById(id: string): Promise<JobRecord | null> {
    const result = await pool.query('SELECT * FROM jobs WHERE id = $1', [id]);
    return result.rows[0] || null;
  },

  async updateStatus(
    id: string,
    status: JobStatus,
    progress?: number,
    resultData?: any,
    errorMessage?: string
  ): Promise<JobRecord> {
    const result = await pool.query(
      `UPDATE jobs
       SET status = $1,
           progress = COALESCE($2, progress),
           result_data = COALESCE($3, result_data),
           error_message = $4,
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $5
       RETURNING *`,
      [status, progress, resultData ? JSON.stringify(resultData) : null, errorMessage || null, id]
    );
    return result.rows[0];
  },

  async findByUserId(userId: string, limit = 10): Promise<JobRecord[]> {
    const result = await pool.query(
      'SELECT * FROM jobs WHERE user_id = $1 ORDER BY created_at DESC LIMIT $2',
      [userId, limit]
    );
    return result.rows;
  },
};
