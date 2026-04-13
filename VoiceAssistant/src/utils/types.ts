// Shared TypeScript types
export interface GoogleUser {
  id: string;
  email: string;
  name: string;
  picture: string;
}

export interface GeminiResponse {
  spokenText: string;
  actionTaken?: string;
  toolUsed?: string;
}

export interface ActionLogEntry {
  id: string;
  timestamp: Date;
  toolUsed: string;
  summary: string;
  success: boolean;
}

export interface CreateEventParams {
  title: string;
  startTime: string;
  endTime: string;
  description?: string;
  attendees?: string[];
}

export interface CalendarEvent {
  eventId: string;
  htmlLink: string;
  summary: string;
}

export interface AppendRowsParams {
  spreadsheetId: string;
  sheetName: string;
  rowData: string[][];
}

export interface AppendRowsResult {
  updatedRange: string;
  updatedRows: number;
}

export interface CreateDocParams {
  title: string;
  content: string;
  folderId?: string;
}

export interface Document {
  docId: string;
  title: string;
  docUrl: string;
}

export interface AppState {
  user: GoogleUser | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  voiceStatus: 'idle' | 'listening' | 'processing' | 'speaking' | 'error';
  transcript: string;
  aiReply: string;
  actionLog: ActionLogEntry[];

  setUser: (user: GoogleUser | null, accessToken: string | null) => void;
  clearUser: () => void;
  setVoiceStatus: (status: AppState['voiceStatus']) => void;
  setTranscript: (text: string) => void;
  setAiReply: (text: string) => void;
  addActionLogEntry: (entry: Omit<ActionLogEntry, 'id' | 'timestamp'>) => void;
  clearActionLog: () => void;
}