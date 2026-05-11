import fs from 'fs';
import path from 'path';
import { env } from '../config/env.js';

export function ensureDir(dirPath: string): void {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
}

/**
 * Safely construct paths within temp/output directories
 * Returns null if path traversal detected
 */
export function safeTempPath(projectId: string, filename: string): string | null {
  const sanitized = filename.replace(/[^a-zA-Z0-9._-]/g, '_');
  const fullPath = path.join(env.TEMP_DIR, projectId, sanitized);
  
  // Prevent path traversal
  if (!fullPath.startsWith(path.resolve(env.TEMP_DIR))) {
    return null;
  }
  
  return fullPath;
}

export function safeAudioPath(filename: string): string | null {
  const sanitized = filename.replace(/[^a-zA-Z0-9._-]/g, '_');
  const audioDir = path.resolve(env.AUDIO_OUTPUT_DIR);
  const fullPath = path.join(audioDir, sanitized);
  
  if (!fullPath.startsWith(audioDir)) {
    return null;
  }
  
  // Check if file exists
  if (!fs.existsSync(fullPath)) {
    return null;
  }
  
  return fullPath;
}

export function cleanupTempFiles(projectId: string): void {
  const projectDir = path.join(env.TEMP_DIR, projectId);
  if (fs.existsSync(projectDir)) {
    fs.rmSync(projectDir, { recursive: true, force: true });
  }
}

// Initialize directories on startup
ensureDir(env.AUDIO_OUTPUT_DIR);
ensureDir(env.TEMP_DIR);
