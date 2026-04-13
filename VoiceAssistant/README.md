# Aria Voice Assistant

A cross-platform voice assistant built with React Native and Expo that helps you manage Google Calendar, Sheets, and Docs using natural voice commands.

## Features

- **Voice Commands**: Natural language interface for managing your Google Workspace
- **Calendar Management**: Create and manage events with voice commands
- **Spreadsheet Updates**: Add data to Google Sheets using voice
- **Document Creation**: Create Google Docs with voice input
- **Google Authentication**: Secure sign-in with Google OAuth
- **AI-Powered**: Uses Google Gemini with function calling for intelligent responses
- **Cross-Platform**: Works on iOS, Android, and web

## Tech Stack

- **Frontend**: React Native with Expo
- **State Management**: Zustand
- **Navigation**: React Navigation
- **AI**: Google Gemini API with function calling
- **Voice**: Expo Speech and Audio for text-to-speech and speech-to-text
- **Authentication**: Google OAuth with Expo Google Authentication
- **Database**: Supabase for user preferences and usage statistics
- **Google APIs**: Calendar, Sheets, and Docs APIs

## Installation

### Prerequisites

- Node.js (v18 or higher)
- Expo CLI
- Google Cloud project with enabled APIs
- Supabase project

### Setup

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd VoiceAssistant
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment Configuration**
   
   Copy `.env.example` to `.env` and fill in your credentials:
   ```bash
   cp .env.example .env
   ```

   Required environment variables:
   ```
   GEMINI_API_KEY=your_gemini_api_key
   GOOGLE_CLIENT_ID=your_google_client_id
   GOOGLE_ANDROID_CLIENT_ID=your_android_client_id
   GOOGLE_IOS_CLIENT_ID=your_ios_client_id
   SUPABASE_URL=your_supabase_url
   SUPABASE_ANON_KEY=your_supabase_anon_key
   ```

4. **Database Setup**
   
   Run the SQL schema in your Supabase database:
   ```sql
   -- Execute the contents of database/schema.sql in your Supabase SQL editor
   ```

5. **Google Cloud Setup**
   
   - Enable the following APIs in your Google Cloud Console:
     - Google Calendar API
     - Google Sheets API
     - Google Docs API
     - Google Speech-to-Text API (optional, for production)
   
   - Create OAuth 2.0 credentials for your application
   - Add the redirect URIs for your platforms

## Usage

### Development

```bash
# Start the development server
npm run start

# Run on iOS simulator
npm run ios

# Run on Android emulator
npm run android

# Run on web
npm run web
```

### Voice Commands

The assistant supports natural language commands such as:

- "Create a meeting tomorrow at 3pm called team sync"
- "Add John Doe's contact to my spreadsheet"
- "Create a document about project requirements"
- "What's on my calendar for next week?"

## Project Structure

```
VoiceAssistant/
├── src/
│   ├── auth/              # Google authentication
│   ├── components/        # Reusable UI components
│   ├── hooks/            # Custom React hooks
│   ├── screens/          # Main application screens
│   ├── services/         # API service classes
│   ├── store/            # Zustand state management
│   ├── utils/            # Utility functions and types
│   └── utils/
├── database/             # Database schema
├── assets/               # Static assets
├── .env                  # Environment variables
└── app.json             # Expo configuration
```

## API Integration

### Google APIs

The application integrates with the following Google APIs:

1. **Google Calendar API**: For creating and managing calendar events
2. **Google Sheets API**: For appending data to spreadsheets
3. **Google Docs API**: For creating documents
4. **Google Speech-to-Text API**: For converting speech to text (optional)

### Gemini AI

The application uses Google Gemini with function calling to:
- Understand user intent from natural language
- Generate appropriate responses
- Determine which Google API to call
- Format responses for speech synthesis

## Security

- All API keys are stored in environment variables
- Google OAuth provides secure authentication
- Supabase Row Level Security (RLS) ensures data isolation
- HTTPS is used for all API communications

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License.

## Support

For support and questions:
- Check the [Issues](https://github.com/your-repo/aria-voice-assistant/issues) section
- Create a new issue for bugs or feature requests
- Join our Discord community (link to be added)

## Contributing

We welcome contributions! Please see our [Contributing Guide](CONTRIBUTING.md) for details.

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.