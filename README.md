# 🎌 NihonSub (日本サブ)

<p align="left">
  <img src="https://img.shields.io/badge/License-MIT-blue.svg" alt="License: MIT">
  <img src="https://img.shields.io/badge/Node.js-v18+-68a063.svg?logo=node.js&logoColor=white" alt="Node.js">
  <img src="https://img.shields.io/badge/Whisper-Large--v3-f05032.svg?logo=openai&logoColor=white" alt="Whisper Large-v3">
  <img src="https://img.shields.io/badge/Inference-Groq%20LPU-f55036.svg" alt="Groq LPU">
  <img src="https://img.shields.io/badge/Fallback-OpenRouter%20%2F%20DeepSeek-7952b3.svg" alt="OpenRouter DeepSeek">
  <img src="https://img.shields.io/badge/PRs-welcome-brightgreen.svg" alt="PRs Welcome">
  <img src="https://img.shields.io/github/stars/Abhishantpadam/nihonsub?style=social" alt="GitHub Stars">
</p>

> **Japanese Video AI Subtitler & Synchronized Cinema Player**  
> Fast, vocalization-aware Japanese speech recognition powered by **Whisper Large-v3**, paired with contextual LLM translation (**English & Hindi**), silence-detection chunking for long media, and an interactive synchronized video player.

---

## 📸 Screenshots

### 1️⃣ Subtitler: Upload Video & Select Language
![NihonSub Subtitler Upload](docs/assets/nihonsub_preview_step1.png)

<br>

### 2️⃣ Synchronized Cinema Player & Interactive Transcript
![NihonSub Cinema Player & Interactive Transcript](docs/assets/nihonsub_preview_player.png)

<br>

### 3️⃣ Saved Projects & Bulk Management
![NihonSub Saved Projects](docs/assets/nihonsub_preview_projects.png)

<br>

### ⚙️ AI Engine Settings (Speech-to-Text & Translation Failover)
![NihonSub AI Engine Settings](docs/assets/nihonsub_preview_settings.png)

---

## ✨ Features

- 🎙️ **Acoustic Vocalization Capture**: Captures natural Japanese dialogue, non-verbal vocal markers, sighs, grunts, moans, and emotional nuances that standard transcription tools often strip out.
- ✂️ **Lossless Silence-Detection Chunking**: Automatically analyzes waveforms with FFmpeg for natural pause intervals (`-30dB`, `d >= 0.5s`) for audio files longer than 10 minutes, preventing rate-limit issues and preserving sentence flow without mid-word cuts.
- 🌐 **Expressive Contextual Translation**:
  - **English**: Conversational dialogue with preserved emotion and subtitle action tags.
  - **Hindi (हिन्दी / Hinglish)**: 
    - **Devanagari (देवनागरी)**: Standard native Hindi script (e.g. *"नमस्ते, आप कैसे हैं?"*).
    - **Hinglish (Roman Script)**: Casual Roman alphabet conversational texting style (e.g. *"Namaste, aap kaise hain?"*).
  - **Bilingual Tracks**: Dual Japanese + English / Hindi / Hinglish display for language learners.
- ⚡ **Speech-to-Text & Translation Failover Chains**:
  - **Speech-to-Text Fallback**: Configure an ordered chain of Whisper-compatible endpoints (Groq Whisper Large-v3, OpenAI Whisper, or local `whisper.cpp`/OpenAI-compatible STT servers). If #1 is offline or rate-limited, NihonSub automatically fails over to #2, then #3.
  - **Translation Fallback**: If a primary LLM hits an HTTP 429 rate limit or network error during batch translation, the engine automatically routes to the next enabled provider in your chain (e.g., Groq -> OpenRouter DeepSeek -> Custom/Local LLM).
  - **Enable / Disable API Toggles**: Temporarily toggle individual Speech-to-Text or Translation providers on/off in Settings without deleting their keys or configuration.
- 🔌 **Custom API & Local Agent Support**: Connect any OpenAI-compatible `/audio/transcriptions` or `/chat/completions` endpoint (local Ollama, vLLM, LM Studio, or `whisper-server`) directly from the in-app Settings modal with one-click connection testing.
- 📁 **Saved Projects & Bulk Management**: Reopen any previously transcribed video and its subtitle tracks from the **Projects** tab, with instant single-click delete or multi-select bulk deletion.
- 🎬 **Cinema Player & Interactive Transcript**:
  - Live clickable transcript with keyword search and auto-scroll following video timecodes.
  - Cinema subtitle overlays with customizable styling (`Transparent (Cinema)`, `Dark Capsule`, `Classic Box`, or `Off (Hidden)`).
  - One-click **Re-translate** into English, Hindi (Devanagari), or Hinglish, plus WebVTT (`.VTT`) and SubRip (`.SRT`) exports.
  - Fullscreen support with native `::cue` rendering.

---

## 🛠️ Architecture

```
[Japanese Video File]
        │
        ▼ (FFmpeg Extraction)
[16kHz Mono Audio (Whisper Optimized)]
        │
        ├── If Duration > 10m ──► [Silence Detection Chunking]
        │                                 │
        ▼                                 ▼
[Speech-to-Text Failover Chain (Groq / OpenAI / Local Whisper)] ◄──┘
        │
        ▼
[Japanese Dialogue & Timestamped Segments]
        │
        ▼ (Batch LLM Translation Pipeline)
[Translation Failover Chain (Groq / OpenRouter / Custom API)]
        │
        ▼
[WebVTT & SRT Subtitles + Interactive Cinema Player & Saved Projects]
```

---

## 📋 Prerequisites

1. **Node.js** (v18.0.0 or higher recommended)
2. **FFmpeg & FFprobe**:
   - **macOS** (via Homebrew):
     ```bash
     brew install ffmpeg
     ```
   - **Ubuntu / Debian**:
     ```bash
     sudo apt update && sudo apt install ffmpeg
     ```
   - **Windows** (via Scoop or Chocolatey):
     ```powershell
     scoop install ffmpeg
     # or
     choco install ffmpeg
     ```
3. **Groq API Key**: Get a free API key at [console.groq.com](https://console.groq.com/keys).
4. **OpenRouter API Key** *(Optional)*: For automatic rate-limit fallback at [openrouter.ai](https://openrouter.ai/keys).

---

## 🚀 Quick Start

### 1. Clone the Repository
```bash
git clone https://github.com/Abhishantpadam/NihonSub.git
cd NihonSub
```

### 2. Install Dependencies & Build Frontend
```bash
npm install
npm run build
```

### 3. Configure Environment Variables
Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```
Open `.env` and set your credentials:
```env
PORT=3000
GROQ_API_KEY=gsk_your_groq_api_key_here
OPENROUTER_API_KEY=sk-or-v1_optional_openrouter_key
```

### 4. Run the Application
You can use the startup script (automatically installs dependencies and builds `dist/` if missing):
```bash
chmod +x run.sh
./run.sh
```
Or start directly with npm:
```bash
npm start
```
For frontend development with Vite hot-reload (proxies `/api` to `localhost:3000`):
```bash
npm run dev
```

Open your browser at **`http://localhost:3000`**.

---

## ⌨️ Keyboard Shortcuts

| Shortcut | Action |
| :--- | :--- |
| <kbd>Space</kbd> | Play / Pause video |
| <kbd>←</kbd> / <kbd>→</kbd> | Seek backward / forward 5 seconds |
| <kbd>↑</kbd> / <kbd>↓</kbd> | Increase / decrease volume |
| <kbd>F</kbd> | Toggle Fullscreen |
| <kbd>C</kbd> | Toggle Subtitles On / Off |

---

## 📁 Project Structure

```
├── audioExtractor.js      # FFmpeg audio conversion, metadata & silence-detection chunker
├── transcriber.js         # Multi-provider Whisper STT client & failover coordinator
├── translator.js          # Contextual LLM translation pipeline with failover chain
├── subtitleGenerator.js   # WebVTT, SRT, and bilingual track compiler
├── server.js              # Express API server with NDJSON streaming telemetry & project APIs
├── index.html             # Vite HTML entry point
├── vite.config.js         # Vite + React build config and /api dev proxy
├── public/assets/         # Static brand logo, favicon, and hero landscape assets
├── src/                   # React Frontend (Vite + Lucide React)
│   ├── App.jsx            # Root navigation, settings state & job orchestration
│   ├── main.jsx           # React entry point
│   ├── components/        # Navbar, Hero, UploadCard, Dropdowns, SettingsModal, ActivityModal
│   ├── pages/             # Subtitler, Player, and Projects views
│   └── styles/            # Design tokens & responsive pastel theme stylesheets
├── docs/assets/           # README preview screenshots
├── storage/               # Ephemeral storage (uploads, audio, subtitles - gitignored)
├── run.sh                 # Linux / macOS quick startup script
└── package.json           # Node.js & Vite project manifest
```

---

## 📄 License

MIT License. Feel free to use and modify for your personal and commercial projects.
