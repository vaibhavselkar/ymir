// Main talking interface — wake-word + mic button
import React, { useEffect, useCallback, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Alert,
  Platform,
  TouchableOpacity,
} from 'react-native';
import { useAppStore } from '../store/useAppStore';
import { useGoogleAuth } from '../auth/useGoogleAuth';
import { useTextToSpeech, useAvailableVoices, setSelectedVoice, getSelectedVoice } from '../hooks/useTextToSpeech';
import { geminiService } from '../services/GeminiService';
import {
  startWakeWordListener,
  stopWakeWordListener,
  startWebSpeechRecognition,
  stopWebSpeechRecognition,
} from '../utils/speechUtils';
import StatusOrb from '../components/StatusOrb';
import ActionLog from '../components/ActionLog';

const VoiceScreen: React.FC = () => {
  const {
    user,
    accessToken,
    isAuthenticated,
    isGuest,
    voiceStatus,
    setVoiceStatus,
    setTranscript,
    setAiReply,
    addActionLogEntry,
  } = useAppStore();

  const isProcessingRef = useRef(false);
  const isListeningRef = useRef(false);
  const listenerActivatedRef = useRef(false); // ref so processTranscript never goes stale
  const micTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [listenerActivated, setListenerActivated] = React.useState(false);
  const [isListening, setIsListening] = React.useState(false);
  const [showVoicePicker, setShowVoicePicker] = React.useState(false);
  const [currentVoice, setCurrentVoice] = React.useState(getSelectedVoice() || '');
  const availableVoices = useAvailableVoices();

  const { signOut } = useGoogleAuth();
  const { speak, stop: stopSpeech } = useTextToSpeech();

  const processTranscript = useCallback(async (transcript: string) => {
    if (isProcessingRef.current) return;
    isProcessingRef.current = true;

    setTranscript(transcript);
    setVoiceStatus('processing');
    stopWakeWordListener();

    const restartWake = () => {
      if (Platform.OS === 'web' && listenerActivatedRef.current) {
        // eslint-disable-next-line @typescript-eslint/no-use-before-define
        startWakeWordListener(processTranscriptRef.current);
      }
    };

    try {
      const response = await geminiService.sendMessage(transcript, accessToken);
      setAiReply(response.spokenText);
      setVoiceStatus('speaking');
      speak(response.spokenText, () => {
        setVoiceStatus('idle');
        isProcessingRef.current = false;
        restartWake();
      });
      if (response.toolUsed) {
        addActionLogEntry({
          toolUsed: response.toolUsed,
          summary: response.actionTaken || 'Action completed',
          success: true,
        });
      }
    } catch (error: any) {
      console.error('Processing error:', error);
      const errMsg = error?.message?.includes('429')
        ? "I'm a bit busy right now. Please wait a moment and try again."
        : "I'm sorry, I ran into a small issue. Could you try that again?";
      setVoiceStatus('error');
      setAiReply(errMsg);
      speak(errMsg, () => {
        setVoiceStatus('idle');
        isProcessingRef.current = false;
        restartWake();
      });
    }
  }, [accessToken, speak, setTranscript, setAiReply, setVoiceStatus, addActionLogEntry]);

  // Keep a stable ref so wake listener always calls the latest version
  const processTranscriptRef = useRef(processTranscript);
  useEffect(() => { processTranscriptRef.current = processTranscript; }, [processTranscript]);

  // Greet on mount
  useEffect(() => {
    const name = isGuest ? 'there' : (user?.name?.split(' ')[0] || 'there');
    const greeting = `Hi ${name}! I'm Ymir. Tap the mic or say "Ymir" to talk to me.`;
    setAiReply(greeting);
    setVoiceStatus('speaking');
    speak(greeting, () => setVoiceStatus('idle'));

    return () => { stopWakeWordListener(); };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleInterrupt = useCallback(() => {
    stopSpeech();
    setVoiceStatus('idle');
    isProcessingRef.current = false;
    if (Platform.OS === 'web' && listenerActivatedRef.current) startWakeWordListener(processTranscriptRef.current);
  }, [stopSpeech, setVoiceStatus]);

  // Activate wake-word listener (requires user gesture for Chrome)
  const activateWakeWord = useCallback(() => {
    if (listenerActivatedRef.current) return;
    listenerActivatedRef.current = true;
    setListenerActivated(true);
    if (Platform.OS === 'web') startWakeWordListener(processTranscriptRef.current);
  }, []);

  // Mic button — tap to speak directly without saying "Ymir"
  const handleMicPress = useCallback(async () => {
    // Activate wake word on first interaction
    if (!listenerActivatedRef.current) {
      listenerActivatedRef.current = true;
      setListenerActivated(true);
    }

    // If Ymir is speaking, interrupt her
    if (voiceStatus === 'speaking') {
      handleInterrupt();
      return;
    }

    // If already listening via button, stop and process immediately
    if (isListeningRef.current) {
      isListeningRef.current = false;
      setIsListening(false);
      if (micTimeoutRef.current) { clearTimeout(micTimeoutRef.current); micTimeoutRef.current = null; }
      setVoiceStatus('processing');
      const transcript = await stopWebSpeechRecognition();
      if (transcript) {
        processTranscriptRef.current(transcript);
      } else {
        setVoiceStatus('idle');
        if (Platform.OS === 'web') startWakeWordListener(processTranscriptRef.current);
      }
      return;
    }

    // Start listening
    if (isProcessingRef.current) return;
    stopWakeWordListener();
    isListeningRef.current = true;
    setIsListening(true);
    setVoiceStatus('listening');
    setTranscript('');
    startWebSpeechRecognition();

    // Auto-stop after 8 s if browser doesn't fire onend earlier
    micTimeoutRef.current = setTimeout(async () => {
      if (!isListeningRef.current) return;
      isListeningRef.current = false;
      setIsListening(false);
      micTimeoutRef.current = null;
      setVoiceStatus('processing');
      const transcript = await stopWebSpeechRecognition();
      if (transcript) {
        processTranscriptRef.current(transcript);
      } else {
        setVoiceStatus('idle');
        if (Platform.OS === 'web') startWakeWordListener(processTranscriptRef.current);
      }
    }, 8000);
  }, [voiceStatus, handleInterrupt, setTranscript, setVoiceStatus]);

  const handleSignOut = useCallback(async () => {
    try {
      stopWakeWordListener();
      await signOut();
    } catch (error) {
      Alert.alert('Sign Out Error', 'Failed to sign out. Please try again.');
    }
  }, [signOut]);

  if (!isAuthenticated && !isGuest) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>Authentication required</Text>
        <Text style={styles.errorSubtext}>Please sign in to use the voice assistant.</Text>
      </View>
    );
  }

  const micLabel = isListening ? '⏹ Stop' : voiceStatus === 'speaking' ? '⏹ Stop' : '🎤 Speak';
  const micColor = isListening ? '#EF4444' : voiceStatus === 'speaking' ? '#EF4444' : '#3B82F6';

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Ymir</Text>
        <View style={styles.headerRight}>
          <View style={styles.userAvatar}>
            <Text style={styles.userInitial}>
              {isGuest ? 'G' : user?.name.charAt(0).toUpperCase()}
            </Text>
          </View>
          <Text style={styles.userName}>{isGuest ? 'Guest' : user?.name}</Text>
          <TouchableOpacity onPress={() => setShowVoicePicker(v => !v)} style={{ marginRight: 12 }}>
            <Text style={styles.voicePickerBtn}>🔊</Text>
          </TouchableOpacity>
          <Text style={styles.signOutButton} onPress={handleSignOut}>
            {isGuest ? 'Sign In' : 'Sign Out'}
          </Text>
        </View>
      </View>

      {/* Voice Picker Dropdown */}
      {showVoicePicker && (
        <ScrollView style={styles.voiceDropdown} nestedScrollEnabled>
          {availableVoices.map(v => (
            <TouchableOpacity
              key={v.id}
              style={[styles.voiceOption, currentVoice === v.id && styles.voiceOptionActive]}
              onPress={() => {
                setSelectedVoice(v.id);
                setCurrentVoice(v.id);
                setShowVoicePicker(false);
              }}
            >
              <Text style={[styles.voiceOptionText, currentVoice === v.id && styles.voiceOptionTextActive]}>
                {v.name} ({v.language})
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      )}

      {/* Main Content */}
      <ScrollView style={styles.content} contentContainerStyle={styles.contentContainer}>

        {/* Status Orb */}
        <TouchableOpacity activeOpacity={0.8} onPress={voiceStatus === 'speaking' ? handleInterrupt : activateWakeWord}>
          <StatusOrb status={voiceStatus} />
        </TouchableOpacity>

        {/* Wake-word hint */}
        <Text style={styles.wakeHint}>
          {isListening
            ? '🔴 Listening... tap Stop when done'
            : voiceStatus === 'speaking'
            ? 'Tap orb or button to stop'
            : voiceStatus === 'processing'
            ? 'Thinking...'
            : listenerActivated
            ? 'Say "Ymir" or tap the mic'
            : 'Tap mic to start'}
        </Text>

        {/* Mic Button */}
        <TouchableOpacity style={[styles.micButton, { backgroundColor: micColor }]} onPress={handleMicPress} activeOpacity={0.8}>
          <Text style={styles.micButtonText}>{micLabel}</Text>
        </TouchableOpacity>

        {/* Conversation Bubbles */}
        <View style={styles.bubbleContainer}>
          {!!useAppStore.getState().transcript && (
            <View style={styles.userBubble}>
              <Text style={styles.userBubbleText}>{useAppStore.getState().transcript}</Text>
            </View>
          )}
          {!!useAppStore.getState().aiReply && (
            <View style={styles.aiBubble}>
              <Text style={styles.aiBubbleText}>{useAppStore.getState().aiReply}</Text>
            </View>
          )}
        </View>

        {/* Action Log */}
        <ActionLog entries={useAppStore.getState().actionLog} />
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFFFFF' },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
    backgroundColor: '#FFFFFF',
  },
  headerTitle: { fontSize: 24, fontWeight: 'bold', color: '#1F2937' },
  headerRight: { flexDirection: 'row', alignItems: 'center' },
  userAvatar: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: '#3B82F6', justifyContent: 'center', alignItems: 'center', marginRight: 12,
  },
  userInitial: { fontSize: 18, fontWeight: 'bold', color: '#FFFFFF' },
  userName: { fontSize: 16, color: '#374151', marginRight: 16 },
  signOutButton: { fontSize: 14, color: '#3B82F6', fontWeight: '600' },
  content: { flex: 1 },
  contentContainer: { padding: 24, paddingBottom: 40, alignItems: 'center' },
  wakeHint: { marginTop: 12, marginBottom: 24, fontSize: 15, color: '#9CA3AF', letterSpacing: 0.3, textAlign: 'center' },
  micButton: {
    paddingVertical: 16,
    paddingHorizontal: 48,
    borderRadius: 50,
    marginBottom: 28,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 3,
  },
  micButtonText: { color: '#FFFFFF', fontSize: 18, fontWeight: '700', textAlign: 'center' },
  bubbleContainer: { width: '100%', marginBottom: 16 },
  userBubble: {
    backgroundColor: '#3B82F6', borderRadius: 20,
    paddingVertical: 12, paddingHorizontal: 16,
    alignSelf: 'flex-end', marginBottom: 12, maxWidth: '80%',
  },
  userBubbleText: { color: '#FFFFFF', fontSize: 16, lineHeight: 22 },
  aiBubble: {
    backgroundColor: '#E6F4FE', borderRadius: 20,
    paddingVertical: 12, paddingHorizontal: 16,
    alignSelf: 'flex-start', marginBottom: 12, maxWidth: '80%',
  },
  aiBubbleText: { color: '#1F2937', fontSize: 16, lineHeight: 22 },
  errorText: { fontSize: 24, fontWeight: 'bold', color: '#EF4444', textAlign: 'center', marginTop: 100 },
  errorSubtext: { fontSize: 16, color: '#6B7280', textAlign: 'center', marginTop: 8 },
  voicePickerBtn: { fontSize: 20 },
  voiceDropdown: { maxHeight: 200, backgroundColor: '#FFFFFF', borderBottomWidth: 1, borderBottomColor: '#E5E7EB' },
  voiceOption: { paddingHorizontal: 20, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: '#F3F4F6' },
  voiceOptionActive: { backgroundColor: '#EFF6FF' },
  voiceOptionText: { fontSize: 14, color: '#374151' },
  voiceOptionTextActive: { color: '#3B82F6', fontWeight: '600' },
});

export default VoiceScreen;
