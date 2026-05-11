import { z } from 'zod';

const envSchema = z.object({
  PORT: z.string().default('3001'),
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  FRONTEND_URL: z.string().default('http://localhost:5173'),
  
  MONGODB_URI: z.string(),
  
  GEMINI_API_KEY: z.string(),
  ANTHROPIC_API_KEY: z.string(),
  CLAUDE_MODEL: z.string(),
  
  FFMPEG_PATH: z.string().default('/opt/homebrew/bin/ffmpeg'),
  
  AUDIO_OUTPUT_DIR: z.string().default('./audio-files'),
  TEMP_DIR: z.string().default('./temp'),
  MAX_AUDIO_FILE_SIZE_MB: z.string().default('50'),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error('❌ Environment validation failed:');
  console.error(parsed.error.flatten().fieldErrors);
  process.exit(1);
}

export const env = {
  ...parsed.data,
  PORT: parseInt(parsed.data.PORT, 10),
  MAX_AUDIO_FILE_SIZE_MB: parseInt(parsed.data.MAX_AUDIO_FILE_SIZE_MB, 10),
};

export type Env = typeof env;
