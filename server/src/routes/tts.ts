import { Router, Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { validate } from '../middleware/validate.middleware.js';
import { generateTTS } from '../services/tts.service.js';
import { AppError } from '../middleware/error.middleware.js';
import { AudioJobModel } from '../models/AudioJob.model.js';
import { convertWavToMp3 } from '../utils/audio.utils.js';
import fs from 'fs';
import path from 'path';

const router = Router();

// Validation schema for TTS request
const generateTTSSchema = z.object({
  text: z.string().min(1, 'Text is required').max(5000, 'Text too long (max 5000 chars)'),
  voiceName: z.string().optional().default('Puck'),
  targetLanguage: z.string().optional().default('en'),
  emotion: z.string().optional(),
  model: z.string().optional().default('gemini-2.5-flash-preview-tts'),
  jobName: z.string().optional(),
  speakerMode: z.enum(['single', 'multi']).optional().default('single'),
  speakers: z.array(z.object({
    speakerName: z.string().min(1),
    voiceName: z.string().min(1),
  })).optional(),
}).refine((data) => {
  // If multi-speaker mode, speakers array is required with at least 2 speakers
  if (data.speakerMode === 'multi') {
    return data.speakers && data.speakers.length >= 2;
  }
  return true;
}, {
  message: 'Multi-speaker mode requires at least 2 speakers',
  path: ['speakers'],
});

/**
 * POST /api/tts
 * Generate TTS audio from text
 */
router.post(
  '/',
  validate(generateTTSSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const result = await generateTTS(req.body);
      
      res.json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * POST /api/tts/convert-to-mp3/:jobId
 * Convert WAV audio to MP3 format
 */
router.post(
  '/convert-to-mp3/:jobId',
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { jobId } = req.params;

      // Find the job
      const job = await AudioJobModel.findById(jobId);
      if (!job) {
        throw new AppError('Job not found', 404);
      }

      // Check if WAV file exists
      if (!job.audioFilePath || !fs.existsSync(job.audioFilePath)) {
        throw new AppError('Audio file not found', 404);
      }

      // Check if already converted
      if (job.outputFormat === 'mp3' && job.mp3FilePath && fs.existsSync(job.mp3FilePath)) {
        // Already converted, return existing MP3
        const mp3Filename = path.basename(job.mp3FilePath);
        return res.json({
          success: true,
          data: {
            mp3Url: `/api/audio/${mp3Filename}`,
            mp3FilePath: job.mp3FilePath,
          },
        });
      }

      // Convert WAV to MP3
      const mp3FilePath = job.audioFilePath.replace(/\.wav$/i, '.mp3');
      await convertWavToMp3(job.audioFilePath, mp3FilePath);

      // Update job with MP3 info
      job.mp3FilePath = mp3FilePath;
      const mp3Stats = fs.statSync(mp3FilePath);
      job.mp3FileSizeBytes = mp3Stats.size;
      await job.save();

      const mp3Filename = path.basename(mp3FilePath);

      res.json({
        success: true,
        data: {
          mp3Url: `/api/audio/${mp3Filename}`,
          mp3FilePath: mp3FilePath,
          mp3FileSizeBytes: mp3Stats.size,
        },
      });
    } catch (error) {
      next(error);
    }
  }
);

export default router;
