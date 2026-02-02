import { Request, Response } from 'express';
import { WardrobeItemModel } from '../models/WardrobeItem.js';
import { UserModel } from '../models/User.js';
import { JobModel } from '../models/Job.js';
import { categorizeClothingItem } from '../services/geminiService.js';
import { tryOnQueue } from '../jobs/queues/index.js';
import type { CreateWardrobeItemRequest, UpdateWardrobeItemRequest } from '@clueless-closet/shared';

export const wardrobeController = {
  async getAll(req: Request, res: Response) {
    try {
      const userId = req.userId!;
      const items = await WardrobeItemModel.findByUserId(userId);

      res.json({
        items: items.map(WardrobeItemModel.toClothingItem),
      });
    } catch (error: any) {
      console.error('Get wardrobe error:', error);
      res.status(500).json({ error: 'Failed to get wardrobe items' });
    }
  },

  async create(req: Request<{}, {}, CreateWardrobeItemRequest>, res: Response) {
    try {
      const userId = req.userId!;
      const { image, name, occasions } = req.body;

      if (!image) {
        return res.status(400).json({ error: 'Image is required' });
      }

      // Step 1: Categorize the item using AI (fast)
      const itemInfo = await categorizeClothingItem(image);

      // Step 2: Save item to database
      const item = await WardrobeItemModel.create(
        userId,
        image,
        itemInfo.category as any,
        name || itemInfo.name,
        itemInfo.subCategory,
        itemInfo.description,
        occasions || itemInfo.occasions
      );

      // Step 3: Queue try-on generation job (async)
      const user = await UserModel.findById(userId);
      if (user?.photo_url) {
        const job = await JobModel.create(userId, 'try_on_generation', item.id);

        await tryOnQueue.add('generate-tryon', {
          jobId: job.id,
          userId,
          itemId: item.id,
          userPhoto: user.photo_url,
          itemPhoto: image,
          category: item.category,
        });

        return res.status(201).json({
          item: WardrobeItemModel.toClothingItem(item),
          jobId: job.id,
        });
      }

      // No user photo available, return without try-on job
      res.status(201).json({
        item: WardrobeItemModel.toClothingItem(item),
        jobId: null,
      });
    } catch (error: any) {
      console.error('Create wardrobe item error:', error);
      res.status(500).json({ error: 'Failed to create wardrobe item' });
    }
  },

  async update(req: Request<{ id: string }, {}, UpdateWardrobeItemRequest>, res: Response) {
    try {
      const userId = req.userId!;
      const { id } = req.params;

      // Verify item belongs to user
      const existingItem = await WardrobeItemModel.findById(id);
      if (!existingItem) {
        return res.status(404).json({ error: 'Item not found' });
      }
      if (existingItem.user_id !== userId) {
        return res.status(403).json({ error: 'Access denied' });
      }

      // Update item
      const item = await WardrobeItemModel.update(id, req.body);

      res.json({
        item: WardrobeItemModel.toClothingItem(item),
      });
    } catch (error: any) {
      console.error('Update wardrobe item error:', error);
      res.status(500).json({ error: 'Failed to update wardrobe item' });
    }
  },

  async delete(req: Request<{ id: string }>, res: Response) {
    try {
      const userId = req.userId!;
      const { id } = req.params;

      // Verify item belongs to user
      const existingItem = await WardrobeItemModel.findById(id);
      if (!existingItem) {
        return res.status(404).json({ error: 'Item not found' });
      }
      if (existingItem.user_id !== userId) {
        return res.status(403).json({ error: 'Access denied' });
      }

      await WardrobeItemModel.delete(id);

      res.json({ message: 'Item deleted successfully' });
    } catch (error: any) {
      console.error('Delete wardrobe item error:', error);
      res.status(500).json({ error: 'Failed to delete wardrobe item' });
    }
  },

  async regenerateTryOn(req: Request<{ id: string }>, res: Response) {
    try {
      const userId = req.userId!;
      const { id } = req.params;

      // Verify item belongs to user
      const item = await WardrobeItemModel.findById(id);
      if (!item) {
        return res.status(404).json({ error: 'Item not found' });
      }
      if (item.user_id !== userId) {
        return res.status(403).json({ error: 'Access denied' });
      }

      // Get user photo
      const user = await UserModel.findById(userId);
      if (!user?.photo_url) {
        return res.status(400).json({ error: 'User photo required for try-on generation' });
      }

      // Create and queue job
      const job = await JobModel.create(userId, 'try_on_generation', item.id);

      await tryOnQueue.add('generate-tryon', {
        jobId: job.id,
        userId,
        itemId: item.id,
        userPhoto: user.photo_url,
        itemPhoto: item.image_url,
        category: item.category,
      });

      res.json({
        jobId: job.id,
        message: 'Try-on generation queued',
      });
    } catch (error: any) {
      console.error('Regenerate try-on error:', error);
      res.status(500).json({ error: 'Failed to queue try-on generation' });
    }
  },
};
