import React, { useState, useRef } from 'react';
import toast from 'react-hot-toast';
import { GEMINI_VOICES } from '../../constants/voices';

interface VoiceSelectorProps {
  selectedVoice: string;
  onChange: (voice: string) => void;
  disabled?: boolean;
}

export const VoiceSelector: React.FC<VoiceSelectorProps> = ({
  selectedVoice,
  onChange,
  disabled = false,
}) => {
  const [loadingPreview, setLoadingPreview] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const handlePreview = async (voiceName: string) => {
    try {
      setLoadingPreview(voiceName);
      
      // Stop any currently playing audio
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
      }

      // Fetch preview
      const response = await fetch(`http://localhost:3001/api/voices/preview/${voiceName}`);
      const data = await response.json();

      if (data.success && data.data.audioUrl) {
        // Play preview
        const audio = new Audio(`http://localhost:3001${data.data.audioUrl}`);
        audioRef.current = audio;
        
        audio.addEventListener('ended', () => {
          setLoadingPreview(null);
        });
        
        await audio.play();
        toast.success(`Playing ${voiceName} preview`);
      }
    } catch (error) {
      console.error('Failed to play preview:', error);
      toast.error('Failed to play voice preview');
      setLoadingPreview(null);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    onChange(e.target.value);
  };

  return (
    <div className="w-full space-y-3">
      <label htmlFor="voice-select" className="block text-sm font-medium text-gray-700">
        Select Voice
      </label>
      
      <div className="flex flex-col sm:flex-row gap-2">
        <select
          id="voice-select"
          value={selectedVoice}
          onChange={handleChange}
          disabled={disabled}
          className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100 disabled:cursor-not-allowed text-sm md:text-base"
        >
          {GEMINI_VOICES.map((voice) => (
            <option key={voice.name} value={voice.name}>
              {voice.name} - {voice.description}
            </option>
          ))}
        </select>

        <button
          onClick={() => handlePreview(selectedVoice)}
          disabled={disabled || loadingPreview === selectedVoice}
          className="px-4 py-3 bg-gradient-to-r from-blue-500 to-purple-500 text-white rounded-lg hover:from-blue-600 hover:to-purple-600 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 text-sm md:text-base whitespace-nowrap"
          title="Preview this voice"
        >
          {loadingPreview === selectedVoice ? (
            <>
              <svg
                className="animate-spin h-5 w-5"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                />
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                />
              </svg>
            </>
          ) : (
            <>
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15.414a5 5 0 01-1.415-3.414 5 5 0 011.414-3.414m3.536 0a9 9 0 000 12.728"
                />
              </svg>
              Preview
            </>
          )}
        </button>
      </div>
    </div>
  );
};
