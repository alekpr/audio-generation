import mongoose, { Schema, Document } from 'mongoose';

export interface IVoiceOption extends Document {
  presetName: string;
  voiceName: string;
  model?: string;
  defaultEmotion?: string;
  defaultSpeed?: string;
  defaultAccent?: string;
  notes?: string;
  userId?: mongoose.Types.ObjectId;
  createdAt: Date;
}

const voiceOptionSchema = new Schema<IVoiceOption>({
  presetName: { type: String, required: true },
  voiceName: { type: String, required: true },
  model: { type: String },
  defaultEmotion: { type: String },
  defaultSpeed: { type: String },
  defaultAccent: { type: String },
  notes: { type: String },
  userId: { type: Schema.Types.ObjectId, ref: 'User' },
  createdAt: { type: Date, default: Date.now },
});

voiceOptionSchema.index({ userId: 1 });
voiceOptionSchema.index({ presetName: 1 });

export const VoiceOptionModel = mongoose.model<IVoiceOption>('VoiceOption', voiceOptionSchema);
