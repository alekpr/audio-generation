import mongoose, { Schema, Document } from 'mongoose';

export interface IUser extends Document {
  email: string;
  passwordHash?: string;
  preferences: {
    defaultLanguage: string;
    defaultVoice: string;
    defaultEmotion: string;
    defaultModel: string;
  };
  createdAt: Date;
}

const userSchema = new Schema<IUser>({
  email: { type: String, unique: true, sparse: true },
  passwordHash: { type: String },
  preferences: {
    defaultLanguage: { type: String, default: 'en' },
    defaultVoice: { type: String, default: 'Puck' },
    defaultEmotion: { type: String, default: 'neutral' },
    defaultModel: { type: String, default: 'gemini-2.5-flash-preview-tts' },
  },
  createdAt: { type: Date, default: Date.now },
});

export const UserModel = mongoose.model<IUser>('User', userSchema);
