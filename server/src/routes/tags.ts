import { Router, Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { validate } from '../middleware/validate.middleware.js';
import { generateAudioTags } from '../services/claude.service.js';

const router = Router();

// Validation schema for audio tags request
const generateAudioTagsSchema = z.object({
  transcript: z.string().min(1, 'Transcript is required').max(5000, 'Transcript too long (max 5000 chars)'),
  targetLanguage: z.string().optional().default('en'),
  emotion: z.string().optional(),
  style: z.string().optional(),
});

/**
 * POST /api/generate-tags
 * Generate audio control tags for transcript using Claude
 */
router.post(
  '/',
  validate(generateAudioTagsSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const result = await generateAudioTags(req.body);
      
      res.json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }
);

export default router;
