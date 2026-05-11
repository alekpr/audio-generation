interface SpeedAccentControlsProps {
  speed: string;
  accent: string;
  onSpeedChange: (speed: string) => void;
  onAccentChange: (accent: string) => void;
  disabled?: boolean;
}

export function SpeedAccentControls({
  speed,
  accent,
  onSpeedChange,
  onAccentChange,
  disabled = false,
}: SpeedAccentControlsProps) {
  return (
    <div className="bg-gray-50 rounded-lg p-4 md:p-5 space-y-3">
      <div className="flex items-center gap-2 mb-3">
        <span className="text-lg">⚙️</span>
        <h3 className="font-semibold text-gray-900">Advanced Controls</h3>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {/* Speed Control */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Speed (optional)
          </label>
          <input
            type="text"
            value={speed}
            onChange={(e) => onSpeedChange(e.target.value)}
            placeholder="e.g., fast, slow, 1.2x"
            disabled={disabled}
            className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 disabled:bg-gray-100 disabled:cursor-not-allowed"
          />
          <p className="text-xs text-gray-500 mt-1">
            Numeric (0.5-2.0) or text: fast, slow, normal
          </p>
        </div>

        {/* Accent Control */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Accent (optional)
          </label>
          <input
            type="text"
            value={accent}
            onChange={(e) => onAccentChange(e.target.value)}
            placeholder="e.g., British, American"
            disabled={disabled}
            className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 disabled:bg-gray-100 disabled:cursor-not-allowed"
          />
          <p className="text-xs text-gray-500 mt-1">
            Text description of desired accent
          </p>
        </div>
      </div>

      <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
        <p className="text-xs text-blue-800">
          💡 <strong>Tip:</strong> These settings will be embedded as audio tags in your text. 
          For example: <code className="bg-white px-1 rounded">&lt;speed=1.2&gt;</code> or <code className="bg-white px-1 rounded">&lt;accent=british&gt;</code>
        </p>
      </div>
    </div>
  );
}
