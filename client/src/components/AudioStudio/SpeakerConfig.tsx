import React from 'react';
import { GEMINI_VOICES } from '../../constants/voices';

export interface SpeakerConfiguration {
  speakerName: string;
  voiceName: string;
}

interface SpeakerConfigProps {
  mode: 'single' | 'multi';
  onModeChange: (mode: 'single' | 'multi') => void;
  speaker1: SpeakerConfiguration;
  speaker2: SpeakerConfiguration;
  onSpeaker1Change: (config: SpeakerConfiguration) => void;
  onSpeaker2Change: (config: SpeakerConfiguration) => void;
  disabled?: boolean;
}

export function SpeakerConfig({
  mode,
  onModeChange,
  speaker1,
  speaker2,
  onSpeaker1Change,
  onSpeaker2Change,
  disabled,
}: SpeakerConfigProps) {
  return (
    <div className="space-y-4">
      {/* Mode Toggle */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-3">
          Speaker Mode
        </label>
        <div className="flex gap-3">
          <button
            type="button"
            onClick={() => onModeChange('single')}
            disabled={disabled}
            className={`
              flex-1 px-4 py-3 rounded-lg font-medium transition-all
              ${
                mode === 'single'
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }
              disabled:opacity-50 disabled:cursor-not-allowed
            `}
          >
            👤 Single Speaker
          </button>
          <button
            type="button"
            onClick={() => onModeChange('multi')}
            disabled={disabled}
            className={`
              flex-1 px-4 py-3 rounded-lg font-medium transition-all
              ${
                mode === 'multi'
                  ? 'bg-purple-600 text-white shadow-md'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }
              disabled:opacity-50 disabled:cursor-not-allowed
            `}
          >
            👥 Multi-Speaker
          </button>
        </div>
      </div>

      {/* Multi-speaker Configuration */}
      {mode === 'multi' && (
        <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-xl p-6 space-y-6">
          <div className="text-sm text-purple-700 mb-4">
            💡 Use speaker names in your transcript like: <code className="bg-white px-2 py-1 rounded">Speaker 1: Hello! Speaker 2: Hi there!</code>
          </div>

          {/* Speaker 1 Config */}
          <div className="bg-white rounded-lg p-4 border-2 border-purple-200">
            <h3 className="font-semibold text-gray-900 mb-3 flex items-center">
              <span className="w-8 h-8 bg-purple-600 text-white rounded-full flex items-center justify-center mr-2 text-sm">
                1
              </span>
              Speaker 1
            </h3>
            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Name in transcript
                </label>
                <input
                  type="text"
                  value={speaker1.speakerName}
                  onChange={(e) =>
                    onSpeaker1Change({ ...speaker1, speakerName: e.target.value })
                  }
                  placeholder="e.g., John, Host, Narrator"
                  disabled={disabled}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 disabled:opacity-50"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Voice
                </label>
                <select
                  value={speaker1.voiceName}
                  onChange={(e) =>
                    onSpeaker1Change({ ...speaker1, voiceName: e.target.value })
                  }
                  disabled={disabled}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 disabled:opacity-50"
                >
                  {GEMINI_VOICES.map((voice) => (
                    <option key={voice.name} value={voice.name}>
                      {voice.name} — {voice.description}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Speaker 2 Config */}
          <div className="bg-white rounded-lg p-4 border-2 border-pink-200">
            <h3 className="font-semibold text-gray-900 mb-3 flex items-center">
              <span className="w-8 h-8 bg-pink-600 text-white rounded-full flex items-center justify-center mr-2 text-sm">
                2
              </span>
              Speaker 2
            </h3>
            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Name in transcript
                </label>
                <input
                  type="text"
                  value={speaker2.speakerName}
                  onChange={(e) =>
                    onSpeaker2Change({ ...speaker2, speakerName: e.target.value })
                  }
                  placeholder="e.g., Jane, Guest, Interviewer"
                  disabled={disabled}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-pink-500 disabled:opacity-50"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Voice
                </label>
                <select
                  value={speaker2.voiceName}
                  onChange={(e) =>
                    onSpeaker2Change({ ...speaker2, voiceName: e.target.value })
                  }
                  disabled={disabled}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-pink-500 disabled:opacity-50"
                >
                  {GEMINI_VOICES.map((voice) => (
                    <option key={voice.name} value={voice.name}>
                      {voice.name} — {voice.description}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
