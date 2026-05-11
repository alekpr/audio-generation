import React from 'react';

interface TranscriptResultProps {
  transcript: string;
  onEdit: (value: string) => void;
  onUseInStudio: () => void;
  estimatedDuration?: number;
  wordCount?: number;
  disabled?: boolean;
}

export const TranscriptResult: React.FC<TranscriptResultProps> = ({
  transcript,
  onEdit,
  onUseInStudio,
  estimatedDuration,
  wordCount,
  disabled = false,
}) => {
  return (
    <div className="w-full">
      <div className="flex items-center justify-between mb-2">
        <label htmlFor="transcript-result" className="block text-sm font-medium text-gray-700">
          Generated Transcript
        </label>
        {estimatedDuration && wordCount && (
          <div className="flex items-center gap-3 text-xs text-gray-600">
            <span>📊 {wordCount} words</span>
            <span>⏱️ ~{estimatedDuration}s</span>
          </div>
        )}
      </div>
      
      <p className="text-xs text-gray-500 mb-2">
        Edit if needed, then use in Audio Studio
      </p>
      
      <textarea
        id="transcript-result"
        value={transcript}
        onChange={(e) => onEdit(e.target.value)}
        disabled={disabled}
        rows={10}
        className="w-full px-4 py-3 border border-green-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 disabled:bg-gray-100 disabled:cursor-not-allowed resize-none bg-green-50"
        maxLength={5000}
      />
      
      <div className="mt-4 flex gap-3">
        <button
          onClick={onUseInStudio}
          disabled={disabled || !transcript.trim()}
          className={`
            flex-1 px-6 py-4 rounded-lg font-semibold text-white text-lg
            transition-all duration-200 transform
            ${
              disabled || !transcript.trim()
                ? 'bg-gray-400 cursor-not-allowed'
                : 'bg-green-600 hover:bg-green-700 active:scale-95 shadow-lg hover:shadow-xl'
            }
          `}
        >
          ✨ Use in Audio Studio
        </button>
      </div>
    </div>
  );
};
