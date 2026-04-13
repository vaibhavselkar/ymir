// Zustand global state
import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { GoogleUser } from '../auth/GoogleAuth';

export interface ActionLogEntry {
  id: string;
  timestamp: Date;
  toolUsed: string;
  summary: string;
  success: boolean;
}

interface AppState {
  // State
  user: GoogleUser | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  isGuest: boolean;
  voiceStatus: 'idle' | 'listening' | 'processing' | 'speaking' | 'error';
  transcript: string;
  aiReply: string;
  actionLog: ActionLogEntry[];

  // Actions
  setUser: (user: GoogleUser | null, accessToken: string | null) => void;
  setGuest: () => void;
  clearUser: () => void;
  setVoiceStatus: (status: AppState['voiceStatus']) => void;
  setTranscript: (text: string) => void;
  setAiReply: (text: string) => void;
  addActionLogEntry: (entry: Omit<ActionLogEntry, 'id' | 'timestamp'>) => void;
  clearActionLog: () => void;
}

export const useAppStore = create<AppState>((set, get) => ({
  // Initial state
  user: null,
  accessToken: null,
  isAuthenticated: false,
  isGuest: false,
  voiceStatus: 'idle',
  transcript: '',
  aiReply: '',
  actionLog: [],

  // Actions
  setGuest: () => {
    set({ isGuest: true, isAuthenticated: false, user: null, accessToken: null });
  },

  setUser: (user, accessToken) => {
    set({
      user,
      accessToken,
      isAuthenticated: !!user && !!accessToken,
    });
    // Persist user and accessToken
    if (user && accessToken) {
      AsyncStorage.setItem('user', JSON.stringify(user));
      AsyncStorage.setItem('accessToken', accessToken);
    } else {
      AsyncStorage.removeItem('user');
      AsyncStorage.removeItem('accessToken');
    }
  },

  clearUser: () => {
    set({
      user: null,
      accessToken: null,
      isAuthenticated: false,
      isGuest: false,
      voiceStatus: 'idle',
      transcript: '',
      aiReply: '',
    });
    AsyncStorage.removeItem('user');
    AsyncStorage.removeItem('accessToken');
  },

  setVoiceStatus: (status) => {
    set({ voiceStatus: status });
  },

  setTranscript: (text) => {
    set({ transcript: text });
  },

  setAiReply: (text) => {
    set({ aiReply: text });
  },

  addActionLogEntry: (entry) => {
    const currentLog = get().actionLog;
    const newEntry: ActionLogEntry = {
      ...entry,
      id: Date.now().toString(),
      timestamp: new Date(),
    };
    
    const updatedLog = [newEntry, ...currentLog].slice(0, 20); // Keep only last 20 entries
    
    set({ actionLog: updatedLog });
  },

  clearActionLog: () => {
    set({ actionLog: [] });
  },
}));
