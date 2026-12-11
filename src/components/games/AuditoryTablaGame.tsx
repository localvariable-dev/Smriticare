import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Volume2, Sparkles, CheckCircle2 } from 'lucide-react';
import type { CircuitBreakerState, LanguageCode, LocalizedText } from '../../types/smriti';
import { playAuditoryToken, playGentleBreath, playWarmSuccess, type AuditoryTokenId } from '../../audio/indianSynth';
import { t, UI_COPY } from '../../i18n/translations';

interface TokenMeta {
  id: AuditoryTokenId;
  instrument: 'tabla' | 'harmonium';
  label: LocalizedText;
  sub: string;
}

const TABLA_TOKENS: TokenMeta[] = [
  {
    id: 'dha',
    instrument: 'tabla',
    label: { en: 'Dha (Deep)', hi: 'धा (गहरा)', mr: 'धा (खोल)' },
    sub: 'Bayan + Dayan',
  },
  {
    id: 'ge',
    instrument: 'tabla',
    label: { en: 'Ge (Bass)', hi: 'गे (मंद्र)', mr: 'गे (घुमकार)' },
    sub: 'Bayan',
  },
  {
    id: 'na',
    instrument: 'tabla',
    label: { en: 'Na (Rim)', hi: 'ना (तीक्ष्ण)', mr: 'ना (चाटी)' },
    sub: 'Dayan',
  },
  {
    id: 'tin',
    instrument: 'tabla',
    label: { en: 'Tin (Bell)', hi: 'तिन (मीठा)', mr: 'तिन (सुरेल)' },
    sub: 'Dayan Open',
  },
];

const HARMONIUM_TOKENS: TokenMeta[] = [
  {
    id: 'sa',
    instrument: 'harmonium',
    label: { en: 'Sa', hi: 'सा', mr: 'सा' },
    sub: 'Shadja',
  },
  {
    id: 're',
    instrument: 'harmonium',
    label: { en: 'Re', hi: 'रे', mr: 'रे' },
    sub: 'Rishabh',
  },
  {
    id: 'ga',
    instrument: 'harmonium',
    label: { en: 'Ga', hi: 'ग', mr: 'ग' },
    sub: 'Gandhar',
  },
  {
    id: 'pa',
    instrument: 'harmonium',
    label: { en: 'Pa', hi: 'प', mr: 'प' },
    sub: 'Pancham',
  },
];

interface Props {
  difficulty: 1 | 2 | 3 | 4 | 5;
  lang: LanguageCode;
  circuitBreaker: CircuitBreakerState;
  onAttempt: (correct: boolean, latencyMs: number) => void;
  onRoundComplete: () => void;
  onSpeakCue: (text: string) => void;
}

export const AuditoryTablaGame: React.FC<Props> = ({
  difficulty,
  lang,
  circuitBreaker,
  onAttempt,
  onRoundComplete,
  onSpeakCue,
}) => {
  const mode = difficulty % 2 === 1 ? 'tabla' : 'harmonium';
  const pool = useMemo(() => {
    const base = mode === 'tabla' ? TABLA_TOKENS : HARMONIUM_TOKENS;
    return difficulty <= 2 ? base.slice(0, 3) : base;
  }, [mode, difficulty]);

  const sequenceLength = difficulty === 1 ? 2 : difficulty <= 3 ? 3 : 4;

  const [pattern, setPattern] = useState<AuditoryTokenId[]>([]);
  const [userIndex, setUserIndex] = useState(0);
  const [playingIdx, setPlayingIdx] = useState<number | null>(null);
  const [isPlayingDemo, setIsPlayingDemo] = useState(false);
  const [roundDone, setRoundDone] = useState(false);
  const startTimeRef = useRef<number>(Date.now());
  const timersRef = useRef<number[]>([]);

  const clearTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  const playSequence = useCallback(
    (seq: AuditoryTokenId[]) => {
      clearTimers();
      setIsPlayingDemo(true);
      setPlayingIdx(null);
      seq.forEach((token, idx) => {
        const tId = window.setTimeout(() => {
          setPlayingIdx(idx);
          playAuditoryToken(token);
        }, idx * 780 + 250);
        timersRef.current.push(tId);
      });
      const endId = window.setTimeout(() => {
        setPlayingIdx(null);
        setIsPlayingDemo(false);
        startTimeRef.current = Date.now();
      }, seq.length * 780 + 450);
      timersRef.current.push(endId);
    },
    []
  );

  useEffect(() => {
    const seq: AuditoryTokenId[] = [];
    for (let i = 0; i < sequenceLength; i += 1) {
      const pick = pool[Math.floor(Math.random() * pool.length)];
      seq.push(pick.id);
    }
    setPattern(seq);
    setUserIndex(0);
    setRoundDone(false);
    playSequence(seq);

    const cue =
      mode === 'tabla'
        ? {
            en: 'Listen gently to the Tabla beat, then tap the matching drum.',
            hi: 'तबले की धुन ध्यान से सुनें, फिर वैसा ही तबला बजाएं।',
            mr: 'तबल्याचा ठेका शांतपणे ऐका आणि तसाच ताल वाजवा.',
          }
        : {
            en: 'Listen to the Harmonium notes, then touch the same reed keys.',
            hi: 'हारमोनियम के सुर सुनें, फिर वही सुर दबाएं।',
            mr: 'हार्मोनियमचे सूर ऐका आणि तेच सूर वाजवा.',
          };
    onSpeakCue(t(cue, lang));

    return () => clearTimers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [difficulty, sequenceLength]);

  const handlePadTap = (tokenId: AuditoryTokenId) => {
    if (isPlayingDemo || roundDone || pattern.length === 0) return;

    const expected = pattern[userIndex];
    const latency = Date.now() - startTimeRef.current;

    if (tokenId === expected) {
      playAuditoryToken(tokenId);
      const nextIdx = userIndex + 1;
      setUserIndex(nextIdx);
      startTimeRef.current = Date.now();
      if (nextIdx >= pattern.length) {
        setRoundDone(true);
        playWarmSuccess();
        onAttempt(true, latency);
      }
    } else {
      // Anti-agitation: zero harsh buzzer! Only soft breath pulse.
      playGentleBreath();
      onAttempt(false, latency);
    }
  };

  const expectedToken = pattern[userIndex];

  return (
    <div className="w-full space-y-6">
      {/* Pattern progress indicators */}
      <div className="flex items-center justify-center gap-3">
        {pattern.map((tok, idx) => {
          const isLit = playingIdx === idx;
          const isDone = idx < userIndex;
          return (
            <div
              key={`${tok}-${idx}`}
              className={`h-4 rounded-full transition-all duration-300 ${
                isLit
                  ? 'w-10 bg-[var(--bloom-accent)]'
                  : isDone
                    ? 'w-8 bg-[#4e7a56]'
                    : 'w-4 bg-[var(--bloom-border-strong)]'
              }`}
            />
          );
        })}
      </div>

      {/* Circuit Breaker calm banner when active */}
      {circuitBreaker.active && !roundDone && (
        <div className="rounded-2xl bg-[var(--bloom-sage)]/70 border border-[var(--bloom-border-strong)] px-5 py-4 text-center">
          <p className="font-semibold text-[var(--bloom-text-primary)] flex items-center justify-center gap-2">
            <Sparkles className="w-5 h-5 text-[var(--bloom-accent)]" />
            {t(UI_COPY.circuitBreakerCalmTitle, lang)}
          </p>
          <p className="text-sm text-[var(--bloom-text-secondary)] mt-1">
            {t(UI_COPY.circuitBreakerCalmMessage, lang)}
          </p>
        </div>
      )}

      {/* Instrument Pads */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {pool.map((item) => {
          const isDemoActive = playingIdx !== null && pattern[playingIdx] === item.id;
          const isHelpfulHint = circuitBreaker.active && item.id === expectedToken;
          const isDimmed = circuitBreaker.dimDistractors && item.id !== expectedToken;

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handlePadTap(item.id)}
              disabled={isPlayingDemo || roundDone || isDimmed}
              className={`relative rounded-2xl border p-5 text-left transition-all duration-300 flex items-center gap-4 min-h-[84px] cursor-pointer ${
                isDemoActive
                  ? 'bg-[var(--bloom-blush)] border-[var(--bloom-accent)] scale-[1.03] shadow-md'
                  : isHelpfulHint
                    ? 'bg-[var(--bloom-sage)] border-[#4e7a56] scale-[1.04] ring-4 ring-[#dde8dc] shadow-md'
                    : isDimmed
                      ? 'bg-[var(--bloom-card)] border-[var(--bloom-border)] opacity-30'
                      : 'bg-[var(--bloom-raised)] border-[var(--bloom-border-strong)] hover:border-[var(--bloom-accent)] hover:bg-[var(--bloom-blush)]/35 active:scale-[0.98]'
              }`}
            >
              {/* Tactile Tabla / Harmonium Mini-Graphic */}
              <div
                className={`w-14 h-14 rounded-full flex items-center justify-center shrink-0 border ${
                  item.instrument === 'tabla'
                    ? 'bg-[var(--bloom-blush)] border-[var(--bloom-border-strong)]'
                    : 'bg-[var(--bloom-lavender)] border-[var(--bloom-border-strong)]'
                }`}
              >
                {item.instrument === 'tabla' ? (
                  <svg viewBox="0 0 40 40" className="w-9 h-9" fill="none">
                    <circle cx="20" cy="20" r="15" fill="#fcf9f4" stroke="#292321" strokeWidth="2" />
                    <circle cx="20" cy="20" r="6" fill="#292321" />
                  </svg>
                ) : (
                  <svg viewBox="0 0 40 40" className="w-9 h-9" fill="none">
                    <rect x="6" y="10" width="28" height="20" rx="4" fill="#fcf9f4" stroke="#292321" strokeWidth="2" />
                    <path d="M13 10v20M20 10v20M27 10v20" stroke="#292321" strokeWidth="1.8" />
                  </svg>
                )}
              </div>
              <div>
                <div className="text-xl font-semibold text-[var(--bloom-text-primary)]">
                  {t(item.label, lang)}
                </div>
                <div className="text-sm text-[var(--bloom-text-secondary)]">{item.sub}</div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Controls */}
      {!roundDone ? (
        <div className="flex justify-center">
          <button
            type="button"
            onClick={() => playSequence(pattern)}
            disabled={isPlayingDemo}
            className="inline-flex items-center gap-2.5 rounded-full px-6 py-3.5 text-base font-medium border border-[var(--bloom-border-strong)] bg-[var(--bloom-raised)] text-[var(--bloom-text-primary)] hover:bg-[var(--bloom-blush)]/40 transition cursor-pointer disabled:opacity-50"
          >
            <Volume2 className="w-5 h-5 text-[var(--bloom-accent)]" />
            {t(UI_COPY.playPatternAgain, lang)}
          </button>
        </div>
      ) : (
        <div className="rounded-2xl bg-[var(--bloom-sage)]/80 border border-[#4e7a56]/30 p-5 text-center space-y-4">
          <p className="text-xl font-editorial text-[var(--bloom-text-primary)] flex items-center justify-center gap-2">
            <CheckCircle2 className="w-6 h-6 text-[#3b6b47]" />
            {t(UI_COPY.roundSuccessPraise, lang)}
          </p>
          <button
            type="button"
            onClick={onRoundComplete}
            className="w-full sm:w-auto min-w-[220px] rounded-full px-8 py-4 text-lg font-semibold bg-[var(--bloom-accent)] hover:bg-[var(--bloom-accent-hover)] text-white shadow-sm transition cursor-pointer"
          >
            {t(UI_COPY.nextStep, lang)}
          </button>
        </div>
      )}
    </div>
  );
};
