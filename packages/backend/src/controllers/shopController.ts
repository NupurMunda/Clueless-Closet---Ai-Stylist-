import { Request, Response } from 'express';
import { WardrobeItemModel } from '../models/WardrobeItem.js';
import { UserAnalysisModel } from '../models/UserAnalysis.js';
import { evaluatePurchase } from '../services/geminiService.js';
import type { EvaluatePurchaseRequest } from '@clueless-closet/shared';

export const shopController = {
  async evaluate(req: Request<{}, {}, EvaluatePurchaseRequest>, res: Response) {
    try {
      const userId = req.userId!;
      const { image, itemName } = req.body;

      if (!image) {
        return res.status(400).json({ error: 'Image is required' });
      }

      // Get user's wardrobe
      const wardrobeRecords = await WardrobeItemModel.findByUserId(userId);
      const wardrobe = wardrobeRecords.map(WardrobeItemModel.toClothingItem);

      // Get user analysis
      const analysisRecord = await UserAnalysisModel.findByUserId(userId);
      const userAnalysis = analysisRecord ? {
        bodyType: analysisRecord.body_type,
        colorSeason: analysisRecord.color_season,
        essence: analysisRecord.essence,
        styleRoots: analysisRecord.style_roots,
        notes: analysisRecord.notes,
        stylingTips: analysisRecord.styling_tips,
        celebrityMatch: analysisRecord.celebrity_match,
      } : null;

      // Evaluate purchase
      const advice = await evaluatePurchase(image, userAnalysis, wardrobe);

      res.json({
        advice,
      });
    } catch (error: any) {
      console.error('Evaluate purchase error:', error);
      res.status(500).json({ error: 'Failed to evaluate purchase' });
    }
  },
};
