import { Router, Request, Response, NextFunction } from 'express';
import { generateTTS } from '../services/tts.service.js';
import { AppError } from '../middleware/error.middleware.js';
import fs from 'fs';
import path from 'path';
import { env } from '../config/env.js';

const router = Router();

// Available Gemini voices
const AVAILABLE_VOICES = [
  'Puck',
  'Charon',
  'Kore',
  'Fenrir',
  'Aoede',
];

// Sample text for voice preview
const PREVIEW_TEXT = "Hello! This is a voice preview sample. Listen to how this voice sounds.";

/**
 * GET /api/voices/preview/:voiceName
 * Generate or return cached voice preview
 */
router.get(
  '/preview/:voiceName',
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { voiceName } = req.params;

      // Validate voice name
      if (!AVAILABLE_VOICES.includes(voiceName)) {
        throw new AppError(`Voice "${voiceName}" not found`, 404);
      }

      // Check if preview already exists
      const audioDir = path.resolve(env.AUDIO_OUTPUT_DIR);
      const previewFilename = `preview-${voiceName.toLowerCase()}.wav`;
      const previewFilePath = path.join(audioDir, previewFilename);

      if (fs.existsSync(previewFilePath)) {
        // Return existing preview
        return res.json({
          success: true,
          data: {
            audioUrl: `/api/audio/${previewFilename}`,
            voiceName,
            cached: true,
          },
        });
      }

      // Generate new preview
      const result = await generateTTS({
        text: PREVIEW_TEXT,
        voiceName,
        targetLanguage: 'en',
        jobName: `Preview-${voiceName}`,
      });

      // Rename to preview filename
      fs.renameSync(result.audioFilePath, previewFilePath);

      res.json({
        success: true,
        data: {
          audioUrl: `/api/audio/${previewFilename}`,
          voiceName,
          cached: false,
        },
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * GET /api/voices
 * Get list of available voices
 */
router.get(
  '/',
  async (req: Request, res: Response) => {
    res.json({
      success: true,
      data: {
        voices: AVAILABLE_VOICES.map(voice => ({
          name: voice,
          previewAvailable: true,
        })),
      },
    });
  }
);

export default router;
