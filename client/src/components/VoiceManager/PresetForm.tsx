import React, { useState, useEffect } from 'react';
import { VoicePreset } from './PresetCard';
import { GEMINI_VOICES } from '../../constants/voices';
import { TTS_MODEL_OPTIONS, DEFAULT_TTS_MODEL } from '../../constants/models';

interface PresetFormProps {
  preset?: VoicePreset | null;
  onSave: (data: PresetFormData) => void;
  onCancel: () => void;
  saving?: boolean;
}

export interface PresetFormData {
  presetName: string;
  voiceName: string;
  model?: string;
  defaultEmotion?: string;
  defaultSpeed?: string;
  defaultAccent?: string;
  notes?: string;
}

export function PresetForm({ preset, onSave, onCancel, saving }: PresetFormProps) {
  const [formData, setFormData] = useState<PresetFormData>({
    presetName: '',
    voiceName: 'Puck',
    model: DEFAULT_TTS_MODEL,
    defaultEmotion: '',
    defaultSpeed: '',
    defaultAccent: '',
    notes: '',
  });

  useEffect(() => {
    if (preset) {
      setFormData({
        presetName: preset.presetName,
        voiceName: preset.voiceName,
        model: preset.model || DEFAULT_TTS_MODEL,
        defaultEmotion: preset.defaultEmotion || '',
        defaultSpeed: preset.defaultSpeed || '',
        defaultAccent: preset.defaultAccent || '',
        notes: preset.notes || '',
      });
    }
  }, [preset]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
  };

  const isEditMode = !!preset;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <form onSubmit={handleSubmit}>
          {/* Header */}
          <div className="bg-gradient-to-r from-blue-500 to-purple-600 text-white p-6 rounded-t-xl">
            <h2 className="text-2xl font-bold">
              {isEditMode ? '✏️ Edit Voice Preset' : '✨ Create Voice Preset'}
            </h2>
            <p className="text-blue-100 mt-1">
              {isEditMode ? 'Update your voice configuration' : 'Save your favorite voice configuration'}
            </p>
          </div>

          {/* Form Content */}
          <div className="p-6 space-y-6">
            {/* Preset Name */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Preset Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={formData.presetName}
                onChange={(e) => setFormData({ ...formData, presetName: e.target.value })}
                placeholder="e.g., Energetic Narrator"
                maxLength={50}
                required
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>

            {/* Voice Name */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Voice <span className="text-red-500">*</span>
              </label>
              <select
                value={formData.voiceName}
                onChange={(e) => setFormData({ ...formData, voiceName: e.target.value })}
                required
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                {GEMINI_VOICES.map((voice) => (
                  <option key={voice.name} value={voice.name}>
                    {voice.name} — {voice.description}
                  </option>
                ))}
              </select>
            </div>

            {/* TTS Model */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                TTS Model
              </label>
              <select
                value={formData.model}
                onChange={(e) => setFormData({ ...formData, model: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                {TTS_MODEL_OPTIONS.map((model) => (
                  <option key={model.value} value={model.value}>
                    {model.label} — {model.description}
                  </option>
                ))}
              </select>
            </div>

            {/* Default Emotion */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Default Emotion (optional)
              </label>
              <input
                type="text"
                value={formData.defaultEmotion}
                onChange={(e) => setFormData({ ...formData, defaultEmotion: e.target.value })}
                placeholder="e.g., cheerful, calm, excited"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>

            {/* Default Speed */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Default Speed (optional)
              </label>
              <input
                type="text"
                value={formData.defaultSpeed}
                onChange={(e) => setFormData({ ...formData, defaultSpeed: e.target.value })}
                placeholder="e.g., normal, fast, slow"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>

            {/* Default Accent */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Default Accent (optional)
              </label>
              <input
                type="text"
                value={formData.defaultAccent}
                onChange={(e) => setFormData({ ...formData, defaultAccent: e.target.value })}
                placeholder="e.g., American, British"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>

            {/* Notes */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Notes (optional)
              </label>
              <textarea
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                placeholder="Add any notes about when to use this preset..."
                rows={3}
                maxLength={500}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
              <p className="text-sm text-gray-500 mt-1">
                {formData.notes?.length || 0}/500
              </p>
            </div>
          </div>

          {/* Footer */}
          <div className="bg-gray-50 px-6 py-4 rounded-b-xl flex justify-end gap-3">
            <button
              type="button"
              onClick={onCancel}
              disabled={saving}
              className="px-6 py-2 border border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-100 transition-colors disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving || !formData.presetName.trim() || !formData.voiceName}
              className="px-6 py-2 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white font-medium rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {saving ? (
                <span className="flex items-center">
                  <svg
                    className="animate-spin -ml-1 mr-2 h-4 w-4 text-white"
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
                  Saving...
                </span>
              ) : (
                isEditMode ? 'Update Preset' : 'Create Preset'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
