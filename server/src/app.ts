import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import { env } from './config/env.js';
import { errorMiddleware } from './middleware/error.middleware.js';
import { safeAudioPath } from './utils/file.utils.js';
import ttsRouter from './routes/tts.js';
import tagsRouter from './routes/tags.js';
import transcriptRouter from './routes/transcript.js';
import historyRouter from './routes/history.js';
import voiceOptionsRouter from './routes/voiceOptions.js';
import voicesRouter from './routes/voices.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const app = express();

// CORS
app.use(cors({
  origin: env.FRONTEND_URL,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

// Body parser
app.use(express.json({ limit: '30mb' }));
app.use(express.urlencoded({ extended: true, limit: '30mb' }));

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ 
    status: 'ok', 
    timestamp: new Date().toISOString(),
    environment: env.NODE_ENV,
  });
});

// Serve audio files with path traversal protection
app.get('/api/audio/:filename', (req, res) => {
  const safePath = safeAudioPath(req.params.filename);
  
  if (!safePath) {
    res.status(403).json({ error: 'Access denied' });
    return;
  }
  
  res.sendFile(safePath);
});

// API routes
app.use('/api/tts', ttsRouter);
app.use('/api/generate-tags', tagsRouter);     // Phase 3
app.use('/api/transcript', transcriptRouter);  // Phase 4
app.use('/api/history', historyRouter);        // Phase 5
app.use('/api/voice-options', voiceOptionsRouter); // Phase 5
app.use('/api/voices', voicesRouter);          // Phase 6 - Polish

// Error handling
app.use(errorMiddleware);

export default app;
