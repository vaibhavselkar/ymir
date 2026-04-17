# Aria — Voice Assistant

A cross-platform voice assistant that lets you manage your Google Workspace through natural conversation. Create calendar events, update spreadsheets, and write documents — just by speaking.

Built with React Native, Expo, and Gemini AI.

---

## Features

- **Natural Voice Commands** — speak the way you think, no rigid syntax
- **Google Calendar** — create, query, and manage events by voice
- **Google Sheets** — append rows and update data hands-free
- **Google Docs** — dictate and create documents on the fly
- **AI Understanding** — Gemini function calling interprets intent and routes to the right API
- **Fast Transcription** — Groq (Llama 3) for low-latency speech-to-text
- **Natural TTS** — ElevenLabs for human-like spoken responses
- **Secure Auth** — Google OAuth via `expo-auth-session`
- **Cross-Platform** — runs on iOS, Android, and Web

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | React Native + Expo 55 |
| AI / NLU | Google Gemini (function calling) |
| Transcription | Groq API — Llama 3 |
| Text-to-Speech | ElevenLabs + Expo Speech |
| Authentication | Google OAuth (`expo-auth-session`) |
| Database | Supabase (Postgres + RLS) |
| State Management | Zustand |
| Navigation | React Navigation |

---

## Getting Started

### Prerequisites

- Node.js 18+
- Expo CLI — `npm i -g expo-cli`
- A [Google Cloud](https://console.cloud.google.com) project with these APIs enabled:
  - Google Calendar API
  - Google Sheets API
  - Google Docs API
- A [Supabase](https://supabase.com) project
- API keys for [Gemini](https://ai.google.dev), [Groq](https://console.groq.com), and [ElevenLabs](https://elevenlabs.io) (optional)

### 1. Clone and install

```bash
git clone https://github.com/vaibhavselkar/ymir.git
cd ymir/VoiceAssistant
npm install
```

### 2. Configure environment

Create a `.env` file inside `VoiceAssistant/`:

```env
EXPO_PUBLIC_SUPABASE_URL=your_supabase_project_url
EXPO_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key

GEMINI_API_KEY=your_gemini_api_key
GROQ_API_KEY=your_groq_api_key
ELEVENLABS_API_KEY=your_elevenlabs_api_key

GOOGLE_OAUTH_CLIENT_ID_WEB=your_web_client_id
GOOGLE_OAUTH_CLIENT_ID_IOS=your_ios_client_id
GOOGLE_OAUTH_CLIENT_ID_ANDROID=your_android_client_id
```

### 3. Set up the database

Run the SQL schema in your Supabase SQL editor:

```bash
# Contents of VoiceAssistant/database/schema.sql
```

### 4. Run the app

```bash
cd VoiceAssistant

npm start          # Expo dev server
npm run ios        # iOS simulator
npm run android    # Android emulator
npm run web        # Browser
```

---

## Deploying to Vercel (Web)

| Setting | Value |
|---|---|
| Root Directory | `VoiceAssistant` |
| Build Command | `npx expo export -p web` |
| Output Directory | `dist` |

Add all environment variables from your `.env` file to Vercel's project settings.

---

## Voice Command Examples

```
"Schedule a team sync tomorrow at 3pm"
"Add Jane Smith's contact info to my spreadsheet"
"Create a doc titled Q3 Roadmap"
"What meetings do I have on Friday?"
"Move my 2pm meeting to 4pm"
```

---

## Project Structure

```
VoiceAssistant/
├── src/
│   ├── auth/           # Google OAuth helpers
│   ├── components/     # MicButton, StatusOrb, ActionLog
│   ├── hooks/          # useVoiceRecorder, useTextToSpeech
│   ├── screens/        # LoginScreen, VoiceScreen
│   ├── services/       # CalendarService, SheetsService, DocsService, GeminiService
│   ├── store/          # Zustand global state
│   └── utils/          # env config, types, storage, Supabase client
├── database/           # Supabase schema SQL
├── assets/             # Icons and splash screen
├── app.config.js       # Expo dynamic configuration
└── .env                # Local secrets (gitignored)
```

---

## Security

- All secrets are stored in environment variables — never hardcoded
- Google OAuth handles authentication; no passwords are stored
- Supabase Row Level Security (RLS) ensures per-user data isolation

---

## Contributing

1. Fork the repository
2. Create a feature branch — `git checkout -b feature/your-feature`
3. Commit your changes
4. Open a pull request

---

## License

MIT
