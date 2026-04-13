// expo-av recording logic
import { useState, useRef, useCallback } from 'react';
import { Audio } from 'expo-av';
import { Alert, Platform } from 'react-native';
import { startWebSpeechRecognition, stopWebSpeechRecognition } from '../utils/speechUtils';

export const useVoiceRecorder = () => {
  const [isRecording, setIsRecording] = useState(false);
  const [recording, setRecording] = useState<Audio.Recording | null>(null);
  const [permissionStatus, setPermissionStatus] = useState<Audio.PermissionStatus | null>(null);

  const recordingRef = useRef<Audio.Recording | null>(null);

  const requestPermissions = useCallback(async () => {
    try {
      const { status } = await Audio.requestPermissionsAsync();
      setPermissionStatus(status);
      
      if (status !== Audio.PermissionStatus.GRANTED) {
        Alert.alert(
          'Microphone Permission Required',
          'Please grant microphone permission to use the voice assistant.',
          [{ text: 'OK' }]
        );
        return false;
      }
      return true;
    } catch (error) {
      console.error('Error requesting microphone permission:', error);
      return false;
    }
  }, []);

  const startRecording = useCallback(async () => {
    try {
      // On web, use the browser's built-in Web Speech API
      if (Platform.OS === 'web') {
        startWebSpeechRecognition();
        setIsRecording(true);
        return 'web-speech';
      }

      // Clean up any leftover recording from a previous session
      if (recordingRef.current) {
        try {
          await recordingRef.current.stopAndUnloadAsync();
        } catch {}
        recordingRef.current = null;
        setRecording(null);
        setIsRecording(false);
      }

      if (permissionStatus !== Audio.PermissionStatus.GRANTED) {
        const hasPermission = await requestPermissions();
        if (!hasPermission) {
          return null;
        }
      }

      await Audio.setAudioModeAsync({
        allowsRecordingIOS: true,
        playsInSilentModeIOS: true,
        staysActiveInBackground: false,
        shouldDuckAndroid: true,
        playThroughEarpieceAndroid: false,
      });

      const { recording } = await Audio.Recording.createAsync({
        android: {
          extension: '.m4a',
          outputFormat: Audio.AndroidOutputFormat.MPEG_4,
          audioEncoder: Audio.AndroidAudioEncoder.AAC,
          sampleRate: 44100,
          numberOfChannels: 2,
          bitRate: 128000,
        },
        ios: {
          extension: '.m4a',
          outputFormat: Audio.IOSOutputFormat.MPEG4AAC,
          audioQuality: Audio.IOSAudioQuality.MAX,
          sampleRate: 44100,
          numberOfChannels: 2,
          bitRate: 128000,
          linearPCMBitDepth: 16,
          linearPCMIsBigEndian: false,
          linearPCMIsFloat: false,
        },
        web: {
          mimeType: 'audio/webm',
          bitsPerSecond: 128000,
        },
      });

      recordingRef.current = recording;
      setRecording(recording);
      setIsRecording(true);

      // Auto-stop after 8 seconds
      setTimeout(async () => {
        if (isRecording) {
          await stopRecording();
        }
      }, 8000);

      return recording;
    } catch (error) {
      console.error('Failed to start recording:', error);
      Alert.alert('Recording Error', 'Failed to start recording. Please try again.');
      return null;
    }
  }, [permissionStatus, requestPermissions, isRecording]);

  const stopRecording = useCallback(async () => {
    try {
      // On web, stop Web Speech API and return transcript as URI
      if (Platform.OS === 'web') {
        setIsRecording(false);
        const transcript = await stopWebSpeechRecognition();
        return transcript ? `web-speech://${encodeURIComponent(transcript)}` : null;
      }

      if (!recordingRef.current) {
        return null;
      }

      setIsRecording(false);
      await recordingRef.current.stopAndUnloadAsync();

      const uri = recordingRef.current.getURI();
      setRecording(null);
      recordingRef.current = null;

      return uri;
    } catch (error) {
      console.error('Failed to stop recording:', error);
      Alert.alert('Recording Error', 'Failed to stop recording. Please try again.');
      return null;
    }
  }, []);

  const resetRecording = useCallback(() => {
    if (recordingRef.current) {
      recordingRef.current.stopAndUnloadAsync().catch(console.error);
      recordingRef.current = null;
    }
    setRecording(null);
    setIsRecording(false);
  }, []);

  return {
    isRecording,
    recording,
    permissionStatus,
    requestPermissions,
    startRecording,
    stopRecording,
    resetRecording,
  };
};