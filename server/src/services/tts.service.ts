import fs from 'fs';
import path from 'path';
import { geminiAi } from './gemini.service.js';
import { AudioJobModel } from '../models/AudioJob.model.js';
import { decodeTtsAudioToWavBuffer, getAudioDuration } from '../utils/audio.utils.js';
import { env } from '../config/env.js';

export interface GenerateTTSRequest {
  text: string;
  voiceName?: string;
  targetLanguage?: string;
  emotion?: string;
  model?: string;
  jobName?: string;
  speakerMode?: 'single' | 'multi';
  speakers?: Array<{
    speakerName: string;
    voiceName: string;
  }>;
}

export interface GenerateTTSResponse {
  jobId: string;
  audioUrl: string;
  audioFilePath: string;
  duration: number;
  fileSizeBytes: number;
  voiceConfig: any;
  speakerMode: 'single' | 'multi';
}

/**
 * Generate TTS audio using Gemini API
 */
export async function generateTTS(request: GenerateTTSRequest): Promise<GenerateTTSResponse> {
  const {
    text,
    voiceName = 'Puck',
    targetLanguage = 'en',
    emotion,
    model = 'gemini-2.5-flash-preview-tts',
    jobName = `TTS-${Date.now()}`,
    speakerMode = 'single',
    speakers,
  } = request;

  // Validate text
  if (!text || text.trim().length === 0) {
    throw new Error('Text is required');
  }

  // Prepare audio output directory
  const audioDir = path.resolve(env.AUDIO_OUTPUT_DIR);
  if (!fs.existsSync(audioDir)) {
    fs.mkdirSync(audioDir, { recursive: true });
  }

  // Generate filename
  const timestamp = Date.now();
  const filename = `tts-${timestamp}.wav`;
  const audioFilePath = path.join(audioDir, filename);

  try {
    // Build voice config based on speaker mode
    let voiceConfig: any;
    
    if (speakerMode === 'multi' && speakers && speakers.length >= 2) {
      // Multi-speaker configuration
      voiceConfig = {
        multiSpeakerVoiceConfig: {
          speakers: speakers.map(s => ({
            speakerName: s.speakerName,
            voiceName: s.voiceName,
          })),
        },
      };
    } else {
      // Single speaker configuration
      voiceConfig = {
        prebuiltVoiceConfig: { voiceName },
      };
    }

    // Call Gemini TTS API
    const response = await geminiAi.models.generateContent({
      model,
      contents: [{ parts: [{ text }] }],
      config: {
        responseModalities: ['AUDIO'],
        speechConfig: { voiceConfig },
      },
    });

    // Extract audio from response
    const audioPart = response.candidates?.[0]?.content?.parts?.find(
      (p: any) => p.inlineData?.mimeType?.startsWith('audio/')
    );
    const inlineData = audioPart?.inlineData;

    if (!inlineData?.data) {
      throw new Error('No audio data received from Gemini TTS API');
    }

    const audioData = inlineData.data;
    const mimeType = inlineData.mimeType || 'audio/wav';

    // Decode and convert to WAV
    const wavBuffer = decodeTtsAudioToWavBuffer(audioData, mimeType);

    // Save to file
    fs.writeFileSync(audioFilePath, wavBuffer);

    // Get audio duration
    const duration = await getAudioDuration(audioFilePath);

    // Get file size
    const stats = fs.statSync(audioFilePath);
    const fileSizeBytes = stats.size;

    // Save to database
    const voiceConfigForDb = speakerMode === 'multi' && speakers
      ? { speakers, speakerMode }
      : { voiceName, targetLanguage, emotion };

    const audioJob = await AudioJobModel.create({
      jobName,
      transcript: text,
      taggedTranscript: text, // For Phase 2, same as transcript
      targetLanguage,
      emotion,
      tagsUsed: [],
      speakerMode,
      voiceConfig: voiceConfigForDb,
      model,
      audioUrl: `/api/audio/${filename}`,
      audioFilePath,
      duration,
      fileSizeBytes,
      outputFormat: 'wav',
    });

    return {
      jobId: audioJob._id.toString(),
      audioUrl: `/api/audio/${filename}`,
      audioFilePath,
      duration,
      fileSizeBytes,
      voiceConfig: voiceConfigForDb,
      speakerMode,
    };
  } catch (error) {
    // Clean up file if it was created
    if (fs.existsSync(audioFilePath)) {
      fs.unlinkSync(audioFilePath);
    }

    if (error instanceof Error) {
      throw new Error(`TTS generation failed: ${error.message}`);
    }
    throw error;
  }
}
