import React from 'react';

export interface VoicePreset {
  _id: string;
  presetName: string;
  voiceName: string;
  model?: string;
  defaultEmotion?: string;
  defaultSpeed?: string;
  defaultAccent?: string;
  notes?: string;
  createdAt: string;
}

interface PresetCardProps {
  preset: VoicePreset;
  onEdit: (preset: VoicePreset) => void;
  onDelete: (id: string) => void;
  onApply: (preset: VoicePreset) => void;
  deleting?: boolean;
}

export function PresetCard({ preset, onEdit, onDelete, onApply, deleting }: PresetCardProps) {
  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  return (
    <div className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow p-6 border border-gray-200">
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <h3 className="text-lg font-semibold text-gray-900 mb-1">
            {preset.presetName}
          </h3>
          <p className="text-sm text-gray-500">Created {formatDate(preset.createdAt)}</p>
        </div>
        <div className="flex gap-2 ml-4">
          <button
            onClick={() => onEdit(preset)}
            className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
            title="Edit preset"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
            </svg>
          </button>
          <button
            onClick={() => onDelete(preset._id)}
            disabled={deleting}
            className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-50"
            title="Delete preset"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>
        </div>
      </div>

      {/* Voice Info */}
      <div className="space-y-2 mb-4">
        <div className="flex items-center">
          <span className="text-sm text-gray-500 w-24">Voice:</span>
          <span className="text-sm font-medium text-gray-900">{preset.voiceName}</span>
        </div>
        {preset.model && (
          <div className="flex items-center">
            <span className="text-sm text-gray-500 w-24">Model:</span>
            <span className="text-sm text-gray-700">{preset.model}</span>
          </div>
        )}
        {preset.defaultEmotion && (
          <div className="flex items-center">
            <span className="text-sm text-gray-500 w-24">Emotion:</span>
            <span className="text-sm text-gray-700">{preset.defaultEmotion}</span>
          </div>
        )}
        {preset.defaultSpeed && (
          <div className="flex items-center">
            <span className="text-sm text-gray-500 w-24">Speed:</span>
            <span className="text-sm text-gray-700">{preset.defaultSpeed}</span>
          </div>
        )}
        {preset.defaultAccent && (
          <div className="flex items-center">
            <span className="text-sm text-gray-500 w-24">Accent:</span>
            <span className="text-sm text-gray-700">{preset.defaultAccent}</span>
          </div>
        )}
      </div>

      {/* Notes */}
      {preset.notes && (
        <div className="mb-4">
          <p className="text-sm text-gray-600 italic">"{preset.notes}"</p>
        </div>
      )}

      {/* Apply Button */}
      <button
        onClick={() => onApply(preset)}
        className="w-full px-4 py-2 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white font-medium rounded-lg transition-all transform active:scale-95"
      >
        ✨ Apply to Audio Studio
      </button>
    </div>
  );
}
