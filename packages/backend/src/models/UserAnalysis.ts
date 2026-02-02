import pool from '../config/database.js';
import type { UserAnalysis as UserAnalysisType } from '@clueless-closet/shared';

export interface UserAnalysisRecord {
  id: string;
  user_id: string;
  body_type: string;
  color_season: string;
  essence: string;
  style_roots: string[];
  notes: string;
  styling_tips: string[];
  celebrity_match: string;
  created_at: Date;
  updated_at: Date;
}

export const UserAnalysisModel = {
  async create(userId: string, analysis: UserAnalysisType): Promise<UserAnalysisRecord> {
    const result = await pool.query(
      `INSERT INTO user_analyses
       (user_id, body_type, color_season, essence, style_roots, notes, styling_tips, celebrity_match)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       ON CONFLICT (user_id)
       DO UPDATE SET
         body_type = EXCLUDED.body_type,
         color_season = EXCLUDED.color_season,
         essence = EXCLUDED.essence,
         style_roots = EXCLUDED.style_roots,
         notes = EXCLUDED.notes,
         styling_tips = EXCLUDED.styling_tips,
         celebrity_match = EXCLUDED.celebrity_match,
         updated_at = CURRENT_TIMESTAMP
       RETURNING *`,
      [
        userId,
        analysis.bodyType,
        analysis.colorSeason,
        analysis.essence,
        analysis.styleRoots,
        analysis.notes,
        analysis.stylingTips,
        analysis.celebrityMatch,
      ]
    );
    return result.rows[0];
  },

  async findByUserId(userId: string): Promise<UserAnalysisRecord | null> {
    const result = await pool.query(
      'SELECT * FROM user_analyses WHERE user_id = $1',
      [userId]
    );
    return result.rows[0] || null;
  },

  async delete(userId: string): Promise<void> {
    await pool.query('DELETE FROM user_analyses WHERE user_id = $1', [userId]);
  },
};
