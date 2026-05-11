import Anthropic from '@anthropic-ai/sdk';
import { env } from '../config/env.js';
import {
  buildAudioTagPrompt,
  extractTaggedTranscript,
  parseTagsUsed,
  type AudioTagRequest,
} from '../prompts/audioTagPrompt.js';
import {
  buildTranscriptPrompt,
  extractTranscript,
  estimateWordCount,
  type TranscriptRequest,
} from '../prompts/transcriptPrompt.js';

// Single shared client instance
export const anthropic = new Anthropic({
  apiKey: env.ANTHROPIC_API_KEY,
});

export interface GenerateAudioTagsRequest {
  transcript: string;
  targetLanguage?: string;
  emotion?: string;
  style?: string;
}

export interface GenerateAudioTagsResponse {
  taggedTranscript: string;
  tagsUsed: string[];
  originalTranscript: string;
}

/**
 * Generate audio tags for transcript using Claude
 */
export async function generateAudioTags(
  request: GenerateAudioTagsRequest
): Promise<GenerateAudioTagsResponse> {
  const {
    transcript,
    targetLanguage = 'en',
    emotion,
    style,
  } = request;

  // Validate transcript
  if (!transcript || transcript.trim().length === 0) {
    throw new Error('Transcript is required');
  }

  // Build prompt
  const prompt = buildAudioTagPrompt({
    transcript,
    targetLanguage,
    emotion,
    style,
  });

  // Call Claude API
  // Note: Update model name based on your API access
  // Common models: claude-3-5-sonnet-20241022, claude-3-opus-20240229, claude-3-haiku-20240307
  const response = await anthropic.messages.create({
    model: env.CLAUDE_MODEL,
    max_tokens: 4096,
    temperature: 0.7,
    messages: [
      {
        role: 'user',
        content: prompt,
      },
    ],
  });

  // Extract text response
  const textContent = response.content.find((c) => c.type === 'text');
  if (!textContent || textContent.type !== 'text') {
    throw new Error('No text response from Claude');
  }

  // Extract tagged transcript
  const taggedTranscript = extractTaggedTranscript(textContent.text);

  // Parse tags used
  const tagsUsed = parseTagsUsed(taggedTranscript);

  return {
    taggedTranscript,
    tagsUsed,
    originalTranscript: transcript,
  };
}

export interface GenerateTranscriptRequest {
  originalIntent: string;
  inputLanguage?: string;
  targetLanguage?: string;
  style?: string;
  duration?: number;
  additionalContext?: string;
}

export interface GenerateTranscriptResponse {
  transcript: string;
  originalIntent: string;
  estimatedWordCount: number;
  estimatedDuration: number;
}

/**
 * Generate transcript from user intent using Claude
 */
export async function generateTranscript(
  request: GenerateTranscriptRequest
): Promise<GenerateTranscriptResponse> {
  const {
    originalIntent,
    inputLanguage = 'en',
    targetLanguage = 'en',
    style,
    duration,
    additionalContext,
  } = request;

  // Validate intent
  if (!originalIntent || originalIntent.trim().length === 0) {
    throw new Error('Original intent is required');
  }

  // Build prompt
  const prompt = buildTranscriptPrompt({
    originalIntent,
    inputLanguage,
    targetLanguage,
    style,
    duration,
    additionalContext,
  });

  // Call Claude API
  const response = await anthropic.messages.create({
    model: env.CLAUDE_MODEL,
    max_tokens: 4096,
    temperature: 0.8, // Higher temperature for more creative transcripts
    messages: [
      {
        role: 'user',
        content: prompt,
      },
    ],
  });

  // Extract text response
  const textContent = response.content.find((c) => c.type === 'text');
  if (!textContent || textContent.type !== 'text') {
    throw new Error('No text response from Claude');
  }

  // Extract transcript
  const transcript = extractTranscript(textContent.text);

  // Estimate word count and duration
  const wordCount = transcript.split(/\s+/).length;
  const estimatedDuration = Math.ceil(wordCount / 2.2); // 2.2 words per second

  return {
    transcript,
    originalIntent,
    estimatedWordCount: wordCount,
    estimatedDuration,
  };
}
