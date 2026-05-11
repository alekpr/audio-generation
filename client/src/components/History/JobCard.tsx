import React from 'react';

export interface HistoryJob {
  _id: string;
  jobName: string;
  transcript: string;
  taggedTranscript: string;
  targetLanguage: string;
  emotion?: string;
  style?: string;
  tagsUsed: string[];
  speakerMode: 'single' | 'multi';
  voiceConfig: Record<string, any>;
  model: string;
  audioUrl: string;
  duration: number;
  fileSizeBytes?: number;
  outputFormat: 'wav' | 'mp3';
  createdAt: string;
}

interface JobCardProps {
  job: HistoryJob;
  onReload: (job: HistoryJob) => void;
  onDelete: (jobId: string) => void;
  deleting?: boolean;
}

export function JobCard({ job, onReload, onDelete, deleting }: JobCardProps) {
  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const formatDuration = (seconds: number) => {
    if (seconds < 60) {
      return `${seconds.toFixed(1)}s`;
    }
    const minutes = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${minutes}:${secs.toString().padStart(2, '0')}`;
  };

  const formatFileSize = (bytes?: number) => {
    if (!bytes) return 'N/A';
    if (bytes < 1024) return `${bytes}B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)}KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)}MB`;
  };

  const getVoiceName = () => {
    if (job.speakerMode === 'single' && job.voiceConfig?.voiceName) {
      return job.voiceConfig.voiceName;
    }
    return 'Multiple voices';
  };

  return (
    <div className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow p-6 border border-gray-200">
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <h3 className="text-lg font-semibold text-gray-900 mb-1">
            {job.jobName || 'Untitled Audio'}
          </h3>
          <p className="text-sm text-gray-500">{formatDate(job.createdAt)}</p>
        </div>
        <div className="flex gap-2 ml-4">
          <button
            onClick={() => onReload(job)}
            className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
            title="Reload configuration"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
          </button>
          <button
            onClick={() => onDelete(job._id)}
            disabled={deleting}
            className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-50"
            title="Delete job"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>
        </div>
      </div>

      {/* Transcript Preview */}
      <div className="mb-4">
        <p className="text-sm text-gray-700 line-clamp-2">
          {job.transcript}
        </p>
      </div>

      {/* Metadata */}
      <div className="grid grid-cols-2 gap-3 mb-4 text-sm">
        <div>
          <span className="text-gray-500">Voice:</span>
          <span className="ml-2 font-medium text-gray-900">{getVoiceName()}</span>
        </div>
        <div>
          <span className="text-gray-500">Duration:</span>
          <span className="ml-2 font-medium text-gray-900">{formatDuration(job.duration)}</span>
        </div>
        <div>
          <span className="text-gray-500">Language:</span>
          <span className="ml-2 font-medium text-gray-900">{job.targetLanguage}</span>
        </div>
        <div>
          <span className="text-gray-500">Size:</span>
          <span className="ml-2 font-medium text-gray-900">{formatFileSize(job.fileSizeBytes)}</span>
        </div>
      </div>

      {/* Tags */}
      {job.tagsUsed.length > 0 && (
        <div className="mb-4">
          <div className="flex flex-wrap gap-1">
            {job.tagsUsed.map((tag, index) => (
              <span
                key={index}
                className="px-2 py-1 bg-purple-100 text-purple-700 text-xs rounded-full"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Audio Player */}
      <div className="bg-gray-50 rounded-lg p-3">
        <audio
          controls
          className="w-full"
          src={`http://localhost:3001${job.audioUrl}`}
          preload="metadata"
        >
          Your browser does not support the audio element.
        </audio>
      </div>

      {/* Download Button */}
      <div className="mt-3 flex justify-end">
        <a
          href={`http://localhost:3001${job.audioUrl}`}
          download
          className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 text-sm font-medium rounded-lg transition-colors"
        >
          📥 Download {job.outputFormat.toUpperCase()}
        </a>
      </div>
    </div>
  );
}
