import pool from '../config/database.js';
import type { ClothingItem } from '@clueless-closet/shared';

export interface WardrobeItemRecord {
  id: string;
  user_id: string;
  image_url: string;
  try_on_image_url: string | null;
  category: 'top' | 'bottom' | 'shoes' | 'accessory' | 'outerwear' | 'one-piece';
  sub_category: string | null;
  name: string;
  description: string | null;
  occasions: string[];
  created_at: Date;
  updated_at: Date;
}

export const WardrobeItemModel = {
  async create(
    userId: string,
    imageUrl: string,
    category: WardrobeItemRecord['category'],
    name: string,
    subCategory?: string,
    description?: string,
    occasions?: string[]
  ): Promise<WardrobeItemRecord> {
    const result = await pool.query(
      `INSERT INTO wardrobe_items
       (user_id, image_url, category, sub_category, name, description, occasions)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [userId, imageUrl, category, subCategory || null, name, description || null, occasions || []]
    );
    return result.rows[0];
  },

  async findById(id: string): Promise<WardrobeItemRecord | null> {
    const result = await pool.query('SELECT * FROM wardrobe_items WHERE id = $1', [id]);
    return result.rows[0] || null;
  },

  async findByUserId(userId: string): Promise<WardrobeItemRecord[]> {
    const result = await pool.query(
      'SELECT * FROM wardrobe_items WHERE user_id = $1 ORDER BY created_at DESC',
      [userId]
    );
    return result.rows;
  },

  async update(
    id: string,
    updates: {
      name?: string;
      description?: string;
      occasions?: string[];
      category?: WardrobeItemRecord['category'];
      sub_category?: string;
      try_on_image_url?: string;
    }
  ): Promise<WardrobeItemRecord> {
    const fields: string[] = [];
    const values: any[] = [];
    let paramCount = 1;

    if (updates.name !== undefined) {
      fields.push(`name = $${paramCount++}`);
      values.push(updates.name);
    }
    if (updates.description !== undefined) {
      fields.push(`description = $${paramCount++}`);
      values.push(updates.description);
    }
    if (updates.occasions !== undefined) {
      fields.push(`occasions = $${paramCount++}`);
      values.push(updates.occasions);
    }
    if (updates.category !== undefined) {
      fields.push(`category = $${paramCount++}`);
      values.push(updates.category);
    }
    if (updates.sub_category !== undefined) {
      fields.push(`sub_category = $${paramCount++}`);
      values.push(updates.sub_category);
    }
    if (updates.try_on_image_url !== undefined) {
      fields.push(`try_on_image_url = $${paramCount++}`);
      values.push(updates.try_on_image_url);
    }

    values.push(id);

    const result = await pool.query(
      `UPDATE wardrobe_items
       SET ${fields.join(', ')}, updated_at = CURRENT_TIMESTAMP
       WHERE id = $${paramCount}
       RETURNING *`,
      values
    );
    return result.rows[0];
  },

  async delete(id: string): Promise<void> {
    await pool.query('DELETE FROM wardrobe_items WHERE id = $1', [id]);
  },

  toClothingItem(record: WardrobeItemRecord): ClothingItem {
    return {
      id: record.id,
      image: record.image_url,
      tryOnImage: record.try_on_image_url || undefined,
      category: record.category,
      subCategory: record.sub_category || undefined,
      name: record.name,
      description: record.description || undefined,
      occasions: record.occasions,
    };
  },
};
