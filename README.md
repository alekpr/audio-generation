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

### Install External Software

Install these tools before running the project.

#### Recommended Versions

- Node.js: 20.x LTS
- npm: 10+
- MongoDB Community: 7.x or 8.x
- FFmpeg: 6.x+

#### 0) Quick Preflight Check (before installation)

Run these commands first. If command not found appears, install that software from steps below.

macOS/Linux:
```bash
node -v
npm -v
mongod --version
ffmpeg -version
```

Windows (PowerShell):
```powershell
node -v
npm -v
mongod --version
ffmpeg -version
```

1. **Node.js 18+ and npm**

macOS (Homebrew):
```bash
brew install node@20
node -v
npm -v
```

Windows (winget):
```powershell
winget install OpenJS.NodeJS.LTS
node -v
npm -v
```

Ubuntu/Debian:
```bash
sudo apt update
sudo apt install -y nodejs npm
node -v
npm -v
```

If your Debian/Ubuntu Node.js version is too old, install Node 20 LTS via NodeSource.

```bash
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs
node -v
```

2. **MongoDB Community Server** (if you are not using MongoDB Atlas)

macOS (Homebrew):
```bash
brew tap mongodb/brew
brew install mongodb-community@8.0
brew services start mongodb-community@8.0
```

Windows (winget):
```powershell
winget install MongoDB.Server
```
Then start MongoDB from Windows Services.

Windows service commands (PowerShell as Administrator):
```powershell
Get-Service MongoDB
Start-Service MongoDB
Set-Service -Name MongoDB -StartupType Automatic
```

Ubuntu/Debian:
```bash
sudo apt update
sudo apt install -y mongodb
sudo systemctl enable mongodb
sudo systemctl start mongodb
```

Verify MongoDB is ready:
```bash
mongosh --eval "db.runCommand({ ping: 1 })"
```

3. **FFmpeg** (required for audio duration probing and WAV → MP3 conversion)

macOS (Homebrew):
```bash
brew install ffmpeg
which ffmpeg
```

Windows (choose one):

- winget:
```powershell
winget install Gyan.FFmpeg
where ffmpeg
```

- Chocolatey:
```powershell
choco install ffmpeg
where ffmpeg
```

Ubuntu/Debian:
```bash
sudo apt update
sudo apt install -y ffmpeg
which ffmpeg
```

If `ffmpeg` works in current shell but not in app startup, restart your terminal/editor to refresh PATH.

#### 4) Configure PATH (mainly Windows)

If `where ffmpeg` or `where mongod` does not return a path after installation:

1. Open System Properties → Advanced → Environment Variables.
2. Edit `Path` (System variables).
3. Add software `bin` directories.
4. Reopen terminal and verify again.

Common Windows paths:
- FFmpeg: `C:\ffmpeg\bin` or `C:\Program Files\ffmpeg\bin`
- MongoDB: `C:\Program Files\MongoDB\Server\8.0\bin`

#### 5) Final External Software Verification

Before installing project libraries, confirm all tools are available:

```bash
node -v
npm -v
ffmpeg -version
```

For local MongoDB setup (non-Atlas):
```bash
mongod --version
mongosh --eval "db.runCommand({ ping: 1 })"
```

### Installation

1. **Install project libraries (backend)**:
```bash
cd server
npm install
```

2. **Install project libraries (frontend)**:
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

4. **Set FFmpeg path in `.env`**:

macOS/Linux example:
```bash
which ffmpeg
# Example output: /opt/homebrew/bin/ffmpeg or /usr/bin/ffmpeg
```

Windows example:
```powershell
where ffmpeg
# Example output: C:\ffmpeg\bin\ffmpeg.exe
```

Update `FFMPEG_PATH` in `server/.env` to the full path returned by `which` or `where`.

5. **Optional quick install from project root**:
```bash
cd server && npm install
cd ../client && npm install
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

**Windows shortcut (`run-dev.bat`)**:

From project root, double-click `run-dev.bat` or run:
```powershell
./run-dev.bat
```

It opens 2 separate terminal windows:
- Server: `npm run dev` in `server`
- Client: `npm run dev` in `client`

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

## Troubleshooting

### ffmpeg not found

Symptoms:
- Server startup fails with ffmpeg path errors
- Audio duration/conversion steps fail

Fix steps:
1. Confirm ffmpeg is installed.

macOS/Linux:
```bash
which ffmpeg
```

Windows:
```powershell
where ffmpeg
```

2. Update `FFMPEG_PATH` in `server/.env` with the full executable path.

Examples:
- macOS (Apple Silicon): `/opt/homebrew/bin/ffmpeg`
- Linux: `/usr/bin/ffmpeg`
- Windows: `C:\ffmpeg\bin\ffmpeg.exe`

3. Restart backend server after updating `.env`.

### MongoDB connection failed

Symptoms:
- Backend exits during startup
- Error mentions connection refused, timeout, or authentication failed

Fix steps:
1. Check `MONGODB_URI` in `server/.env`.

Local default example:
```env
MONGODB_URI=mongodb://localhost:27017/gemini-tts
```

2. Ensure MongoDB service is running.

macOS (Homebrew):
```bash
brew services list | grep mongodb
brew services start mongodb-community@8.0
```

Windows (PowerShell):
```powershell
Get-Service *mongo*
Start-Service MongoDB
```

Linux:
```bash
sudo systemctl status mongodb
sudo systemctl start mongodb
```

3. If using MongoDB Atlas, verify:
- Username/password in URI are correct
- Your current IP is allowlisted in Network Access
- Cluster is online

4. Restart backend server and retry:
```bash
cd server
npm run dev
```

## Next Steps

Ready for **Phase 2: Core TTS Engine**
- Implement `POST /api/tts` endpoint
- Create Audio Studio UI components
- Generate real TTS audio with Gemini API

---

Built with ❤️ for audio generation
