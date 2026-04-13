// Speech-to-text utilities
import { Platform } from 'react-native';

let webRecognition: any = null;
let webSpeechPromise: Promise<string> | null = null;

// Start recognition and hold the promise — does NOT wait for result yet
export const startWebSpeechRecognition = (): void => {
  const w = globalThis as any;
  const SpeechRecognition = w.SpeechRecognition || w.webkitSpeechRecognition;

  if (!SpeechRecognition) {
    webSpeechPromise = Promise.reject(new Error('Web Speech API not supported. Try Chrome or Edge.'));
    return;
  }

  if (webRecognition) {
    try { webRecognition.abort(); } catch {}
    webRecognition = null;
  }

  webSpeechPromise = new Promise<string>((resolve, reject) => {
    webRecognition = new SpeechRecognition();
    webRecognition.lang = 'en-US';
    webRecognition.interimResults = false;
    webRecognition.maxAlternatives = 1;
    webRecognition.continuous = false;

    let transcript: string | null = null;
    let settled = false;

    const settle = (fn: () => void) => {
      if (!settled) { settled = true; fn(); }
    };

    webRecognition.onresult = (event: any) => {
      transcript = event.results[0][0].transcript;
    };

    webRecognition.onerror = (event: any) => {
      settle(() => reject(new Error(`Speech error: ${event.error}`)));
    };

    webRecognition.onend = () => {
      if (transcript) {
        settle(() => resolve(transcript!));
      } else {
        settle(() => reject(new Error('No speech detected — please try again')));
      }
    };

    webRecognition.start();
  });
};

// Wait for recognition to finish naturally (browser detects silence)
export const stopWebSpeechRecognition = async (): Promise<string | null> => {
  try {
    const transcript = await webSpeechPromise;
    webSpeechPromise = null;
    webRecognition = null;
    return transcript;
  } catch (e) {
    console.warn('Speech recognition:', e);
    webSpeechPromise = null;
    webRecognition = null;
    return null;
  }
};

// ─── Always-on wake-word listener ───────────────────────────────────────────

type WakeWordCallback = (transcript: string) => void;

let wakeRecognition: any = null;
let wakeWordActive = false;
let wakeCallback: WakeWordCallback | null = null;

// Variations Chrome might transcribe "Aria" as
const WAKE_VARIANTS = ['ymir', 'emir', 'imir', 'ymir', 'hey ymir', 'hi ymir'];

const containsWakeWord = (text: string): boolean => {
  const lower = text.toLowerCase().trim();
  return WAKE_VARIANTS.some(w => lower.includes(w));
};

const stripWakeWord = (text: string): string => {
  let result = text;
  for (const w of WAKE_VARIANTS) {
    result = result.replace(new RegExp(w, 'i'), '').trim();
  }
  return result;
};

/**
 * Uses continuous=true so the mic never goes silent between restarts.
 * Each final result is checked for the wake word. If found, the rest of the
 * utterance (or the next utterance) is fired as the command.
 */
export const startWakeWordListener = (onWake: WakeWordCallback): void => {
  if (wakeWordActive) return;
  const w = globalThis as any;
  const SpeechRecognition = w.SpeechRecognition || w.webkitSpeechRecognition;
  if (!SpeechRecognition) { console.warn('Web Speech API not supported'); return; }

  wakeWordActive = true;
  wakeCallback = onWake;

  let pendingWake = false; // true = wake detected, waiting for command utterance

  const start = () => {
    if (!wakeWordActive) return;

    wakeRecognition = new SpeechRecognition();
    wakeRecognition.lang = 'en-US';
    wakeRecognition.continuous = true;       // keep mic open
    wakeRecognition.interimResults = false;
    wakeRecognition.maxAlternatives = 3;     // more alternatives = better wake detection

    wakeRecognition.onresult = (event: any) => {
      // Process only the newest final result
      const results = event.results;
      const last = results[results.length - 1];
      if (!last.isFinal) return;

      // Collect all alternatives for better matching
      let bestText = '';
      for (let i = 0; i < last.length; i++) {
        const alt = last[i].transcript || '';
        if (!bestText) bestText = alt;
        if (containsWakeWord(alt)) { bestText = alt; break; }
      }

      const lower = bestText.toLowerCase().trim();
      console.log('[WakeWord] heard:', bestText);

      if (pendingWake) {
        // This utterance is the command after wake word
        pendingWake = false;
        if (bestText.trim()) wakeCallback?.(bestText.trim());
      } else if (containsWakeWord(lower)) {
        const command = stripWakeWord(bestText).trim();
        if (command) {
          wakeCallback?.(command);
        } else {
          // Wake word only — next utterance is the command
          pendingWake = true;
        }
      }
    };

    wakeRecognition.onerror = (e: any) => {
      if (e.error === 'aborted') return;
      if (e.error === 'not-allowed') {
        console.error('[WakeWord] Microphone permission denied');
        wakeWordActive = false;
        return;
      }
      // no-speech and network errors — just restart
      setTimeout(start, 500);
    };

    wakeRecognition.onend = () => {
      // continuous=true should prevent this, but Chrome sometimes ends anyway
      if (wakeWordActive) setTimeout(start, 200);
    };

    try {
      wakeRecognition.start();
      console.log('[WakeWord] Listening for "Ymir"...');
    } catch (e) {
      setTimeout(start, 500);
    }
  };

  start();
};

export const stopWakeWordListener = (): void => {
  wakeWordActive = false;
  wakeCallback = null;
  if (wakeRecognition) {
    try { wakeRecognition.stop(); } catch {}
    try { wakeRecognition.abort(); } catch {}
    wakeRecognition = null;
  }
};

export const transcribeAudio = async (audioUri: string): Promise<string> => {
  // On web, transcript is encoded in the URI by useVoiceRecorder
  if (Platform.OS === 'web') {
    if (audioUri.startsWith('web-speech://')) {
      const text = decodeURIComponent(audioUri.replace('web-speech://', ''));
      if (!text) throw new Error('No speech detected — please try again');
      return text;
    }
    throw new Error('No speech detected — please try again');
  }

  // Native: Google Cloud Speech-to-Text
  const audioResponse = await fetch(audioUri);
  const audioBlob = await audioResponse.blob();
  const base64Audio = await blobToBase64(audioBlob);

  const response = await fetch('https://speech.googleapis.com/v1/speech:recognize', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      config: { encoding: 'MP4', sampleRateHertz: 44100, languageCode: 'en-US' },
      audio: { content: base64Audio },
    }),
  });

  if (!response.ok) throw new Error(`Speech-to-Text API error: ${response.status}`);
  const data = await response.json();
  if (data.results?.length > 0) return data.results[0].alternatives[0].transcript;
  throw new Error('No transcription result');
};

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve((reader.result as string).split(',')[1]);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}
