import { Request, Response } from 'express';
import { UserModel } from '../models/User.js';
import { UserAnalysisModel } from '../models/UserAnalysis.js';
import { analyzeUserProfile } from '../services/geminiService.js';
import type { UpdateProfileRequest, AnalyzeProfileRequest } from '@clueless-closet/shared';

export const profileController = {
  async getProfile(req: Request, res: Response) {
    try {
      const userId = req.userId!;

      const user = await UserModel.findById(userId);
      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }

      const analysis = await UserAnalysisModel.findByUserId(userId);

      res.json({
        user: {
          id: user.id,
          username: user.username,
          email: user.email,
          photo: user.photo_url,
          preferences: user.preferences,
        },
        analysis: analysis ? {
          bodyType: analysis.body_type,
          colorSeason: analysis.color_season,
          essence: analysis.essence,
          styleRoots: analysis.style_roots,
          notes: analysis.notes,
          stylingTips: analysis.styling_tips,
          celebrityMatch: analysis.celebrity_match,
        } : null,
      });
    } catch (error: any) {
      console.error('Get profile error:', error);
      res.status(500).json({ error: 'Failed to get profile' });
    }
  },

  async updateProfile(req: Request<{}, {}, UpdateProfileRequest>, res: Response) {
    try {
      const userId = req.userId!;
      const updates: any = {};

      if (req.body.photo !== undefined) {
        updates.photo_url = req.body.photo;
      }
      if (req.body.preferences !== undefined) {
        updates.preferences = req.body.preferences;
      }

      const user = await UserModel.updateProfile(userId, updates);

      res.json({
        user: {
          id: user.id,
          username: user.username,
          email: user.email,
          photo: user.photo_url,
          preferences: user.preferences,
        },
      });
    } catch (error: any) {
      console.error('Update profile error:', error);
      res.status(500).json({ error: 'Failed to update profile' });
    }
  },

  async analyzeProfile(req: Request<{}, {}, AnalyzeProfileRequest>, res: Response) {
    try {
      const userId = req.userId!;
      const { photo, preferences } = req.body;

      if (!photo) {
        return res.status(400).json({ error: 'Photo is required for analysis' });
      }

      // For Phase 2, we'll run this synchronously
      // In Phase 4, this will be converted to a background job
      const analysis = await analyzeUserProfile(photo, preferences || '');

      // Save analysis to database
      await UserAnalysisModel.create(userId, analysis);

      res.json({
        analysis: {
          bodyType: analysis.bodyType,
          colorSeason: analysis.colorSeason,
          essence: analysis.essence,
          styleRoots: analysis.styleRoots,
          notes: analysis.notes,
          stylingTips: analysis.stylingTips,
          celebrityMatch: analysis.celebrityMatch,
        },
      });
    } catch (error: any) {
      console.error('Analyze profile error:', error);
      res.status(500).json({ error: 'Failed to analyze profile' });
    }
  },
};
