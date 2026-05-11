import { Router, Request, Response } from 'express';
import { VoiceOptionModel } from '../models/VoiceOption.model.js';
import { validate } from '../middleware/validate.middleware.js';
import { z } from 'zod';

const router = Router();

// Validation schemas
const createVoiceOptionSchema = z.object({
  presetName: z.string().min(1).max(50),
  voiceName: z.string().min(1),
  model: z.string().optional(),
  defaultEmotion: z.string().optional(),
  defaultSpeed: z.string().optional(),
  defaultAccent: z.string().optional(),
  notes: z.string().max(500).optional(),
});

const updateVoiceOptionSchema = z.object({
  presetName: z.string().min(1).max(50).optional(),
  voiceName: z.string().min(1).optional(),
  model: z.string().optional(),
  defaultEmotion: z.string().optional(),
  defaultSpeed: z.string().optional(),
  defaultAccent: z.string().optional(),
  notes: z.string().max(500).optional(),
});

// GET /api/voice-options - Get all voice presets
router.get('/', async (req: Request, res: Response) => {
  try {
    const presets = await VoiceOptionModel.find()
      .sort({ createdAt: -1 })
      .lean();

    res.json({
      success: true,
      data: presets,
    });
  } catch (error: any) {
    console.error('Get voice options error:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to get voice options',
    });
  }
});

// GET /api/voice-options/:id - Get single preset by ID
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const preset = await VoiceOptionModel.findById(req.params.id).lean();

    if (!preset) {
      return res.status(404).json({
        success: false,
        error: 'Voice preset not found',
      });
    }

    res.json({
      success: true,
      data: preset,
    });
  } catch (error: any) {
    console.error('Get voice option error:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to get voice option',
    });
  }
});

// POST /api/voice-options - Create new voice preset
router.post('/', validate(createVoiceOptionSchema), async (req: Request, res: Response) => {
  try {
    // Check if preset name already exists
    const existing = await VoiceOptionModel.findOne({
      presetName: req.body.presetName,
    });

    if (existing) {
      return res.status(409).json({
        success: false,
        error: 'A preset with this name already exists',
      });
    }

    const preset = await VoiceOptionModel.create({
      presetName: req.body.presetName,
      voiceName: req.body.voiceName,
      defaultEmotion: req.body.defaultEmotion,
      defaultSpeed: req.body.defaultSpeed,
      defaultAccent: req.body.defaultAccent,
      notes: req.body.notes,
    });

    res.status(201).json({
      success: true,
      data: preset,
    });
  } catch (error: any) {
    console.error('Create voice option error:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to create voice option',
    });
  }
});

// PUT /api/voice-options/:id - Update voice preset
router.put('/:id', validate(updateVoiceOptionSchema), async (req: Request, res: Response) => {
  try {
    // If updating preset name, check for duplicates
    if (req.body.presetName) {
      const existing = await VoiceOptionModel.findOne({
        presetName: req.body.presetName,
        _id: { $ne: req.params.id },
      });

      if (existing) {
        return res.status(409).json({
          success: false,
          error: 'A preset with this name already exists',
        });
      }
    }

    const preset = await VoiceOptionModel.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true, runValidators: true }
    );

    if (!preset) {
      return res.status(404).json({
        success: false,
        error: 'Voice preset not found',
      });
    }

    res.json({
      success: true,
      data: preset,
    });
  } catch (error: any) {
    console.error('Update voice option error:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to update voice option',
    });
  }
});

// DELETE /api/voice-options/:id - Delete voice preset
router.delete('/:id', async (req: Request, res: Response) => {
  try {
    const preset = await VoiceOptionModel.findByIdAndDelete(req.params.id);

    if (!preset) {
      return res.status(404).json({
        success: false,
        error: 'Voice preset not found',
      });
    }

    res.json({
      success: true,
      message: 'Voice preset deleted successfully',
    });
  } catch (error: any) {
    console.error('Delete voice option error:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to delete voice option',
    });
  }
});

export default router;
