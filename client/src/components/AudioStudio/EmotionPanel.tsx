import React from 'react';
import { EMOTION_PRESETS } from '../../constants/languages';

interface EmotionPanelProps {
  selectedEmotion?: string;
  onSelectEmotion: (emotion: string) => void;
  disabled?: boolean;
}

export const EmotionPanel: React.FC<EmotionPanelProps> = ({
  selectedEmotion,
  onSelectEmotion,
  disabled = false,
}) => {
  return (
    <div className="w-full">
      <label className="block text-sm font-medium text-gray-700 mb-2">
        Emotion (Optional)
      </label>
      <p className="text-xs text-gray-500 mb-3">
        Select an emotion to enhance TTS delivery with audio tags
      </p>
      
      <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
        {EMOTION_PRESETS.map((emotion) => (
          <button
            key={emotion.value}
            onClick={() => onSelectEmotion(emotion.value)}
            disabled={disabled}
            className={`
              px-4 py-3 rounded-lg border-2 transition-all duration-200
              font-medium text-sm
              ${
                selectedEmotion === emotion.value
                  ? 'border-blue-500 bg-blue-50 text-blue-700'
                  : 'border-gray-300 bg-white text-gray-700 hover:border-gray-400'
              }
              ${disabled ? 'opacity-50 cursor-not-allowed' : 'hover:shadow-md'}
            `}
          >
            <div className="text-2xl mb-1">{emotion.emoji}</div>
            <div>{emotion.label}</div>
          </button>
        ))}
      </div>
      
      {selectedEmotion && (
        <button
          onClick={() => onSelectEmotion('')}
          disabled={disabled}
          className="mt-2 text-sm text-gray-500 hover:text-gray-700 underline"
        >
          Clear selection
        </button>
      )}
    </div>
  );
};
