import React, { useRef, useState } from 'react';

interface SimplePlayerProps {
  audioUrl: string;
  duration?: number;
  fileName?: string;
}

export const SimplePlayer: React.FC<SimplePlayerProps> = ({
  audioUrl,
  duration,
  fileName = 'audio.wav',
}) => {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  const handlePlayPause = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
      } else {
        audioRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  const handleDownload = () => {
    const link = document.createElement('a');
    link.href = audioUrl;
    link.download = fileName;
    link.click();
  };

  return (
    <div className="w-full bg-gradient-to-br from-blue-50 to-purple-50 rounded-lg p-6 border border-blue-200">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-800">Generated Audio</h3>
        {duration && (
          <span className="text-sm text-gray-600">
            {duration.toFixed(2)}s
          </span>
        )}
      </div>

      <audio
        ref={audioRef}
        src={audioUrl}
        onEnded={() => setIsPlaying(false)}
        className="w-full mb-4"
        controls
      />

      <div className="flex gap-3">
        <button
          onClick={handlePlayPause}
          className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-4 rounded-lg transition-colors duration-200"
        >
          {isPlaying ? '⏸ Pause' : '▶️ Play'}
        </button>
        <button
          onClick={handleDownload}
          className="flex-1 bg-green-600 hover:bg-green-700 text-white font-semibold py-3 px-4 rounded-lg transition-colors duration-200"
        >
          ⬇️ Download
        </button>
      </div>
    </div>
  );
};
