import React from 'react';

interface TextInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
}

export const TextInput: React.FC<TextInputProps> = ({
  value,
  onChange,
  placeholder = 'Enter text to convert to speech...',
  disabled = false,
}) => {
  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    onChange(e.target.value);
  };

  return (
    <div className="w-full">
      <label htmlFor="tts-text" className="block text-sm font-medium text-gray-700 mb-2">
        Text to Speech
      </label>
      <textarea
        id="tts-text"
        value={value}
        onChange={handleChange}
        disabled={disabled}
        placeholder={placeholder}
        rows={8}
        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100 disabled:cursor-not-allowed resize-none"
        maxLength={5000}
      />
      <div className="mt-1 text-sm text-gray-500 text-right">
        {value.length} / 5000 characters
      </div>
    </div>
  );
};
