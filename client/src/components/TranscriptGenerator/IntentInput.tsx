import React from 'react';

interface IntentInputProps {
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
}

export const IntentInput: React.FC<IntentInputProps> = ({
  value,
  onChange,
  disabled = false,
}) => {
  return (
    <div className="w-full">
      <label htmlFor="intent-input" className="block text-sm font-medium text-gray-700 mb-2">
        What do you want to say?
      </label>
      <p className="text-xs text-gray-500 mb-3">
        Describe your idea in any language. AI will generate a polished script.
      </p>
      
      <textarea
        id="intent-input"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
        placeholder="Example: I want to create a friendly greeting for my podcast intro explaining what we cover..."
        rows={6}
        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 disabled:bg-gray-100 disabled:cursor-not-allowed resize-none"
        maxLength={2000}
      />
      
      <div className="mt-1 text-sm text-gray-500 text-right">
        {value.length} / 2000 characters
      </div>
    </div>
  );
};
