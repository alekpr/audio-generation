import React from 'react';

interface PromptPreviewProps {
  taggedTranscript: string;
  onEdit: (value: string) => void;
  tagsUsed?: string[];
  disabled?: boolean;
}

export const PromptPreview: React.FC<PromptPreviewProps> = ({
  taggedTranscript,
  onEdit,
  tagsUsed = [],
  disabled = false,
}) => {
  return (
    <div className="w-full">
      <div className="flex items-center justify-between mb-2">
        <label htmlFor="tagged-transcript" className="block text-sm font-medium text-gray-700">
          Tagged Transcript
        </label>
        {tagsUsed.length > 0 && (
          <div className="flex items-center gap-1">
            <span className="text-xs text-gray-500">Tags:</span>
            {tagsUsed.map((tag) => (
              <span
                key={tag}
                className="text-xs bg-purple-100 text-purple-700 px-2 py-0.5 rounded-full"
              >
                {tag}
              </span>
            ))}
          </div>
        )}
      </div>
      
      <p className="text-xs text-gray-500 mb-2">
        AI-generated audio tags for enhanced TTS delivery. You can edit before generating.
      </p>
      
      <textarea
        id="tagged-transcript"
        value={taggedTranscript}
        onChange={(e) => onEdit(e.target.value)}
        disabled={disabled}
        rows={8}
        className="w-full px-4 py-3 border border-purple-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 disabled:bg-gray-100 disabled:cursor-not-allowed resize-none font-mono text-sm bg-purple-50"
        maxLength={5000}
      />
      
      <div className="mt-1 text-xs text-gray-500">
        <span className="font-semibold">Tip:</span> Tags like &lt;happy&gt;, &lt;emphasis&gt;, &lt;pause /&gt; control voice delivery
      </div>
    </div>
  );
};
