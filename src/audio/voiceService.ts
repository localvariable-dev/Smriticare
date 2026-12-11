import type { LanguageCode } from '../types/smriti';

const LANG_LOCALE_MAP: Record<LanguageCode, string[]> = {
  en: ['en-IN', 'en-GB', 'en-US', 'en'],
  hi: ['hi-IN', 'hi'],
  mr: ['mr-IN', 'mr', 'hi-IN'],
};

let currentAudio: HTMLAudioElement | null = null;

export function stopAllVoice(): void {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // ignore
    }
  }
  if (currentAudio) {
    try {
      currentAudio.pause();
      currentAudio.currentTime = 0;
    } catch {
      // ignore
    }
    currentAudio = null;
  }
}

function pickBestVoice(lang: LanguageCode): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;

  const preferred = LANG_LOCALE_MAP[lang];
  for (const tag of preferred) {
    const exact = voices.find((v) => v.lang.toLowerCase() === tag.toLowerCase());
    if (exact) return exact;
    const prefix = voices.find((v) =>
      v.lang.toLowerCase().startsWith(tag.toLowerCase().split('-')[0])
    );
    if (prefix) return prefix;
  }
  return null;
}

export interface SpeakOptions {
  text: string;
  lang: LanguageCode;
  enabled: boolean;
  customAudioDataUrl?: string;
  onStart?: () => void;
  onEnd?: () => void;
}

export function speakGentle({
  text,
  lang,
  enabled,
  customAudioDataUrl,
  onStart,
  onEnd,
}: SpeakOptions): void {
  stopAllVoice();
  if (!enabled) {
    onEnd?.();
    return;
  }

  // Prefer recorded real family voice prompt when caregiver recorded one
  if (customAudioDataUrl && typeof Audio !== 'undefined') {
    try {
      const audio = new Audio(customAudioDataUrl);
      currentAudio = audio;
      onStart?.();
      audio.onended = () => {
        currentAudio = null;
        onEnd?.();
      };
      audio.onerror = () => {
        currentAudio = null;
        speakWithSpeechSynthesis(text, lang, onStart, onEnd);
      };
      audio.play().catch(() => {
        currentAudio = null;
        speakWithSpeechSynthesis(text, lang, onStart, onEnd);
      });
      return;
    } catch {
      // fall through to TTS
    }
  }

  speakWithSpeechSynthesis(text, lang, onStart, onEnd);
}

function speakWithSpeechSynthesis(
  text: string,
  lang: LanguageCode,
  onStart?: () => void,
  onEnd?: () => void
): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    onStart?.();
    setTimeout(() => onEnd?.(), 1400);
    return;
  }

  try {
    const utter = new SpeechSynthesisUtterance(text);
    const voice = pickBestVoice(lang);
    if (voice) {
      utter.voice = voice;
      utter.lang = voice.lang;
    } else {
      utter.lang = LANG_LOCALE_MAP[lang][0];
    }
    utter.rate = 0.86; // calm, unhurried elder-friendly cadence
    utter.pitch = 1.0;
    utter.volume = 0.95;

    let ended = false;
    const finish = () => {
      if (!ended) {
        ended = true;
        onEnd?.();
      }
    };

    utter.onstart = () => onStart?.();
    utter.onend = finish;
    utter.onerror = finish;

    onStart?.();
    window.speechSynthesis.speak(utter);

    // Safety timer in headless or mute browsers where onend might not fire
    const approxMs = Math.min(9000, Math.max(1600, text.length * 62));
    setTimeout(finish, approxMs);
  } catch {
    onEnd?.();
  }
}

export function isVoiceRecognitionSupported(): boolean {
  if (typeof window === 'undefined') return false;
  const w = window as unknown as Record<string, unknown>;
  return Boolean(w.SpeechRecognition || w.webkitSpeechRecognition);
}

export function listenForSimpleIntent(
  lang: LanguageCode,
  onTranscript: (intent: 'yes' | 'no' | 'next' | 'repeat' | 'unknown', raw: string) => void,
  onError?: () => void
): () => void {
  if (typeof window === 'undefined') return () => undefined;
  const w = window as unknown as {
    SpeechRecognition?: new () => SpeechRecognitionLike;
    webkitSpeechRecognition?: new () => SpeechRecognitionLike;
  };
  const Ctor = w.SpeechRecognition || w.webkitSpeechRecognition;
  if (!Ctor) {
    onError?.();
    return () => undefined;
  }

  const rec = new Ctor();
  rec.lang = LANG_LOCALE_MAP[lang][0];
  rec.interimResults = false;
  rec.maxAlternatives = 2;

  rec.onresult = (event) => {
    const raw = event.results?.[0]?.[0]?.transcript?.toLowerCase().trim() ?? '';
    if (/(yes|yeah|ok|begin|start|ready|हाँ|हां|जी|शुरू|हो|होय|सुरू)/.test(raw)) {
      onTranscript('yes', raw);
    } else if (/(no|later|not now|नहीं|नाही|नको)/.test(raw)) {
      onTranscript('no', raw);
    } else if (/(next|ahead|continue|आगे|पुढे)/.test(raw)) {
      onTranscript('next', raw);
    } else if (/(repeat|again|listen|फिर|पुन्हा)/.test(raw)) {
      onTranscript('repeat', raw);
    } else {
      onTranscript('unknown', raw);
    }
  };
  rec.onerror = () => onError?.();

  try {
    rec.start();
  } catch {
    onError?.();
  }

  return () => {
    try {
      rec.stop();
    } catch {
      // ignore
    }
  };
}

interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: (() => void) | null;
  start(): void;
  stop(): void;
}
