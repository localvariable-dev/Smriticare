import React from 'react';
import { Volume2, Mic } from 'lucide-react';
import type { LanguageCode } from '../types/smriti';
import { t, UI_COPY } from '../i18n/translations';

interface BreathingVoiceOrbProps {
  isSpeaking: boolean;
  isListening: boolean;
  isCalming: boolean;
  lang: LanguageCode;
  onTapOrb: () => void;
  onToggleListen?: () => void;
  speechSupported?: boolean;
}

export const BreathingVoiceOrb: React.FC<BreathingVoiceOrbProps> = ({
  isSpeaking,
  isListening,
  isCalming,
  lang,
  onTapOrb,
  onToggleListen,
  speechSupported = false,
}) => {
  const animClass = isCalming ? 'orb-calm' : isSpeaking ? 'orb-speak' : 'orb-breathe';

  const statusText = isCalming
    ? t(UI_COPY.circuitBreakerCalmTitle, lang)
    : isListening
      ? t(UI_COPY.voiceListening, lang)
      : isSpeaking
        ? t(UI_COPY.voiceSpeaking, lang)
        : t(UI_COPY.speakPrompt, lang);

  return (
    <div className="flex flex-col items-center justify-center gap-3 my-2">
      <div className="relative flex items-center justify-center">
        <button
          type="button"
          onClick={onTapOrb}
          aria-label={t(UI_COPY.listenAgain, lang)}
          className={`relative w-28 h-28 sm:w-32 sm:h-32 rounded-full flex items-center justify-center transition-colors duration-500 cursor-pointer border ${animClass} ${
            isCalming
              ? 'bg-[var(--bloom-sage)] border-[#4e7a56]/40'
              : isSpeaking
                ? 'bg-[var(--bloom-blush)] border-[var(--bloom-accent)]/40'
                : 'bg-gradient-to-br from-[var(--bloom-blush)] via-[var(--bloom-raised)] to-[var(--bloom-lavender)] border-[var(--bloom-border-strong)]'
          }`}
        >
          {/* Inner Lotus / Diya Pulse Core */}
          <span
            className={`w-16 h-16 sm:w-20 sm:h-20 rounded-full flex items-center justify-center transition-all duration-300 ${
              isCalming
                ? 'bg-[#4e7a56]/15 text-[#2c4f33]'
                : 'bg-[var(--bloom-accent)]/12 text-[var(--bloom-accent)]'
            }`}
          >
            <Volume2 className="w-8 h-8 sm:w-9 sm:h-9" />
          </span>
        </button>

        {speechSupported && onToggleListen && (
          <button
            type="button"
            onClick={onToggleListen}
            aria-label="Voice response"
            className={`absolute -right-3 -bottom-1 w-11 h-11 rounded-full border flex items-center justify-center shadow-sm transition cursor-pointer ${
              isListening
                ? 'bg-[var(--bloom-accent)] text-white border-[var(--bloom-accent)]'
                : 'bg-[var(--bloom-raised)] text-[var(--bloom-text-primary)] border-[var(--bloom-border-strong)] hover:bg-[var(--bloom-blush)]'
            }`}
          >
            <Mic className="w-5 h-5" />
          </button>
        )}
      </div>

      <p className="text-sm font-medium text-[var(--bloom-text-secondary)] text-center min-h-[20px]">
        {statusText}
      </p>
    </div>
  );
};
