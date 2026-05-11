import { useEffect, useRef, useState } from 'react';
import WaveSurfer from 'wavesurfer.js';
import toast from 'react-hot-toast';
import { convertToMp3 } from '../../services/api';

interface WaveformPlayerProps {
  audioUrl: string;
  duration?: number;
  fileName?: string;
  jobId?: string;
}

export function WaveformPlayer({ audioUrl, duration, fileName, jobId }: WaveformPlayerProps) {
  const waveformRef = useRef<HTMLDivElement>(null);
  const wavesurfer = useRef<WaveSurfer | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [audioDuration, setAudioDuration] = useState(duration || 0);
  const [mp3Url, setMp3Url] = useState<string | null>(null);
  const [convertingMp3, setConvertingMp3] = useState(false);

  useEffect(() => {
    if (!waveformRef.current) return;

    // Initialize WaveSurfer
    wavesurfer.current = WaveSurfer.create({
      container: waveformRef.current,
      waveColor: 'rgb(147, 51, 234)', // purple-600
      progressColor: 'rgb(192, 38, 211)', // fuchsia-600
      cursorColor: 'rgb(168, 85, 247)', // purple-500
      barWidth: 2,
      barRadius: 3,
      cursorWidth: 2,
      height: 80,
      barGap: 2,
      normalize: true,
      responsive: true,
    });

    // Load audio
    wavesurfer.current.load(audioUrl);

    // Event listeners
    wavesurfer.current.on('ready', () => {
      setAudioDuration(wavesurfer.current?.getDuration() || 0);
    });

    wavesurfer.current.on('audioprocess', () => {
      setCurrentTime(wavesurfer.current?.getCurrentTime() || 0);
    });

    wavesurfer.current.on('play', () => {
      setIsPlaying(true);
    });

    wavesurfer.current.on('pause', () => {
      setIsPlaying(false);
    });

    wavesurfer.current.on('finish', () => {
      setIsPlaying(false);
    });

    return () => {
      wavesurfer.current?.destroy();
    };
  }, [audioUrl]);

  const handlePlayPause = () => {
    wavesurfer.current?.playPause();
  };

  const handleStop = () => {
    wavesurfer.current?.stop();
    setIsPlaying(false);
    setCurrentTime(0);
  };

  const handleDownload = () => {
    const link = document.createElement('a');
    link.href = audioUrl;
    link.download = fileName || 'audio.wav';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleConvertToMp3 = async () => {
    if (!jobId) return;
    
    try {
      setConvertingMp3(true);
      const response = await convertToMp3(jobId);
      
      if (response.success && response.data.mp3Url) {
        setMp3Url(response.data.mp3Url);
        
        // Auto-download MP3
        const link = document.createElement('a');
        link.href = `http://localhost:3001${response.data.mp3Url}`;
        link.download = fileName?.replace(/\.wav$/i, '.mp3') || 'audio.mp3';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
        toast.success('MP3 converted and downloaded successfully!');
      }
    } catch (error) {
      console.error('Failed to convert to MP3:', error);
      toast.error('Failed to convert to MP3. Please try again.');
    } finally {
      setConvertingMp3(false);
    }
  };

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-lg p-4 md:p-6 space-y-4 border-2 border-purple-200">
      {/* Waveform container */}
      <div
        ref={waveformRef}
        className="w-full bg-white rounded-lg border border-purple-200 overflow-hidden"
      />

      {/* Time display */}
      <div className="flex justify-between items-center text-sm text-purple-700 font-medium">
        <span>{formatTime(currentTime)}</span>
        <span>{formatTime(audioDuration)}</span>
      </div>

      {/* Controls */}
      <div className="flex flex-col sm:flex-row gap-3 items-center justify-center">
        {/* Play/Pause and Stop buttons */}
        <div className="flex gap-3">
          <button
            onClick={handlePlayPause}
            className="flex-shrink-0 w-14 h-14 flex items-center justify-center bg-gradient-to-br from-purple-600 to-fuchsia-600 text-white rounded-full hover:from-purple-700 hover:to-fuchsia-700 shadow-lg hover:shadow-xl transition-all duration-200"
          >
            {isPlaying ? (
              <svg
                className="w-6 h-6"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path
                  fillRule="evenodd"
                  d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zM7 8a1 1 0 012 0v4a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v4a1 1 0 102 0V8a1 1 0 00-1-1z"
                  clipRule="evenodd"
                />
              </svg>
            ) : (
              <svg
                className="w-6 h-6 ml-1"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path
                  fillRule="evenodd"
                  d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z"
                  clipRule="evenodd"
                />
              </svg>
            )}
          </button>

          {/* Stop button */}
          <button
            onClick={handleStop}
            className="flex-shrink-0 w-10 h-10 flex items-center justify-center bg-purple-100 text-purple-700 rounded-full hover:bg-purple-200 transition-all duration-200"
          >
            <svg
              className="w-5 h-5"
              fill="currentColor"
              viewBox="0 0 20 20"
            >
              <path
                fillRule="evenodd"
                d="M10 18a8 8 0 100-16 8 8 0 000 16zM8 7a1 1 0 00-1 1v4a1 1 0 001 1h4a1 1 0 001-1V8a1 1 0 00-1-1H8z"
                clipRule="evenodd"
              />
            </svg>
          </button>
        </div>

        {/* Download buttons */}
        <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
          {/* Download WAV button */}
          <button
            onClick={handleDownload}
            className="flex-1 sm:flex-initial px-4 py-2 bg-white text-purple-700 border-2 border-purple-300 rounded-lg hover:bg-purple-50 hover:border-purple-400 transition-all duration-200 font-semibold flex items-center justify-center gap-2 text-sm"
          >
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
                d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
              />
            </svg>
            <span className="hidden sm:inline">Download WAV</span>
            <span className="sm:hidden">WAV</span>
          </button>

          {/* Download MP3 button */}
          {jobId && (
            <button
              onClick={handleConvertToMp3}
              disabled={convertingMp3}
              className="flex-1 sm:flex-initial px-4 py-2 bg-gradient-to-r from-purple-600 to-fuchsia-600 text-white border-2 border-transparent rounded-lg hover:from-purple-700 hover:to-fuchsia-700 transition-all duration-200 font-semibold flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed text-sm"
            >
            {convertingMp3 ? (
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
                <span className="hidden sm:inline">Converting...</span>
                <span className="sm:hidden">...</span>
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
                    d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
                  />
                </svg>
                <span className="hidden sm:inline">{mp3Url ? 'Download MP3' : 'Convert & Download MP3'}</span>
                <span className="sm:hidden">MP3</span>
              </>
            )}
          </button>
        )}
        </div>
      </div>

      {/* File info */}
      {fileName && (
        <div className="text-center text-sm text-purple-600">
          {fileName}
        </div>
      )}
    </div>
  );
}
