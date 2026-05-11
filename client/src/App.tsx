import { BrowserRouter, Routes, Route, Link, useNavigate, useLocation } from 'react-router-dom';
import { useState, useEffect } from 'react';
import toast, { Toaster } from 'react-hot-toast';
import { TextInput } from './components/AudioStudio/TextInput';
import { VoiceSelector } from './components/AudioStudio/VoiceSelector';
import { ModelSelector } from './components/AudioStudio/ModelSelector';
import { GenerateButton } from './components/AudioStudio/GenerateButton';
import { WaveformPlayer } from './components/AudioPlayer/WaveformPlayer';
import { EmotionPanel } from './components/AudioStudio/EmotionPanel';
import { PromptPreview } from './components/AudioStudio/PromptPreview';
import { SpeakerConfig, SpeakerConfiguration } from './components/AudioStudio/SpeakerConfig';
import { SpeedAccentControls } from './components/AudioStudio/SpeedAccentControls';
import { IntentInput } from './components/TranscriptGenerator/IntentInput';
import { LanguageSelector } from './components/TranscriptGenerator/LanguageSelector';
import { StyleSelector } from './components/TranscriptGenerator/StyleSelector';
import { TranscriptResult } from './components/TranscriptGenerator/TranscriptResult';
import { JobList } from './components/History/JobList';
import { DEFAULT_TTS_MODEL } from './constants/models';
import { HistoryJob } from './components/History/JobCard';
import { PresetList } from './components/VoiceManager/PresetList';
import { PresetForm, PresetFormData } from './components/VoiceManager/PresetForm';
import { VoicePreset } from './components/VoiceManager/PresetCard';
import { generateTTS, generateAudioTags, generateTranscript, getHistory, deleteHistoryJob, getVoiceOptions, createVoiceOption, updateVoiceOption, deleteVoiceOption } from './services/api';

function HomePage() {
  return (
    <div className="min-h-screen bg-gray-50 py-8 md:py-12 px-4">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl md:text-4xl font-bold text-center mb-6 md:mb-8">
          Gemini TTS Tool
        </h1>
        <p className="text-center text-gray-600 mb-8 md:mb-12 text-sm md:text-base">
          AI-powered Text-to-Speech with emotion-aware audio generation
        </p>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 md:gap-6">
          <Link
            to="/transcript"
            className="p-5 md:p-6 bg-white rounded-lg shadow hover:shadow-lg transition-shadow"
          >
            <h2 className="text-xl md:text-2xl font-semibold mb-2">
              📝 Transcript Generator
            </h2>
            <p className="text-gray-600 text-sm md:text-base">
              Describe what you want in any language, AI generates a polished transcript
            </p>
          </Link>
          
          <Link
            to="/studio"
            className="p-5 md:p-6 bg-white rounded-lg shadow hover:shadow-lg transition-shadow"
          >
            <h2 className="text-xl md:text-2xl font-semibold mb-2">
              🎙️ Audio Studio
            </h2>
            <p className="text-gray-600 text-sm md:text-base">
              Generate high-quality speech with emotion and voice customization
            </p>
          </Link>
          
          <Link
            to="/history"
            className="p-5 md:p-6 bg-white rounded-lg shadow hover:shadow-lg transition-shadow"
          >
            <h2 className="text-xl md:text-2xl font-semibold mb-2">
              📚 History
            </h2>
            <p className="text-gray-600 text-sm md:text-base">
              View and replay past audio generation jobs
            </p>
          </Link>
          
          <Link
            to="/voices"
            className="p-5 md:p-6 bg-white rounded-lg shadow hover:shadow-lg transition-shadow"
          >
            <h2 className="text-xl md:text-2xl font-semibold mb-2">
              🎵 Voice Manager
            </h2>
            <p className="text-gray-600 text-sm md:text-base">
              Save and manage custom voice presets
            </p>
          </Link>
        </div>
      </div>
    </div>
  );
}

function TranscriptPage() {
  const navigate = useNavigate();
  const [intent, setIntent] = useState('');
  const [inputLanguage, setInputLanguage] = useState('en');
  const [targetLanguage, setTargetLanguage] = useState('en');
  const [style, setStyle] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{
    transcript: string;
    estimatedDuration: number;
    estimatedWordCount: number;
  } | null>(null);

  const handleGenerate = async () => {
    if (!intent.trim()) {
      toast.error('Please describe what you want to say');
      return;
    }

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const response = await generateTranscript({
        originalIntent: intent,
        inputLanguage,
        targetLanguage,
        style: style || undefined,
      });

      if (response.success && response.data) {
        setResult({
          transcript: response.data.transcript,
          estimatedDuration: response.data.estimatedDuration,
          estimatedWordCount: response.data.estimatedWordCount,
        });
        toast.success(`Transcript generated! ${response.data.estimatedWordCount} words, ~${response.data.estimatedDuration}s`);
      }
    } catch (err: any) {
      const errorMsg = err.response?.data?.error || err.message || 'Failed to generate transcript';
      setError(errorMsg);
      toast.error(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  const handleUseInStudio = () => {
    if (result?.transcript) {
      // Navigate to studio with transcript as state
      navigate('/studio', { state: { transcript: result.transcript } });
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-blue-50 to-purple-50 py-8 md:py-12 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="mb-6 md:mb-8 text-center">
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-2">
            📝 Transcript Generator
          </h1>
          <p className="text-gray-600 text-sm md:text-base">
            Describe your idea, AI creates the perfect script
          </p>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-4 md:p-8 space-y-6">
          <IntentInput
            value={intent}
            onChange={setIntent}
            disabled={loading}
          />

          <LanguageSelector
            inputLanguage={inputLanguage}
            targetLanguage={targetLanguage}
            onInputLanguageChange={setInputLanguage}
            onTargetLanguageChange={setTargetLanguage}
            disabled={loading}
          />

          <StyleSelector
            selectedStyle={style}
            onSelectStyle={setStyle}
            disabled={loading}
          />

          <button
            onClick={handleGenerate}
            disabled={!intent.trim() || loading}
            className={`
              w-full px-6 py-4 rounded-lg font-semibold text-white text-lg
              transition-all duration-200 transform
              ${
                !intent.trim() || loading
                  ? 'bg-gray-400 cursor-not-allowed'
                  : 'bg-green-600 hover:bg-green-700 active:scale-95 shadow-lg hover:shadow-xl'
              }
            `}
          >
            {loading ? (
              <span className="flex items-center justify-center">
                <svg
                  className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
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
                Generating Transcript...
              </span>
            ) : (
              '🤖 Generate Transcript with AI'
            )}
          </button>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
              <strong>Error:</strong> {error}
            </div>
          )}

          {result && (
            <TranscriptResult
              transcript={result.transcript}
              onEdit={(newTranscript) => setResult({ ...result, transcript: newTranscript })}
              onUseInStudio={handleUseInStudio}
              estimatedDuration={result.estimatedDuration}
              wordCount={result.estimatedWordCount}
            />
          )}
        </div>

        <div className="mt-6 text-center">
          <Link
            to="/"
            className="text-green-600 hover:text-green-800 font-medium"
          >
            ← Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
}

function StudioPage() {
  const location = useLocation();
  const [text, setText] = useState('');
  const [voiceName, setVoiceName] = useState('Puck');
  const [ttsModel, setTtsModel] = useState(DEFAULT_TTS_MODEL);
  const [emotion, setEmotion] = useState('');
  const [speed, setSpeed] = useState('');
  const [accent, setAccent] = useState('');
  const [taggedTranscript, setTaggedTranscript] = useState('');
  const [tagsUsed, setTagsUsed] = useState<string[]>([]);
  const [showTaggedTranscript, setShowTaggedTranscript] = useState(false);
  const [loading, setLoading] = useState(false);
  const [taggingLoading, setTaggingLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [audioResult, setAudioResult] = useState<{
    audioUrl: string;
    duration: number;
    jobId: string;
  } | null>(null);
  
  // Multi-speaker state
  const [speakerMode, setSpeakerMode] = useState<'single' | 'multi'>('single');
  const [speaker1, setSpeaker1] = useState<SpeakerConfiguration>({
    speakerName: 'Speaker 1',
    voiceName: 'Puck',
  });
  const [speaker2, setSpeaker2] = useState<SpeakerConfiguration>({
    speakerName: 'Speaker 2',
    voiceName: 'Charon',
  });

  // Load transcript from navigation state if available
  useEffect(() => {
    const state = location.state as { 
      transcript?: string; 
      voiceName?: string; 
      model?: string;
      emotion?: string;
      speed?: string;
      accent?: string;
    } | null;
    if (state) {
      if (state.transcript) {
        setText(state.transcript);
      }
      if (state.voiceName) {
        setVoiceName(state.voiceName);
      }
      if (state.model) {
        setTtsModel(state.model);
      }
      if (state.emotion) {
        setEmotion(state.emotion);
      }
      if (state.speed) {
        setSpeed(state.speed);
      }
      if (state.accent) {
        setAccent(state.accent);
      }
      // Clear the state to avoid reloading on refresh
      window.history.replaceState({}, document.title);
    }
  }, [location]);

  const handleGenerateTags = async () => {
    if (!text.trim()) {
      toast.error('Please enter some text first');
      return;
    }

    setTaggingLoading(true);
    setError(null);

    try {
      const response = await generateAudioTags({
        transcript: text,
        targetLanguage: 'en',
        emotion: emotion || undefined,
      });

      if (response.success && response.data) {
        setTaggedTranscript(response.data.taggedTranscript);
        setTagsUsed(response.data.tagsUsed || []);
        setShowTaggedTranscript(true);
        toast.success(`Generated tags: ${response.data.tagsUsed?.join(', ') || 'none'}`);
      }
    } catch (err: any) {
      const errorMsg = err.response?.data?.error || err.message || 'Failed to generate tags';
      setError(errorMsg);
      toast.error(errorMsg);
    } finally {
      setTaggingLoading(false);
    }
  };

  const handleGenerate = async () => {
    // Use tagged transcript if available, otherwise use plain text
    let finalText = showTaggedTranscript && taggedTranscript ? taggedTranscript : text;

    if (!finalText.trim()) {
      toast.error('Please enter some text');
      return;
    }

    // Add speed and accent tags if provided
    let prefixTags = '';
    if (speed && speed.trim()) {
      prefixTags += `<speed=${speed.trim()}> `;
    }
    if (accent && accent.trim()) {
      prefixTags += `<accent=${accent.trim()}> `;
    }
    
    if (prefixTags) {
      finalText = prefixTags + finalText;
    }

    // Validate multi-speaker requirements
    if (speakerMode === 'multi') {
      if (!speaker1.speakerName.trim() || !speaker2.speakerName.trim()) {
        toast.error('Please provide names for both speakers');
        return;
      }
    }

    setLoading(true);
    setError(null);
    setAudioResult(null);

    try {
      const requestBody: any = {
        text: finalText,
        targetLanguage: 'en',
        emotion: emotion || undefined,
        model: ttsModel,
        speakerMode,
      };

      if (speakerMode === 'multi') {
        requestBody.speakers = [
          { speakerName: speaker1.speakerName, voiceName: speaker1.voiceName },
          { speakerName: speaker2.speakerName, voiceName: speaker2.voiceName },
        ];
      } else {
        requestBody.voiceName = voiceName;
      }

      const response = await generateTTS(requestBody);

      if (response.success && response.data) {
        setAudioResult({
          audioUrl: response.data.audioUrl,
          duration: response.data.duration,
          jobId: response.data.jobId,
        });
        toast.success(`Audio generated successfully! Duration: ${response.data.duration.toFixed(1)}s`);
      }
    } catch (err: any) {
      const errorMsg = err.response?.data?.error || err.message || 'Failed to generate audio';
      setError(errorMsg);
      toast.error(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 py-8 md:py-12 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="mb-6 md:mb-8 text-center">
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-2">
            🎵 Audio Studio
          </h1>
          <p className="text-gray-600 text-sm md:text-base">
            Convert text to speech with AI-enhanced emotion tags
          </p>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-4 md:p-8 space-y-6">
          <TextInput
            value={text}
            onChange={setText}
            disabled={loading || taggingLoading}
          />

          <EmotionPanel
            selectedEmotion={emotion}
            onSelectEmotion={setEmotion}
            disabled={loading || taggingLoading}
          />

          <ModelSelector
            selectedModel={ttsModel}
            onChange={setTtsModel}
            disabled={loading || taggingLoading}
          />

          <SpeedAccentControls
            speed={speed}
            accent={accent}
            onSpeedChange={setSpeed}
            onAccentChange={setAccent}
            disabled={loading || taggingLoading}
          />

          <div className="flex flex-col sm:flex-row gap-3">
            <button
              onClick={handleGenerateTags}
              disabled={!text.trim() || loading || taggingLoading}
              className={`
                flex-1 px-4 py-3 rounded-lg font-semibold transition-all duration-200 text-sm md:text-base
                ${
                  !text.trim() || loading || taggingLoading
                    ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                    : 'bg-purple-600 text-white hover:bg-purple-700 shadow-md hover:shadow-lg'
                }
              `}
            >
              {taggingLoading ? (
                <span className="flex items-center justify-center">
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
                  <span className="hidden sm:inline">Generating Tags...</span>
                  <span className="sm:hidden">Generating...</span>
                </span>
              ) : (
                <>
                  <span className="hidden sm:inline">✨ Generate Audio Tags (AI)</span>
                  <span className="sm:hidden">✨ Generate Tags</span>
                </>
              )}
            </button>

            <button
              onClick={handleGenerate}
              disabled={!text.trim() || loading || taggingLoading}
              className={`
                flex-1 px-4 py-3 rounded-lg font-semibold transition-all duration-200 shadow-lg text-sm md:text-base
                ${
                  !text.trim() || loading || taggingLoading
                    ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                    : 'bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white shadow-xl transform hover:scale-105'
                }
              `}
            >
              {loading ? (
                <span className="flex items-center justify-center">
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
                  <span className="hidden sm:inline">Generating Audio...</span>
                  <span className="sm:hidden">Generating...</span>
                </span>
              ) : (
                <>
                  <span className="hidden sm:inline">🚀 Generate Audio</span>
                  <span className="sm:hidden">🚀 Generate</span>
                </>
              )}
            </button>
          </div>

          {showTaggedTranscript && taggedTranscript && (
            <PromptPreview
              taggedTranscript={taggedTranscript}
              onEdit={setTaggedTranscript}
              tagsUsed={tagsUsed}
              disabled={loading}
            />
          )}

          <SpeakerConfig
            mode={speakerMode}
            onModeChange={setSpeakerMode}
            speaker1={speaker1}
            speaker2={speaker2}
            onSpeaker1Change={setSpeaker1}
            onSpeaker2Change={setSpeaker2}
            disabled={loading || taggingLoading}
          />

          {speakerMode === 'single' && (
            <VoiceSelector
              selectedVoice={voiceName}
              onChange={setVoiceName}
              disabled={loading || taggingLoading}
            />
          )}

          <GenerateButton
            onClick={handleGenerate}
            disabled={!text.trim() || loading || taggingLoading}
            loading={loading}
          />

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
              <strong>Error:</strong> {error}
            </div>
          )}

          {audioResult && (
            <WaveformPlayer
              audioUrl={audioResult.audioUrl}
              duration={audioResult.duration}
              fileName={`tts-${audioResult.jobId}.wav`}
              jobId={audioResult.jobId}
            />
          )}
        </div>

        <div className="mt-6 text-center">
          <Link
            to="/"
            className="text-blue-600 hover:text-blue-800 font-medium"
          >
            ← Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
}

function HistoryPage() {
  const navigate = useNavigate();
  const [jobs, setJobs] = useState<HistoryJob[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deletingJobId, setDeletingJobId] = useState<string | null>(null);

  useEffect(() => {
    loadHistory();
  }, []);

  const loadHistory = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await getHistory({ limit: 50 });
      if (response.success && response.data) {
        setJobs(response.data.jobs);
        if (response.data.jobs.length === 0) {
          toast('No history found. Generate some audio first!', { icon: '📭' });
        }
      }
    } catch (err: any) {
      const errorMsg = err.response?.data?.error || err.message || 'Failed to load history';
      setError(errorMsg);
      toast.error(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  const handleReload = (job: HistoryJob) => {
    // Navigate to studio with job config
    navigate('/studio', {
      state: {
        transcript: job.transcript,
        voiceName: job.voiceConfig?.voiceName,
        emotion: job.emotion,
      },
    });
  };

  const handleDelete = async (jobId: string) => {
    if (!confirm('Are you sure you want to delete this job? This cannot be undone.')) {
      return;
    }

    setDeletingJobId(jobId);
    try {
      await deleteHistoryJob(jobId);
      setJobs(jobs.filter(j => j._id !== jobId));
      toast.success('Job deleted successfully');
    } catch (err: any) {
      const errorMsg = err.response?.data?.error || err.message || 'Failed to delete job';
      toast.error(errorMsg);
    } finally {
      setDeletingJobId(null);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 py-8 md:py-12 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="mb-6 md:mb-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-2">
                📚 Generation History
              </h1>
              <p className="text-gray-600 text-sm md:text-base">
                Your audio generation history and playback
              </p>
            </div>
            <button
              onClick={loadHistory}
              disabled={loading}
              className="px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50 text-sm md:text-base"
            >
              🔄 Refresh
            </button>
          </div>
        </div>

        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
            <strong>Error:</strong> {error}
          </div>
        )}

        <JobList
          jobs={jobs}
          onReload={handleReload}
          onDelete={handleDelete}
          loading={loading}
          deletingJobId={deletingJobId}
        />

        <div className="mt-8 text-center">
          <Link
            to="/"
            className="text-blue-600 hover:text-blue-800 font-medium"
          >
            ← Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
}

function VoicesPage() {
  const navigate = useNavigate();
  const [presets, setPresets] = useState<VoicePreset[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [editingPreset, setEditingPreset] = useState<VoicePreset | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadPresets();
  }, []);

  const loadPresets = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await getVoiceOptions();
      if (response.success && response.data) {
        setPresets(response.data);
        if (response.data.length === 0) {
          toast('No voice presets found. Create your first one!', { icon: '🎵' });
        }
      }
    } catch (err: any) {
      const errorMsg = err.response?.data?.error || err.message || 'Failed to load presets';
      setError(errorMsg);
      toast.error(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (preset: VoicePreset) => {
    setEditingPreset(preset);
    setShowForm(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this preset?')) {
      return;
    }

    setDeletingId(id);
    try {
      await deleteVoiceOption(id);
      setPresets(presets.filter(p => p._id !== id));
      toast.success('Preset deleted successfully');
    } catch (err: any) {
      const errorMsg = err.response?.data?.error || err.message || 'Failed to delete preset';
      toast.error(errorMsg);
    } finally {
      setDeletingId(null);
    }
  };

  const handleApply = (preset: VoicePreset) => {
    // Navigate to studio with preset config
    navigate('/studio', {
      state: {
        voiceName: preset.voiceName,
        model: preset.model,
        emotion: preset.defaultEmotion,
        speed: preset.defaultSpeed,
        accent: preset.defaultAccent,
      },
    });
  };

  const handleSave = async (data: PresetFormData) => {
    setSaving(true);
    try {
      if (editingPreset) {
        // Update existing
        const response = await updateVoiceOption(editingPreset._id, data);
        if (response.success) {
          setPresets(presets.map(p => p._id === editingPreset._id ? response.data : p));
          toast.success('Preset updated successfully');
        }
      } else {
        // Create new
        const response = await createVoiceOption(data);
        if (response.success) {
          setPresets([response.data, ...presets]);
          toast.success('Preset created successfully');
        }
      }
      setShowForm(false);
      setEditingPreset(null);
    } catch (err: any) {
      const errorMsg = err.response?.data?.error || err.message || 'Failed to save preset';
      toast.error(errorMsg);
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingPreset(null);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-blue-50 py-8 md:py-12 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="mb-6 md:mb-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-2">
                🎙️ Voice Manager
              </h1>
              <p className="text-gray-600 text-sm md:text-base">
                Save and manage your favorite voice configurations
              </p>
            </div>
            <button
              onClick={() => {
                setEditingPreset(null);
                setShowForm(true);
              }}
              className="px-4 md:px-6 py-2 md:py-3 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white font-semibold rounded-lg transition-all transform active:scale-95 shadow-lg text-sm md:text-base"
            >
              ➕ Create Preset
            </button>
          </div>
        </div>

        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
            <strong>Error:</strong> {error}
          </div>
        )}

        <PresetList
          presets={presets}
          onEdit={handleEdit}
          onDelete={handleDelete}
          onApply={handleApply}
          loading={loading}
          deletingId={deletingId}
        />

        <div className="mt-8 text-center">
          <Link
            to="/"
            className="text-purple-600 hover:text-purple-800 font-medium"
          >
            ← Back to Home
          </Link>
        </div>
      </div>

      {showForm && (
        <PresetForm
          preset={editingPreset}
          onSave={handleSave}
          onCancel={handleCancel}
          saving={saving}
        />
      )}
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            background: '#363636',
            color: '#fff',
          },
          success: {
            duration: 3000,
            iconTheme: {
              primary: '#10b981',
              secondary: '#fff',
            },
          },
          error: {
            duration: 5000,
            iconTheme: {
              primary: '#ef4444',
              secondary: '#fff',
            },
          },
        }}
      />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/transcript" element={<TranscriptPage />} />
        <Route path="/studio" element={<StudioPage />} />
        <Route path="/history" element={<HistoryPage />} />
        <Route path="/voices" element={<VoicesPage />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
