# Gemini TTS Tool

AI-powered Text-to-Speech tool using Gemini TTS API with multilingual transcript generation, emotion-aware audio tags, and voice customization.

## Project Structure

```
audio-generation/
├── server/          # Backend (Node.js + Express + TypeScript)
├── client/          # Frontend (React + Vite + Tailwind)
└── shared/          # Shared types (optional)
```

## Phase 1 Complete ✅

### Backend Features
- ✅ Express server with TypeScript
- ✅ MongoDB connection with Mongoose
- ✅ Environment validation with Zod
- ✅ Audio processing utilities (PCM → WAV, duration, fitting, concatenation)
- ✅ Gemini TTS service setup
- ✅ Claude API service setup (placeholder)
- ✅ Mongoose models (AudioJob, VoiceOption, User)
- ✅ Error handling & validation middleware
- ✅ File management with path traversal protection

### Frontend Features
- ✅ React 18 + Vite + TypeScript
- ✅ Tailwind CSS styling
- ✅ React Router with 4 pages (Home, Transcript, Studio, History, Voices)
- ✅ API service layer with Axios
- ✅ Voice & language constants (30 Gemini voices, 15 languages)

## Getting Started

### Prerequisites

- Node.js 18+
- MongoDB (local or Atlas)
- FFmpeg installed on your system

### Installation

1. **Install backend dependencies**:
```bash
cd server
npm install
```

2. **Install frontend dependencies**:
```bash
cd client
npm install
```

3. **Configure environment variables**:
```bash
cd server
cp .env.example .env
# Edit .env with your API keys:
# - GEMINI_API_KEY
# - ANTHROPIC_API_KEY
# - MONGODB_URI
```

4. **Verify FFmpeg path**:
```bash
which ffmpeg
# Update FFMPEG_PATH in .env if needed
```

### Running the Application

**Terminal 1 - Backend**:
```bash
cd server
npm run dev
```
Server will run on http://localhost:3001

**Terminal 2 - Frontend**:
```bash
cd client
npm run dev
```
Frontend will run on http://localhost:5173

### Verify Installation

1. Backend health check:
```bash
curl http://localhost:3001/api/health
```
Expected: `{"status":"ok","timestamp":"...","environment":"development"}`

2. Open browser: http://localhost:5173
   - Should see landing page with 4 cards
   - Click each card to verify routing works

## Development Phases

- ✅ **Phase 1**: Project foundation (Week 1) — COMPLETE
- 🔜 **Phase 2**: Core TTS Engine (Week 1-2)
- 🔜 **Phase 3**: AI Audio Tags with Claude (Week 2-3)
- 🔜 **Phase 4**: AI Transcript Generator (Week 3-4)
- 🔜 **Phase 5**: Persistence & History (Week 4-5)
- 🔜 **Phase 6**: Multi-Speaker & Polish (Week 5-7)

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, Tailwind CSS, Vite, React Router |
| Backend | Node.js, Express.js, TypeScript |
| Database | MongoDB (Mongoose ODM) |
| AI — Transcript & Tags | Anthropic Claude API |
| AI — Speech Generation | Google Gemini TTS API |
| Audio Processing | fluent-ffmpeg |

## Key Features (Planned)

- **AI Transcript Generator**: Describe what you want in any language → Claude generates polished transcript
- **AI Audio Tag Injection**: Claude analyzes emotion/tone and inserts Gemini-compatible audio tags
- **Voice Customization**: 30 prebuilt Gemini voices + custom voice presets
- **Job History**: Every generation saved with full config for replay
- **Multi-speaker Support**: Up to 2 named speakers with independent settings

## Next Steps

Ready for **Phase 2: Core TTS Engine**
- Implement `POST /api/tts` endpoint
- Create Audio Studio UI components
- Generate real TTS audio with Gemini API

---

Built with ❤️ for audio generation
