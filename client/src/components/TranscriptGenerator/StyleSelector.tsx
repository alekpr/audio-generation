import React from 'react';
import { TRANSCRIPT_STYLES } from '../../constants/languages';

interface StyleSelectorProps {
  selectedStyle: string;
  onSelectStyle: (style: string) => void;
  disabled?: boolean;
}

export const StyleSelector: React.FC<StyleSelectorProps> = ({
  selectedStyle,
  onSelectStyle,
  disabled = false,
}) => {
  return (
    <div className="w-full">
      <label className="block text-sm font-medium text-gray-700 mb-2">
        Style (Optional)
      </label>
      <p className="text-xs text-gray-500 mb-3">
        Choose a tone for your transcript
      </p>
      
      <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
        {TRANSCRIPT_STYLES.map((style) => (
          <button
            key={style.value}
            onClick={() => onSelectStyle(style.value)}
            disabled={disabled}
            className={`
              px-4 py-3 rounded-lg border-2 transition-all duration-200
              font-medium text-sm
              ${
                selectedStyle === style.value
                  ? 'border-green-500 bg-green-50 text-green-700'
                  : 'border-gray-300 bg-white text-gray-700 hover:border-gray-400'
              }
              ${disabled ? 'opacity-50 cursor-not-allowed' : 'hover:shadow-md'}
            `}
          >
            {style.label}
          </button>
        ))}
      </div>
      
      {selectedStyle && (
        <button
          onClick={() => onSelectStyle('')}
          disabled={disabled}
          className="mt-2 text-sm text-gray-500 hover:text-gray-700 underline"
        >
          Clear selection
        </button>
      )}
    </div>
  );
};
