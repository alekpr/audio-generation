import { Router, Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { validate } from '../middleware/validate.middleware.js';
import { generateTranscript } from '../services/claude.service.js';

const router = Router();

// Validation schema for transcript request
const generateTranscriptSchema = z.object({
  originalIntent: z.string().min(10, 'Intent must be at least 10 characters').max(2000, 'Intent too long (max 2000 chars)'),
  inputLanguage: z.string().optional().default('en'),
  targetLanguage: z.string().optional().default('en'),
  style: z.enum(['conversational', 'formal', 'storytelling', 'podcast', 'educational', 'advertisement']).optional(),
  duration: z.number().min(10).max(300).optional(), // 10 seconds to 5 minutes
  additionalContext: z.string().max(500).optional(),
});

/**
 * POST /api/transcript
 * Generate transcript from user intent using Claude
 */
router.post(
  '/',
  validate(generateTranscriptSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const result = await generateTranscript(req.body);
      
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
