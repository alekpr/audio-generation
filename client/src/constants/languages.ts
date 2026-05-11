export interface Language {
  code: string;
  label: string;
  nativeName: string;
}

export const SUPPORTED_LANGUAGES: Language[] = [
  { code: 'th', label: 'Thai', nativeName: 'ภาษาไทย' },
  { code: 'en', label: 'English', nativeName: 'English' },
  { code: 'ja', label: 'Japanese', nativeName: '日本語' },
  { code: 'zh', label: 'Chinese (Mandarin)', nativeName: '中文' },
  { code: 'ko', label: 'Korean', nativeName: '한국어' },
  { code: 'fr', label: 'French', nativeName: 'Français' },
  { code: 'de', label: 'German', nativeName: 'Deutsch' },
  { code: 'es', label: 'Spanish', nativeName: 'Español' },
  { code: 'ar', label: 'Arabic', nativeName: 'العربية' },
  { code: 'hi', label: 'Hindi', nativeName: 'हिंदी' },
  { code: 'pt', label: 'Portuguese', nativeName: 'Português' },
  { code: 'ru', label: 'Russian', nativeName: 'Русский' },
  { code: 'it', label: 'Italian', nativeName: 'Italiano' },
  { code: 'vi', label: 'Vietnamese', nativeName: 'Tiếng Việt' },
  { code: 'id', label: 'Indonesian', nativeName: 'Bahasa Indonesia' },
];

export const TRANSCRIPT_STYLES = [
  { value: 'conversational', label: 'Conversational' },
  { value: 'formal', label: 'Formal' },
  { value: 'storytelling', label: 'Storytelling' },
  { value: 'podcast', label: 'Podcast' },
  { value: 'educational', label: 'Educational' },
  { value: 'advertisement', label: 'Advertisement' },
];

export const EMOTION_PRESETS = [
  { value: 'cheerful', label: '😊 Cheerful' },
  { value: 'calm', label: '😌 Calm' },
  { value: 'serious', label: '😐 Serious' },
  { value: 'excited', label: '🤩 Excited' },
  { value: 'sad', label: '😢 Sad' },
  { value: 'dramatic', label: '🎭 Dramatic' },
  { value: 'whispery', label: '🤫 Whispery' },
];
