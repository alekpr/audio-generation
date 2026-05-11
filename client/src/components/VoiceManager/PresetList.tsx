import React from 'react';
import { PresetCard, VoicePreset } from './PresetCard';

interface PresetListProps {
  presets: VoicePreset[];
  onEdit: (preset: VoicePreset) => void;
  onDelete: (id: string) => void;
  onApply: (preset: VoicePreset) => void;
  loading?: boolean;
  deletingId?: string | null;
}

export function PresetList({ presets, onEdit, onDelete, onApply, loading, deletingId }: PresetListProps) {
  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <svg
            className="animate-spin h-12 w-12 text-blue-600 mx-auto mb-4"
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
          <p className="text-gray-600">Loading presets...</p>
        </div>
      </div>
    );
  }

  if (presets.length === 0) {
    return (
      <div className="text-center py-12">
        <svg
          className="w-16 h-16 text-gray-400 mx-auto mb-4"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z"
          />
        </svg>
        <h3 className="text-lg font-medium text-gray-900 mb-2">No voice presets yet</h3>
        <p className="text-gray-600">
          Create your first preset to save your favorite voice configurations
        </p>
      </div>
    );
  }

  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      {presets.map((preset) => (
        <PresetCard
          key={preset._id}
          preset={preset}
          onEdit={onEdit}
          onDelete={onDelete}
          onApply={onApply}
          deleting={deletingId === preset._id}
        />
      ))}
    </div>
  );
}
