import pool from '../config/database.js';
import type { OutfitSuggestion } from '@clueless-closet/shared';

export interface OutfitRecord {
  id: string;
  user_id: string;
  look_name: string;
  item_ids: string[];
  reasoning: string | null;
  occasion: string | null;
  created_at: Date;
  updated_at: Date;
}

export const OutfitModel = {
  async create(
    userId: string,
    lookName: string,
    itemIds: string[],
    reasoning?: string,
    occasion?: string
  ): Promise<OutfitRecord> {
    const result = await pool.query(
      `INSERT INTO outfits (user_id, look_name, item_ids, reasoning, occasion)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [userId, lookName, itemIds, reasoning || null, occasion || null]
    );
    return result.rows[0];
  },

  async findByUserId(userId: string): Promise<OutfitRecord[]> {
    const result = await pool.query(
      'SELECT * FROM outfits WHERE user_id = $1 ORDER BY created_at DESC',
      [userId]
    );
    return result.rows;
  },

  async delete(id: string): Promise<void> {
    await pool.query('DELETE FROM outfits WHERE id = $1', [id]);
  },

  toOutfitSuggestion(record: OutfitRecord): OutfitSuggestion {
    return {
      lookName: record.look_name,
      selectedItemIds: record.item_ids,
      reasoning: record.reasoning || '',
    };
  },
};
