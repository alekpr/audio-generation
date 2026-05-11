import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  timeout: 120_000, // 2 minutes for TTS generation
  headers: {
    'Content-Type': 'application/json',
  },
});

// Health check
export async function checkHealth() {
  const response = await api.get('/health');
  return response.data;
}

// Placeholder for Phase 2+
export async function generateTTS(params: unknown) {
  const response = await api.post('/tts', params);
  return response.data;
}

export async function generateTranscript(params: unknown) {
  const response = await api.post('/transcript', params);
  return response.data;
}

export async function generateAudioTags(params: unknown) {
  const response = await api.post('/generate-tags', params);
  return response.data;
}

export async function getHistory(params?: unknown) {
  const response = await api.get('/history', { params });
  return response.data;
}

export async function deleteHistoryJob(jobId: string) {
  const response = await api.delete(`/history/${jobId}`);
  return response.data;
}

export async function getVoiceOptions() {
  const response = await api.get('/voice-options');
  return response.data;
}

export async function createVoiceOption(params: unknown) {
  const response = await api.post('/voice-options', params);
  return response.data;
}

export async function updateVoiceOption(id: string, params: unknown) {
  const response = await api.put(`/voice-options/${id}`, params);
  return response.data;
}

export async function deleteVoiceOption(id: string) {
  const response = await api.delete(`/voice-options/${id}`);
  return response.data;
}

export async function convertToMp3(jobId: string) {
  const response = await api.post(`/tts/convert-to-mp3/${jobId}`);
  return response.data;
}

export default api;
