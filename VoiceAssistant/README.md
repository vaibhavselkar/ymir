# Aria — Voice Assistant

A cross-platform voice assistant built with React Native and Expo. Talk to your Google Workspace — create calendar events, update spreadsheets, and write docs using natural voice commands, all powered by Gemini AI.

## Features

- **Voice Interface** — speak naturally, get things done
- **Google Calendar** — create and query events by voice
- **Google Sheets** — append data to spreadsheets
- **Google Docs** — create documents on the fly
- **AI-Powered** — Gemini function calling understands your intent
- **Fast Transcription** — Groq (Llama 3) for low-latency speech-to-text
- **Text-to-Speech** — ElevenLabs for natural responses
- **Google Sign-In** — secure OAuth authentication
- **Cross-Platform** — iOS, Android, and Web

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | React Native + Expo 55 |
| AI | Google Gemini (function calling) |
| Transcription | Groq API (Llama 3) |
| TTS | ElevenLabs + Expo Speech |
| Auth | Google OAuth (`expo-auth-session`) |
| Database | Supabase |
| State | Zustand |
| Navigation | React Navigation |

## Getting Started

### Prerequisites

- Node.js 18+
- Expo CLI (`npm i -g expo-cli`)
- Google Cloud project with Calendar, Sheets, and Docs APIs enabled
- Supabase project

### 1. Clone and install

```bash
git clone https://github.com/vaibhavselkar/ymir.git
cd ymir/VoiceAssistant
npm install
```

### 2. Configure environment

Create a `.env` file in `VoiceAssistant/`:

```env
EXPO_PUBLIC_SUPABASE_URL=your_supabase_url
EXPO_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
GEMINI_API_KEY=your_gemini_api_key
GROQ_API_KEY=your_groq_api_key
GOOGLE_OAUTH_CLIENT_ID_IOS=your_ios_client_id
GOOGLE_OAUTH_CLIENT_ID_ANDROID=your_android_client_id
GOOGLE_OAUTH_CLIENT_ID_WEB=your_web_client_id
ELEVENLABS_API_KEY=your_elevenlabs_api_key
```

### 3. Set up the database

Run [database/schema.sql](database/schema.sql) in your Supabase SQL editor.

### 4. Run the app

```bash
# Development server
npm start

# iOS simulator
npm run ios

# Android emulator
npm run android

# Web (also used for Vercel deployment)
npm run web
```

## Deployment (Vercel)

| Setting | Value |
|---|---|
| Root Directory | `VoiceAssistant` |
| Build Command | `npx expo export -p web` |
| Output Directory | `dist` |

Add all env vars from your `.env` file to Vercel's environment variables.

## Voice Commands

```
"Schedule a team sync tomorrow at 3pm"
"Add Jane's details to my contacts sheet"
"Create a doc about the Q3 roadmap"
"What meetings do I have on Friday?"
```

## Project Structure

```
VoiceAssistant/
├── src/
│   ├── auth/          # Google OAuth helpers
│   ├── components/    # MicButton, StatusOrb, ActionLog
│   ├── hooks/         # useVoiceRecorder, useTextToSpeech
│   ├── screens/       # LoginScreen, VoiceScreen
│   ├── services/      # CalendarService, SheetsService, DocsService, GeminiService
│   ├── store/         # Zustand store
│   └── utils/         # env, types, storage, supabaseClient
├── database/          # Supabase schema
├── assets/            # App icons and splash
├── app.config.js      # Expo dynamic config
└── .env               # Local secrets (gitignored)
```

## License

MIT
