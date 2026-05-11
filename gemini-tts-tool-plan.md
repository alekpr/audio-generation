# Gemini TTS Tool — Project Plan

> AI-powered Text-to-Speech tool using Gemini TTS API with multilingual transcript generation, emotion-aware audio tags, and voice customization.

---

## Table of Contents

1. [Project Overview](#1-project-overview)
2. [Tech Stack](#2-tech-stack)
3. [Feature List](#3-feature-list)
4. [System Architecture](#4-system-architecture)
5. [Frontend Structure](#5-frontend-structure)
6. [Backend API Design](#6-backend-api-design)
7. [MongoDB Schema](#7-mongodb-schema)
8. [AI Layer Design](#8-ai-layer-design)
9. [Development Phases](#9-development-phases)
10. [Environment Variables](#10-environment-variables)
11. [Directory Structure](#11-directory-structure)

---

## 1. Project Overview

A full-stack web tool that lets users generate high-quality speech audio from text using Google's Gemini TTS models. Key differentiators:

- **AI Transcript Generator** — Users describe what they want in any language; Claude generates a polished transcript in the target output language
- **AI Audio Tag Injection** — Claude analyzes tone/emotion requirements and automatically inserts Gemini-compatible audio tags (e.g. `[cheerfully]`, `[whisper]`, `[short pause]`)
- **Voice Customization** — 30 prebuilt Gemini voices + user-saved custom voice presets stored in MongoDB
- **Job History** — Every generation is saved with full config for replay and reference
- **Multi-speaker Support** — Up to 2 named speakers with independent voice and emotion settings

---

## 2. Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, Tailwind CSS, Vite |
| Backend | Node.js, Express.js |
| Database | MongoDB (Mongoose ODM) |
| AI — Transcript & Tags | Anthropic Claude API (`claude-sonnet-4-6`) |
| AI — Speech Generation | Google Gemini TTS API (`gemini-3.1-flash-tts-preview`) |
| Audio Processing | Node.js `wave` / `fluent-ffmpeg` (PCM → WAV/MP3) |
| File Storage | Local disk (dev) / AWS S3 or GCS (production) |
| Auth (optional v2) | JWT + bcrypt |

---

## 3. Feature List

### 3.1 AI Transcript Generator

- User inputs intent in **any language** (Thai, English, Japanese, etc.)
- Select **target output language** for the transcript (supports all Gemini TTS languages)
- Select **style**: conversational, formal, storytelling, podcast, educational, advertisement
- Select **speaker mode**: single speaker or multi-speaker (2 speakers with names)
- Claude generates a ready-to-use transcript
- Transcript is displayed in an **editable text area** — user can refine before using
- "Regenerate" button for new variations
- "Use this text" button passes transcript to Audio Studio

### 3.2 Audio Studio

- Text / transcript input (manually typed or passed from Transcript Generator)
- **Emotion & Tone** controls:
  - Preset buttons: Cheerful, Calm, Serious, Excited, Sad, Dramatic, Whispery
  - Custom free-text tone description field
- **Voice selector**: dropdown with all 30 Gemini prebuilt voices + user custom presets
- **Speed / Pace / Accent**: natural language description passed to prompt
- **Single / Multi-speaker toggle**:
  - Multi: configure Speaker 1 and Speaker 2 separately (name, voice, tone)
- **Generated Prompt Preview**: shows the final TTS prompt with injected audio tags before generation
- **Generate Audio** button

### 3.3 Audio Output

- Inline **waveform player** (play, pause, seek, volume)
- Download as **WAV** or **MP3**
- Display **generation metadata**: voice used, model used, duration, created at

### 3.4 History

- List of all past audio generation jobs
- Filter by date, language, speaker mode
- Re-load any job config back into Audio Studio
- Delete job + audio file

### 3.5 Voice Option Manager

- Save current voice + tone + emotion config as a named preset
- Edit / delete presets
- Presets appear in Voice selector dropdown

---

## 4. System Architecture

```
┌─────────────────────────────────────────────────────────┐
│                   Frontend (React + Tailwind)            │
│                                                         │
│  ┌──────────────────────┐   ┌───────────────────────┐   │
│  │  AI Transcript        │   │    Audio Studio        │   │
│  │  Generator            │   │                        │   │
│  │  - Intent input       │   │  - Transcript input    │   │
│  │  - Target lang select │   │  - Tone / Emotion      │   │
│  │  - Style / Speaker    │   │  - Voice selector      │   │
│  │  - Editable output    │   │  - Prompt preview      │   │
│  └──────────┬───────────┘   └──────────┬─────────────┘   │
└─────────────┼──────────────────────────┼─────────────────┘
              │ POST /transcript          │ POST /generate-tags
              │                          │ POST /tts
              ▼                          ▼
┌─────────────────────────────────────────────────────────┐
│                  Backend (Node.js + Express)              │
│                                                         │
│  /transcript → Claude Transcript Agent                   │
│  /generate-tags → Claude Audio Tag Agent                 │
│  /tts → Gemini TTS API → PCM → WAV → Save file          │
│  /history → MongoDB audio_jobs                          │
│  /voice-options → MongoDB voice_options                  │
└──────────────────────────┬──────────────────────────────┘
                           │
              ┌────────────┴────────────┐
              ▼                         ▼
   ┌──────────────────┐      ┌──────────────────────┐
   │   Claude API      │      │   Gemini TTS API      │
   │  (Transcript +    │      │  gemini-3.1-flash-    │
   │   Audio Tags)     │      │  tts-preview          │
   └──────────────────┘      └──────────────────────┘
              │
              ▼
   ┌──────────────────┐
   │    MongoDB        │
   │  - audio_jobs     │
   │  - voice_options  │
   │  - users          │
   └──────────────────┘
```

---

## 5. Frontend Structure

### 5.1 Pages / Views

```
/ (Home)
  ├── /transcript    → AI Transcript Generator
  ├── /studio        → Audio Studio + Output Player
  ├── /history       → Past generation jobs
  └── /voices        → Voice Option Manager
```

### 5.2 Key React Components

```
src/
├── components/
│   ├── TranscriptGenerator/
│   │   ├── IntentInput.jsx         # Textarea for user intent (any language)
│   │   ├── LanguageSelector.jsx    # Target language dropdown
│   │   ├── StyleSelector.jsx       # Style + speaker mode
│   │   └── TranscriptResult.jsx   # Editable output + action buttons
│   │
│   ├── AudioStudio/
│   │   ├── TextInput.jsx           # Transcript textarea
│   │   ├── EmotionPanel.jsx        # Preset buttons + custom tone input
│   │   ├── VoiceSelector.jsx       # 30 voices + custom presets
│   │   ├── SpeakerConfig.jsx       # Single/multi-speaker toggle + per-speaker config
│   │   ├── PromptPreview.jsx       # Final TTS prompt preview (with tags)
│   │   └── GenerateButton.jsx
│   │
│   ├── AudioPlayer/
│   │   ├── WaveformPlayer.jsx      # Play/pause/seek waveform
│   │   └── DownloadButton.jsx
│   │
│   ├── History/
│   │   ├── JobList.jsx
│   │   └── JobCard.jsx
│   │
│   └── VoiceManager/
│       ├── PresetList.jsx
│       └── PresetForm.jsx
│
├── hooks/
│   ├── useTranscript.js
│   ├── useAudioGeneration.js
│   └── useVoiceOptions.js
│
├── services/
│   ├── api.js                      # Axios instance + all API calls
│   └── audioUtils.js               # Blob handling, download helpers
│
└── App.jsx
```

### 5.3 Language Selector — Supported Languages

Full list from Gemini TTS docs. Key ones to highlight in UI:

```js
const LANGUAGES = [
  { code: "th", label: "ภาษาไทย" },
  { code: "en", label: "English" },
  { code: "ja", label: "日本語" },
  { code: "zh", label: "中文 (Mandarin)" },
  { code: "ko", label: "한국어" },
  { code: "fr", label: "Français" },
  { code: "de", label: "Deutsch" },
  { code: "es", label: "Español" },
  { code: "ar", label: "العربية" },
  { code: "hi", label: "हिंदी" },
  // ... full list from Gemini docs
]
```

### 5.4 Gemini Voice Options (30 Prebuilt)

```js
const VOICES = [
  { name: "Zephyr",  style: "Bright" },
  { name: "Puck",    style: "Upbeat" },
  { name: "Charon",  style: "Informative" },
  { name: "Kore",    style: "Firm" },
  { name: "Fenrir",  style: "Excitable" },
  { name: "Leda",    style: "Youthful" },
  { name: "Orus",    style: "Firm" },
  { name: "Aoede",   style: "Breezy" },
  { name: "Callirrhoe", style: "Easy-going" },
  { name: "Autonoe", style: "Bright" },
  { name: "Enceladus", style: "Breathy" },
  { name: "Iapetus", style: "Clear" },
  { name: "Umbriel", style: "Easy-going" },
  { name: "Algieba", style: "Smooth" },
  { name: "Despina", style: "Smooth" },
  { name: "Erinome", style: "Clear" },
  { name: "Algenib", style: "Gravelly" },
  { name: "Rasalgethi", style: "Informative" },
  { name: "Laomedeia", style: "Upbeat" },
  { name: "Achernar", style: "Soft" },
  { name: "Alnilam", style: "Firm" },
  { name: "Schedar", style: "Even" },
  { name: "Gacrux",  style: "Mature" },
  { name: "Pulcherrima", style: "Forward" },
  { name: "Achird",  style: "Friendly" },
  { name: "Zubenelgenubi", style: "Casual" },
  { name: "Vindemiatrix", style: "Gentle" },
  { name: "Sadachbia", style: "Lively" },
  { name: "Sadaltager", style: "Knowledgeable" },
  { name: "Sulafat", style: "Warm" },
]
```

---

## 6. Backend API Design

### 6.1 `POST /api/transcript`

Generate a transcript from user intent using Claude.

**Request body:**
```json
{
  "intent": "อยากได้บทสนทนาสอนภาษาอังกฤษแบบเป็นกันเอง",
  "targetLanguage": "en",
  "style": "conversational",
  "speakerMode": "multi",
  "speakerNames": ["Teacher", "Student"],
  "wordCount": 150
}
```

**Response:**
```json
{
  "transcript": "Teacher: Hey! Ready to practice today?\nStudent: Yeah, I've been looking forward to it!",
  "detectedInputLanguage": "th",
  "targetLanguage": "en",
  "speakerCount": 2
}
```

**Claude prompt template:**
```
You are a professional script writer. The user has described what they want in their native language.

User's intent (in any language): "{intent}"
Target output language: {targetLanguage}
Style: {style}
Speaker mode: {speakerMode}
{if multi: Speaker names: {speakerNames}}
Target word count: ~{wordCount} words

Write a natural, engaging transcript in {targetLanguage} only.
If multi-speaker, prefix each line with the speaker name followed by a colon.
Output only the transcript text, no additional commentary.
```

---

### 6.2 `POST /api/generate-tags`

Analyze transcript + emotion intent, return transcript with audio tags injected.

**Request body:**
```json
{
  "transcript": "Teacher: Hey! Ready to practice today?\nStudent: Yeah!",
  "emotion": "cheerful and encouraging",
  "speakerMode": "multi",
  "speakers": [
    { "name": "Teacher", "tone": "warm and encouraging" },
    { "name": "Student", "tone": "excited and eager" }
  ]
}
```

**Response:**
```json
{
  "taggedTranscript": "Teacher: [cheerfully] Hey! Ready to practice today?\nStudent: [excited] Yeah!",
  "tagsUsed": ["[cheerfully]", "[excited]"]
}
```

**Supported Gemini Audio Tags:**
```
[cheerfully]     [sadly]          [excitedly]
[whisper]        [yawn]           [laughing]
[calmly]         [seriously]      [dramatically]
[short pause]    [long pause]     [sighs]
[breathily]      [warmly]         [formally]
```

**Claude prompt template:**
```
You are an audio direction expert for text-to-speech systems.

Given the transcript below and the desired emotion/tone, insert Gemini TTS audio tags 
to guide the speech model's delivery. Place tags at the START of sentences or phrases 
where the delivery should change.

Available tags: [cheerfully], [sadly], [excitedly], [whisper], [yawn], [laughing],
[calmly], [seriously], [dramatically], [short pause], [long pause], [sighs], 
[breathily], [warmly], [formally]

Transcript:
{transcript}

Overall emotion: {emotion}
{if multi-speaker: Per-speaker tones: {speakers}}

Return ONLY the transcript with tags inserted. Do not change any words.
```

---

### 6.3 `POST /api/tts`

Call Gemini TTS API, convert audio, save file, store job in MongoDB.

**Request body:**
```json
{
  "taggedTranscript": "Say [cheerfully]: Have a wonderful day!",
  "speakerMode": "single",
  "voiceConfig": {
    "voiceName": "Puck"
  },
  "model": "gemini-3.1-flash-tts-preview",
  "outputFormat": "wav",
  "jobName": "My podcast intro"
}
```

**Multi-speaker request body:**
```json
{
  "taggedTranscript": "Teacher: [cheerfully] Hey!\nStudent: [excitedly] Hi!",
  "speakerMode": "multi",
  "speakers": [
    { "name": "Teacher", "voiceName": "Kore" },
    { "name": "Student", "voiceName": "Puck" }
  ],
  "model": "gemini-3.1-flash-tts-preview",
  "outputFormat": "wav"
}
```

**Response:**
```json
{
  "jobId": "64f3a...",
  "audioUrl": "/audio/64f3a-output.wav",
  "duration": 4.2,
  "model": "gemini-3.1-flash-tts-preview",
  "createdAt": "2026-04-29T10:00:00Z"
}
```

**Gemini API call (Node.js):**
```js
import { GoogleGenAI } from "@google/genai";
import wav from "wav";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

// Single speaker
const response = await ai.models.generateContent({
  model: req.body.model,
  contents: [{ parts: [{ text: req.body.taggedTranscript }] }],
  config: {
    responseModalities: ["AUDIO"],
    speechConfig: {
      voiceConfig: {
        prebuiltVoiceConfig: { voiceName: req.body.voiceConfig.voiceName }
      }
    }
  }
});

const audioData = response.candidates[0].content.parts[0].inlineData.data;
const audioBuffer = Buffer.from(audioData, "base64");
// → write to WAV file using wav package
```

---

### 6.4 `GET /api/history`

**Query params:** `?page=1&limit=20&lang=en&speakerMode=single`

**Response:**
```json
{
  "jobs": [
    {
      "_id": "64f3a...",
      "jobName": "My podcast intro",
      "transcript": "...",
      "emotion": "cheerful",
      "voiceConfig": { "voiceName": "Puck" },
      "audioUrl": "/audio/64f3a-output.wav",
      "duration": 4.2,
      "model": "gemini-3.1-flash-tts-preview",
      "targetLanguage": "en",
      "createdAt": "2026-04-29T10:00:00Z"
    }
  ],
  "total": 42,
  "page": 1
}
```

---

### 6.5 `GET /api/voice-options`

Returns all prebuilt voices + user custom presets.

**Response:**
```json
{
  "prebuilt": [
    { "name": "Puck", "style": "Upbeat" },
    { "name": "Kore", "style": "Firm" }
  ],
  "custom": [
    {
      "_id": "abc123",
      "presetName": "My podcast voice",
      "voiceName": "Puck",
      "defaultEmotion": "warm and engaging",
      "defaultSpeed": "slightly fast",
      "createdAt": "2026-04-01T00:00:00Z"
    }
  ]
}
```

---

### 6.6 `POST /api/voice-options`

Save a new custom voice preset.

**Request body:**
```json
{
  "presetName": "My podcast voice",
  "voiceName": "Puck",
  "defaultEmotion": "warm and engaging",
  "defaultSpeed": "slightly fast",
  "notes": "Use for intros"
}
```

---

## 7. MongoDB Schema

### 7.1 `audio_jobs` collection

```js
const audioJobSchema = new mongoose.Schema({
  jobName:         { type: String, default: "" },
  
  // Input
  originalIntent:  { type: String },            // Raw user intent (any language)
  inputLanguage:   { type: String },            // Detected input language
  transcript:      { type: String, required: true },
  taggedTranscript: { type: String, required: true },
  targetLanguage:  { type: String, default: "en" },
  
  // Emotion & Style
  emotion:         { type: String },
  style:           { type: String },
  tagsUsed:        [{ type: String }],
  
  // Voice config
  speakerMode:     { type: String, enum: ["single", "multi"], default: "single" },
  voiceConfig:     { type: mongoose.Schema.Types.Mixed }, // { voiceName } or { speakers: [{name, voiceName}] }
  
  // Generation
  model:           { type: String, default: "gemini-3.1-flash-tts-preview" },
  audioUrl:        { type: String },
  audioFilePath:   { type: String },
  duration:        { type: Number },            // seconds
  fileSizeBytes:   { type: Number },
  outputFormat:    { type: String, enum: ["wav", "mp3"], default: "wav" },
  
  // Meta
  userId:          { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  createdAt:       { type: Date, default: Date.now }
});
```

### 7.2 `voice_options` collection

```js
const voiceOptionSchema = new mongoose.Schema({
  presetName:      { type: String, required: true },
  voiceName:       { type: String, required: true },   // Gemini voice name
  defaultEmotion:  { type: String },
  defaultSpeed:    { type: String },
  defaultAccent:   { type: String },
  notes:           { type: String },
  userId:          { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  createdAt:       { type: Date, default: Date.now }
});
```

### 7.3 `users` collection

```js
const userSchema = new mongoose.Schema({
  email:           { type: String, unique: true },
  passwordHash:    { type: String },
  preferences: {
    defaultLanguage:  { type: String, default: "en" },
    defaultVoice:     { type: String, default: "Puck" },
    defaultEmotion:   { type: String, default: "neutral" },
    defaultModel:     { type: String, default: "gemini-3.1-flash-tts-preview" },
  },
  createdAt:       { type: Date, default: Date.now }
});
```

---

## 8. AI Layer Design

### 8.1 Claude Transcript Agent — Full Flow

```
User Input (any language)
        │
        ▼
Claude detects input language
        │
        ▼
Claude generates transcript in TARGET language
  - Applies selected style (conversational / formal / podcast...)
  - Adds speaker labels if multi-speaker mode
  - Stays within target word count
        │
        ▼
Return editable transcript to frontend
        │
        ▼ (user reviews + edits)
        │
        ▼
Pass to Audio Tag Agent
```

### 8.2 Claude Audio Tag Agent — Full Flow

```
Transcript + Emotion Description
        │
        ▼
Claude analyzes:
  - Overall emotional arc
  - Key moments that need delivery change
  - Per-speaker tones (if multi-speaker)
        │
        ▼
Claude inserts audio tags at appropriate positions
  - Beginning of sentences for overall tone
  - Mid-sentence for specific words/phrases
  - Pause tags between meaningful breaks
        │
        ▼
Return tagged transcript
        │
        ▼
Show in Prompt Preview → User can edit manually
        │
        ▼
Send to Gemini TTS API
```

### 8.3 Gemini TTS Models

| Model | Best For | Notes |
|---|---|---|
| `gemini-3.1-flash-tts-preview` | Fast, everyday use | Recommended default |
| `gemini-2.5-flash-preview-tts` | Balanced quality/speed | Good for longer texts |
| `gemini-2.5-pro-preview-tts` | Highest quality | Use for final production audio |

---

## 9. Development Phases

### Phase 1 — Core TTS (Week 1–2)

- [ ] Backend: Express server setup
- [ ] Backend: `POST /api/tts` endpoint with Gemini API integration
- [ ] Backend: PCM → WAV conversion
- [ ] Frontend: Basic text input + voice selector UI
- [ ] Frontend: Call `/tts` and play returned audio
- [ ] Result: Can type text and hear Gemini speak it

### Phase 2 — AI Audio Tags (Week 2–3)

- [ ] Backend: `POST /api/generate-tags` with Claude API
- [ ] Frontend: Emotion preset buttons + custom tone input
- [ ] Frontend: Prompt Preview component showing tagged transcript
- [ ] Frontend: Allow manual editing of tagged transcript before generate
- [ ] Result: Emotion-aware audio generation with AI-inserted tags

### Phase 3 — AI Transcript Generator (Week 3–4)

- [ ] Backend: `POST /api/transcript` with Claude multilingual support
- [ ] Frontend: Transcript Generator page (intent input + language selector + style)
- [ ] Frontend: Editable transcript result with Regenerate / Use this text
- [ ] Frontend: "Pass to Audio Studio" flow
- [ ] Result: Full intent → transcript → audio pipeline

### Phase 4 — MongoDB + History + Voice Presets (Week 4–5)

- [ ] Backend: MongoDB connection + Mongoose models
- [ ] Backend: Save job to `audio_jobs` after each generation
- [ ] Backend: `GET /api/history` with pagination + filters
- [ ] Backend: `GET/POST/DELETE /api/voice-options`
- [ ] Frontend: History page with job cards + reload config
- [ ] Frontend: Voice Option Manager with save/edit/delete preset
- [ ] Result: Full persistence layer working

### Phase 5 — Multi-speaker (Week 5–6)

- [ ] Frontend: Speaker mode toggle
- [ ] Frontend: Per-speaker voice + tone configuration
- [ ] Backend: Multi-speaker Gemini API call with `multiSpeakerVoiceConfig`
- [ ] Result: Dialogue generation with distinct voices per speaker

### Phase 6 — Polish (Week 6–7)

- [ ] Waveform player (using WaveSurfer.js or similar)
- [ ] MP3 download option (ffmpeg conversion)
- [ ] Voice preview (short sample playback per voice)
- [ ] Loading states, error handling, toast notifications
- [ ] Mobile-responsive layout

---

## 10. Environment Variables

### Backend `.env`

```env
# Server
PORT=3001
NODE_ENV=development

# MongoDB
MONGODB_URI=mongodb://localhost:27017/gemini-tts

# Gemini API
GEMINI_API_KEY=your_gemini_api_key_here

# Anthropic Claude API
ANTHROPIC_API_KEY=your_anthropic_api_key_here

# File Storage
AUDIO_OUTPUT_DIR=./audio-files
MAX_AUDIO_FILE_SIZE_MB=50

# (Optional) AWS S3 for production
AWS_BUCKET_NAME=
AWS_REGION=
AWS_ACCESS_KEY_ID=
AWS_SECRET_ACCESS_KEY=
```

### Frontend `.env`

```env
VITE_API_BASE_URL=http://localhost:3001/api
```

---

## 11. Directory Structure

```
gemini-tts-tool/
│
├── client/                          # React frontend
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   ├── TranscriptGenerator/
│   │   │   │   ├── IntentInput.jsx
│   │   │   │   ├── LanguageSelector.jsx
│   │   │   │   ├── StyleSelector.jsx
│   │   │   │   └── TranscriptResult.jsx
│   │   │   ├── AudioStudio/
│   │   │   │   ├── TextInput.jsx
│   │   │   │   ├── EmotionPanel.jsx
│   │   │   │   ├── VoiceSelector.jsx
│   │   │   │   ├── SpeakerConfig.jsx
│   │   │   │   ├── PromptPreview.jsx
│   │   │   │   └── GenerateButton.jsx
│   │   │   ├── AudioPlayer/
│   │   │   │   ├── WaveformPlayer.jsx
│   │   │   │   └── DownloadButton.jsx
│   │   │   ├── History/
│   │   │   │   ├── JobList.jsx
│   │   │   │   └── JobCard.jsx
│   │   │   └── VoiceManager/
│   │   │       ├── PresetList.jsx
│   │   │       └── PresetForm.jsx
│   │   ├── hooks/
│   │   │   ├── useTranscript.js
│   │   │   ├── useAudioGeneration.js
│   │   │   └── useVoiceOptions.js
│   │   ├── services/
│   │   │   ├── api.js
│   │   │   └── audioUtils.js
│   │   ├── pages/
│   │   │   ├── TranscriptPage.jsx
│   │   │   ├── StudioPage.jsx
│   │   │   ├── HistoryPage.jsx
│   │   │   └── VoicesPage.jsx
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── index.html
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── package.json
│
├── server/                          # Node.js backend
│   ├── src/
│   │   ├── routes/
│   │   │   ├── transcript.js        # POST /api/transcript
│   │   │   ├── tags.js              # POST /api/generate-tags
│   │   │   ├── tts.js               # POST /api/tts
│   │   │   ├── history.js           # GET /api/history
│   │   │   └── voiceOptions.js      # GET/POST/DELETE /api/voice-options
│   │   ├── services/
│   │   │   ├── claudeService.js     # Claude API calls (transcript + tags)
│   │   │   ├── geminiTtsService.js  # Gemini TTS API calls
│   │   │   └── audioService.js      # PCM → WAV/MP3 conversion
│   │   ├── models/
│   │   │   ├── AudioJob.js          # Mongoose model
│   │   │   ├── VoiceOption.js       # Mongoose model
│   │   │   └── User.js              # Mongoose model
│   │   ├── middleware/
│   │   │   ├── errorHandler.js
│   │   │   └── validate.js
│   │   ├── prompts/
│   │   │   ├── transcriptPrompt.js  # Claude prompt templates
│   │   │   └── audioTagPrompt.js    # Claude prompt templates
│   │   └── app.js
│   ├── audio-files/                 # Generated WAV/MP3 files
│   ├── .env
│   └── package.json
│
├── .gitignore
└── README.md
```

---

## Notes

- Gemini TTS models output raw **PCM audio at 24000 Hz, 16-bit, mono**. Must be wrapped into a proper WAV container before serving to the browser.
- Audio tags are placed **before** the text they affect. Multiple tags can be stacked: `[cheerfully] [whisper] Say this quietly!`
- The Gemini TTS API is currently in **Preview** — expect potential breaking changes.
- For production, move audio file storage to S3/GCS and serve via CDN rather than Express static files.
- Claude's language detection is reliable for 50+ languages — no need for a separate detection library.
