export interface TTSModelOption {
  value: string;
  label: string;
  description: string;
}

export const TTS_MODEL_OPTIONS: TTSModelOption[] = [
  { 
    value: 'gemini-2.5-flash-preview-tts', 
    label: 'Flash TTS', 
    description: 'Fast generation · default' 
  },
  { 
    value: 'gemini-2.5-pro-preview-tts', 
    label: 'Pro TTS', 
    description: 'Higher fidelity · better quality' 
  },
  { 
    value: 'gemini-3.1-flash-tts-preview', 
    label: 'Flash 3.1 TTS', 
    description: 'Latest model · enhanced audio tag support' 
  },
];

export const DEFAULT_TTS_MODEL = 'gemini-2.5-flash-preview-tts';
