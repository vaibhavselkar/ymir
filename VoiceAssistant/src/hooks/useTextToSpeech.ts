// expo-speech (native) + ElevenLabs / Web Speech API (web)
import { useCallback, useEffect, useState } from 'react';
import { Platform } from 'react-native';
import * as Speech from 'expo-speech';
import { ELEVENLABS_API_KEY } from '../utils/env';

export type VoiceOption = { id: string; name: string; language: string };

let selectedVoiceId: string | null = null;

export const setSelectedVoice = (id: string) => { selectedVoiceId = id; };
export const getSelectedVoice = () => selectedVoiceId;

const getSynth = (): any | null => (globalThis as any).speechSynthesis ?? null;

// ElevenLabs voices
export const ELEVENLABS_VOICES: VoiceOption[] = [
  { id: '21m00Tcm4TlvDq8ikWAM', name: 'Rachel (warm & natural)', language: 'en-US' },
  { id: 'EXAVITQu4vr4xnSDxMaL', name: 'Bella (soft & gentle)', language: 'en-US' },
  { id: 'MF3mGyEYCl7XYWbV9V6O', name: 'Elli (young & clear)', language: 'en-US' },
  { id: 'AZnzlk1XvdvUeBnXmlld', name: 'Domi (confident female)', language: 'en-US' },
];

const DEFAULT_ELEVENLABS_VOICE = '21m00Tcm4TlvDq8ikWAM'; // Rachel
let currentAudio: any = null;

const speakElevenLabs = async (text: string, onDone?: () => void): Promise<boolean> => {
  if (!ELEVENLABS_API_KEY) return false;
  const voiceId = selectedVoiceId || DEFAULT_ELEVENLABS_VOICE;
  try {
    const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`, {
      method: 'POST',
      headers: { 'xi-api-key': ELEVENLABS_API_KEY, 'Content-Type': 'application/json', Accept: 'audio/mpeg' },
      body: JSON.stringify({ text, model_id: 'eleven_monolingual_v1', voice_settings: { stability: 0.5, similarity_boost: 0.8 } }),
    });
    if (!res.ok) { console.error('ElevenLabs error:', res.status); return false; }
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    if (currentAudio) { currentAudio.pause(); currentAudio = null; }
    const audio = new (globalThis as any).Audio(url);
    currentAudio = audio;
    audio.onended = () => { URL.revokeObjectURL(url); currentAudio = null; onDone?.(); };
    audio.onerror = () => { URL.revokeObjectURL(url); currentAudio = null; onDone?.(); };
    audio.play();
    return true;
  } catch (err) { console.error('ElevenLabs TTS failed:', err); return false; }
};

const FEMININE_NAMES = [
  'Google US English', 'Samantha', 'Moira', 'Tessa', 'Fiona','Microsoft Zira', 'Victoria', 'Allison', 'Susan', 'Zoe', 'Ava', 'Kate',
];

export const initDefaultVoice = () => {
  if (ELEVENLABS_API_KEY) { selectedVoiceId = DEFAULT_ELEVENLABS_VOICE; return; }
  const synth = getSynth();
  if (!synth) return;
  const voices: any[] = synth.getVoices();
  if (!voices.length) return;
  for (const pref of FEMININE_NAMES) {
    const match = voices.find((v: any) => v.name.includes(pref) && v.lang.startsWith('en'));
    if (match) { selectedVoiceId = match.voiceURI || match.name; return; }
  }
  const byKeyword = voices.find((v: any) => v.lang.startsWith('en') && /female|woman/i.test(v.name));
  if (byKeyword) { selectedVoiceId = byKeyword.voiceURI || byKeyword.name; return; }
  const first = voices.find((v: any) => v.lang.startsWith('en'));
  if (first) selectedVoiceId = first.voiceURI || first.name;
};

const speakWeb = (text: string, onDone?: () => void) => {
  const synth = getSynth();
  if (!synth) { onDone?.(); return; }
  synth.cancel();
  const utter = new (globalThis as any).SpeechSynthesisUtterance(text);
  utter.lang = 'en-IN';
  utter.rate = 0.85;
  utter.pitch = 1.23;
  if (selectedVoiceId) {
    const voices: any[] = synth.getVoices();
    const voice = voices.find((v: any) => v.voiceURI === selectedVoiceId || v.name === selectedVoiceId);
    if (voice) utter.voice = voice;
  }
  utter.onend = () => onDone?.();
  utter.onerror = () => onDone?.();
  synth.speak(utter);
};

export const useTextToSpeech = () => {
  const speak = useCallback((text: string, onDone?: () => void) => {
    if (Platform.OS === 'web') {
      speakElevenLabs(text, onDone).then(used => { if (!used) speakWeb(text, onDone); });
    } else {
      try {
        const options: Speech.SpeechOptions = {
          language: 'en-US', rate: 0.95, pitch: 1.1,
          onDone: () => onDone?.(), onError: () => onDone?.(),
        };
        if (selectedVoiceId) options.voice = selectedVoiceId;
        Speech.speak(text, options);
      } catch { onDone?.(); }
    }
  }, []);

  const stop = useCallback(() => {
    if (Platform.OS === 'web') {
      if (currentAudio) { currentAudio.pause(); currentAudio = null; }
      getSynth()?.cancel();
    } else {
      try { Speech.stop(); } catch {}
    }
  }, []);

  return { speak, stop };
};

export const useAvailableVoices = () => {
  const [voices, setVoices] = useState<VoiceOption[]>([]);

  useEffect(() => {
    if (ELEVENLABS_API_KEY) {
      setVoices(ELEVENLABS_VOICES);
      if (!selectedVoiceId) selectedVoiceId = DEFAULT_ELEVENLABS_VOICE;
      return;
    }
    const load = () => {
      const synth = getSynth();
      if (!synth) return;
      const raw: any[] = synth.getVoices();
      const english = raw.filter((v: any) => v.lang.startsWith('en')).map((v: any) => ({ id: v.voiceURI || v.name, name: v.name, language: v.lang }));
      if (english.length > 0) { setVoices(english); if (!selectedVoiceId) initDefaultVoice(); }
    };
    load();
    const synth = getSynth();
    if (synth) synth.onvoiceschanged = load;
  }, []);

  return voices;
};
