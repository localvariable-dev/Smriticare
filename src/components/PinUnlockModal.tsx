import React, { useState } from 'react';
import { Lock, X, Delete } from 'lucide-react';
import type { LanguageCode } from '../types/smriti';
import { t, UI_COPY } from '../i18n/translations';

interface PinUnlockModalProps {
  expectedPin: string;
  lang: LanguageCode;
  onSuccess: () => void;
  onClose: () => void;
}

export const PinUnlockModal: React.FC<PinUnlockModalProps> = ({
  expectedPin,
  lang,
  onSuccess,
  onClose,
}) => {
  const [pin, setPin] = useState('');
  const [error, setError] = useState(false);

  const handleDigit = (digit: string) => {
    if (pin.length >= 4) return;
    const next = pin + digit;
    setPin(next);
    setError(false);

    if (next.length === 4) {
      if (next === expectedPin) {
        onSuccess();
      } else {
        setError(true);
        window.setTimeout(() => {
          setPin('');
        }, 420);
      }
    }
  };

  const handleBackspace = () => {
    setPin((p) => p.slice(0, -1));
    setError(false);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-label={t(UI_COPY.unlockCaregiverTitle, lang)}
    >
      <div className="bloom-card w-full max-w-sm rounded-3xl p-6 sm:p-7 relative">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute right-4 top-4 w-9 h-9 rounded-full flex items-center justify-center text-[var(--bloom-text-secondary)] hover:bg-[var(--bloom-blush)]/50 cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex flex-col items-center text-center">
          <div className="w-12 h-12 rounded-2xl bg-[var(--bloom-blush)] flex items-center justify-center text-[var(--bloom-accent)] mb-3">
            <Lock className="w-6 h-6" />
          </div>
          <h2 className="text-2xl font-editorial text-[var(--bloom-text-primary)]">
            {t(UI_COPY.unlockCaregiverTitle, lang)}
          </h2>
          <p className="text-sm text-[var(--bloom-text-secondary)] mt-1">
            {t(UI_COPY.enterPinPrompt, lang)}
          </p>

          {/* PIN Dots */}
          <div className="flex items-center gap-4 my-5">
            {[0, 1, 2, 3].map((idx) => (
              <div
                key={idx}
                className={`w-4 h-4 rounded-full border transition-all ${
                  error
                    ? 'bg-[var(--bloom-accent)] border-[var(--bloom-accent)] scale-110'
                    : idx < pin.length
                      ? 'bg-[var(--bloom-text-primary)] border-[var(--bloom-text-primary)]'
                      : 'bg-transparent border-[var(--bloom-border-strong)]'
                }`}
              />
            ))}
          </div>

          {error && (
            <p className="text-xs font-medium text-[var(--bloom-accent)] mb-3">
              {t(
                {
                  en: 'PIN did not match. Please try again.',
                  hi: 'पिन मेल नहीं खाया। पुनः प्रयास करें।',
                  mr: 'पिन जुळला नाही. कृपया पुन्हा प्रयत्न करा.',
                },
                lang
              )}
            </p>
          )}

          {/* Numeric Keypad */}
          <div className="grid grid-cols-3 gap-2.5 w-full max-w-[240px]">
            {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => handleDigit(d)}
                className="h-12 rounded-2xl bloom-raised text-lg font-semibold text-[var(--bloom-text-primary)] hover:bg-[var(--bloom-blush)]/40 active:scale-95 transition cursor-pointer"
              >
                {d}
              </button>
            ))}
            <div />
            <button
              type="button"
              onClick={() => handleDigit('0')}
              className="h-12 rounded-2xl bloom-raised text-lg font-semibold text-[var(--bloom-text-primary)] hover:bg-[var(--bloom-blush)]/40 active:scale-95 transition cursor-pointer"
            >
              0
            </button>
            <button
              type="button"
              onClick={handleBackspace}
              aria-label="Backspace"
              className="h-12 rounded-2xl bloom-raised flex items-center justify-center text-[var(--bloom-text-secondary)] hover:bg-[var(--bloom-blush)]/40 active:scale-95 transition cursor-pointer"
            >
              <Delete className="w-5 h-5" />
            </button>
          </div>

          <p className="text-xs text-[var(--bloom-text-secondary)] mt-4">
            Demo PIN: <span className="font-semibold text-[var(--bloom-text-primary)]">1234</span>
          </p>
        </div>
      </div>
    </div>
  );
};
