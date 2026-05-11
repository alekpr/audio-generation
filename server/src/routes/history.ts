import { Router, Request, Response } from 'express';
import { AudioJobModel } from '../models/AudioJob.model.js';
import { z } from 'zod';

const router = Router();

// GET /api/history - Get audio generation history with pagination and filters
router.get('/', async (req: Request, res: Response) => {
  try {
    // Parse query parameters
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const skip = (page - 1) * limit;

    // Build filter object
    const filter: Record<string, any> = {};

    // Filter by language
    if (req.query.targetLanguage) {
      filter.targetLanguage = req.query.targetLanguage;
    }

    // Filter by speaker mode
    if (req.query.speakerMode) {
      filter.speakerMode = req.query.speakerMode;
    }

    // Filter by date range
    if (req.query.startDate || req.query.endDate) {
      filter.createdAt = {};
      if (req.query.startDate) {
        filter.createdAt.$gte = new Date(req.query.startDate as string);
      }
      if (req.query.endDate) {
        filter.createdAt.$lte = new Date(req.query.endDate as string);
      }
    }

    // Execute query with pagination
    const [jobs, total] = await Promise.all([
      AudioJobModel.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      AudioJobModel.countDocuments(filter),
    ]);

    res.json({
      success: true,
      data: {
        jobs,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
          hasMore: skip + jobs.length < total,
        },
      },
    });
  } catch (error: any) {
    console.error('Get history error:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to get history',
    });
  }
});

// GET /api/history/:id - Get single job by ID
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const job = await AudioJobModel.findById(req.params.id).lean();

    if (!job) {
      return res.status(404).json({
        success: false,
        error: 'Job not found',
      });
    }

    res.json({
      success: true,
      data: job,
    });
  } catch (error: any) {
    console.error('Get job error:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to get job',
    });
  }
});

// DELETE /api/history/:id - Delete job and associated audio file
router.delete('/:id', async (req: Request, res: Response) => {
  try {
    const job = await AudioJobModel.findById(req.params.id);

    if (!job) {
      return res.status(404).json({
        success: false,
        error: 'Job not found',
      });
    }

    // Delete audio file if it exists
    const fs = await import('fs/promises');
    const path = await import('path');
    
    try {
      const audioPath = path.resolve(job.audioFilePath);
      await fs.unlink(audioPath);
      console.log(`🗑️ Deleted audio file: ${audioPath}`);
    } catch (fileError) {
      console.warn(`⚠️ Could not delete audio file: ${job.audioFilePath}`, fileError);
      // Continue with database deletion even if file deletion fails
    }

    // Delete job from database
    await AudioJobModel.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      message: 'Job deleted successfully',
    });
  } catch (error: any) {
    console.error('Delete job error:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to delete job',
    });
  }
});

export default router;
