import React from 'react';
import { TTS_MODEL_OPTIONS, type TTSModelOption } from '../../constants/models';

interface ModelSelectorProps {
  selectedModel: string;
  onChange: (model: string) => void;
  disabled?: boolean;
}

export const ModelSelector: React.FC<ModelSelectorProps> = ({
  selectedModel,
  onChange,
  disabled = false,
}) => {
  const currentOption = TTS_MODEL_OPTIONS.find(opt => opt.value === selectedModel);

  return (
    <div className="w-full">
      <label htmlFor="model-select" className="block text-sm font-medium text-gray-700 mb-2">
        TTS Model
      </label>
      <p className="text-xs text-gray-500 mb-3">
        Choose the AI model for text-to-speech generation
      </p>
      
      <div className="flex flex-col sm:flex-row gap-2 items-start sm:items-center">
        <select
          id="model-select"
          value={selectedModel}
          onChange={(e) => onChange(e.target.value)}
          disabled={disabled}
          className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100 disabled:cursor-not-allowed text-sm md:text-base"
        >
          {TTS_MODEL_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label} — {option.description}
            </option>
          ))}
        </select>
        
        {currentOption && (
          <div className="hidden lg:block text-xs text-gray-500 whitespace-nowrap">
            {currentOption.description}
          </div>
        )}
      </div>
    </div>
  );
};
