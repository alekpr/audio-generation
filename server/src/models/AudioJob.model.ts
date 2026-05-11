import mongoose, { Schema, Document } from 'mongoose';

export interface IAudioJob extends Document {
  jobName: string;
  
  // Input
  originalIntent?: string;
  inputLanguage?: string;
  transcript: string;
  taggedTranscript: string;
  targetLanguage: string;
  
  // Emotion & Style
  emotion?: string;
  style?: string;
  tagsUsed: string[];
  
  // Voice config
  speakerMode: 'single' | 'multi';
  voiceConfig: Record<string, unknown>;
  
  // Generation
  model: string;
  audioUrl: string;
  audioFilePath: string;
  duration: number;
  fileSizeBytes?: number;
  outputFormat: 'wav' | 'mp3';
  
  // MP3 conversion (optional)
  mp3FilePath?: string;
  mp3FileSizeBytes?: number;
  
  // Meta
  userId?: mongoose.Types.ObjectId;
  createdAt: Date;
}

const audioJobSchema = new Schema<IAudioJob>({
  jobName: { type: String, default: '' },
  
  originalIntent: { type: String },
  inputLanguage: { type: String },
  transcript: { type: String, required: true },
  taggedTranscript: { type: String, required: true },
  targetLanguage: { type: String, default: 'en' },
  
  emotion: { type: String },
  style: { type: String },
  tagsUsed: [{ type: String }],
  
  speakerMode: { type: String, enum: ['single', 'multi'], default: 'single' },
  voiceConfig: { type: Schema.Types.Mixed, required: true },
  
  model: { type: String, default: 'gemini-2.5-flash-preview-tts' },
  audioUrl: { type: String, required: true },
  audioFilePath: { type: String, required: true },
  duration: { type: Number, required: true },
  fileSizeBytes: { type: Number },
  outputFormat: { type: String, enum: ['wav', 'mp3'], default: 'wav' },
  
  mp3FilePath: { type: String },
  mp3FileSizeBytes: { type: Number },
  
  userId: { type: Schema.Types.ObjectId, ref: 'User' },
  createdAt: { type: Date, default: Date.now },
});

// Indexes
audioJobSchema.index({ createdAt: -1 });
audioJobSchema.index({ userId: 1, createdAt: -1 });
audioJobSchema.index({ targetLanguage: 1 });

export const AudioJobModel = mongoose.model<IAudioJob>('AudioJob', audioJobSchema);
