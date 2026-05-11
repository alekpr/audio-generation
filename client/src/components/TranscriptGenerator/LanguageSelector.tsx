import React from 'react';
import { SUPPORTED_LANGUAGES } from '../../constants/languages';

interface LanguageSelectorProps {
  inputLanguage: string;
  targetLanguage: string;
  onInputLanguageChange: (lang: string) => void;
  onTargetLanguageChange: (lang: string) => void;
  disabled?: boolean;
}

export const LanguageSelector: React.FC<LanguageSelectorProps> = ({
  inputLanguage,
  targetLanguage,
  onInputLanguageChange,
  onTargetLanguageChange,
  disabled = false,
}) => {
  return (
    <div className="w-full grid md:grid-cols-2 gap-4">
      <div>
        <label htmlFor="input-language" className="block text-sm font-medium text-gray-700 mb-2">
          Input Language
        </label>
        <select
          id="input-language"
          value={inputLanguage}
          onChange={(e) => onInputLanguageChange(e.target.value)}
          disabled={disabled}
          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 disabled:bg-gray-100 disabled:cursor-not-allowed"
        >
          {SUPPORTED_LANGUAGES.map((lang) => (
            <option key={lang.code} value={lang.code}>
              {lang.nativeName} ({lang.label})
            </option>
          ))}
        </select>
      </div>
      
      <div>
        <label htmlFor="target-language" className="block text-sm font-medium text-gray-700 mb-2">
          Output Language
        </label>
        <select
          id="target-language"
          value={targetLanguage}
          onChange={(e) => onTargetLanguageChange(e.target.value)}
          disabled={disabled}
          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 disabled:bg-gray-100 disabled:cursor-not-allowed"
        >
          {SUPPORTED_LANGUAGES.map((lang) => (
            <option key={lang.code} value={lang.code}>
              {lang.nativeName} ({lang.label})
            </option>
          ))}
        </select>
      </div>
    </div>
  );
};
