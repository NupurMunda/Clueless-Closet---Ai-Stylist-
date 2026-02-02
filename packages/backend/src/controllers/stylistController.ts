import { Request, Response } from 'express';
import { WardrobeItemModel } from '../models/WardrobeItem.js';
import { UserAnalysisModel } from '../models/UserAnalysis.js';
import { OutfitModel } from '../models/Outfit.js';
import { generateOutfitSuggestions } from '../services/geminiService.js';
import type { GenerateOutfitsRequest } from '@clueless-closet/shared';

export const stylistController = {
  async generateOutfits(req: Request<{}, {}, GenerateOutfitsRequest>, res: Response) {
    try {
      const userId = req.userId!;
      const { occasion } = req.body;

      if (!occasion) {
        return res.status(400).json({ error: 'Occasion is required' });
      }

      // Get user's wardrobe
      const wardrobeRecords = await WardrobeItemModel.findByUserId(userId);
      const wardrobe = wardrobeRecords.map(WardrobeItemModel.toClothingItem);

      if (wardrobe.length === 0) {
        return res.status(400).json({ error: 'Add wardrobe items first' });
      }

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

      // Generate outfit suggestions
      const suggestions = await generateOutfitSuggestions(wardrobe, userAnalysis, occasion);

      // Save suggestions to database
      const savedOutfits = await Promise.all(
        suggestions.map(suggestion =>
          OutfitModel.create(
            userId,
            suggestion.lookName,
            suggestion.selectedItemIds,
            suggestion.reasoning,
            occasion
          )
        )
      );

      res.json({
        suggestions,
        savedOutfitIds: savedOutfits.map(o => o.id),
      });
    } catch (error: any) {
      console.error('Generate outfits error:', error);
      res.status(500).json({ error: 'Failed to generate outfits' });
    }
  },

  async getOutfits(req: Request, res: Response) {
    try {
      const userId = req.userId!;
      const outfits = await OutfitModel.findByUserId(userId);

      res.json({
        outfits: outfits.map(OutfitModel.toOutfitSuggestion),
      });
    } catch (error: any) {
      console.error('Get outfits error:', error);
      res.status(500).json({ error: 'Failed to get outfits' });
    }
  },
};
