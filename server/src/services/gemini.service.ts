import { GoogleGenAI } from '@google/genai';
import { env } from '../config/env.js';

// Single shared client instance
export const geminiAi = new GoogleGenAI({ apiKey: env.GEMINI_API_KEY });

// Alternative export name matching content-creator
export const ai = geminiAi;
