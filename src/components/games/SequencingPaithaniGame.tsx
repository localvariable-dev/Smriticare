import React, { useEffect, useMemo, useRef, useState } from 'react';
import { CheckCircle2, Eye, Sparkles } from 'lucide-react';
import type { CircuitBreakerState, LanguageCode, LocalizedText } from '../../types/smriti';
import { CraftMotifIllustration, type CraftMotifKey } from '../CulturalArt';
import { playGentleBreath, playWarmSuccess } from '../../audio/indianSynth';
import { t, UI_COPY } from '../../i18n/translations';

interface CraftMotif {
  key: CraftMotifKey;
  label: LocalizedText;
}

const MOTIFS: CraftMotif[] = [
  { key: 'morpis', label: { en: 'Paithani Morpis', hi: 'पैठणी मोरपंख', mr: 'पैठणी मोरपीस' } },
  { key: 'koyri', label: { en: 'Koyri Paisley', hi: 'कोयरी डिज़ाइन', mr: 'कोयरी नक्षी' } },
  { key: 'paithani-lotus', label: { en: 'Zari Kamal', hi: 'जरी कमल', mr: 'जरीचे कमळ' } },
  { key: 'warli-tarpa', label: { en: 'Warli Tarpa', hi: 'वारली तारपा', mr: 'वारली तारपा' } },
  { key: 'warli-sun', label: { en: 'Warli Sun & Hills', hi: 'वारली सूरज', mr: 'वारली सूर्य-डोंगर' } },
  { key: 'warli-tree', label: { en: 'Tree of Life', hi: 'जीवन वृक्ष', mr: 'जीवन वृक्ष' } },
];

interface Props {
  difficulty: 1 | 2 | 3 | 4 | 5;
  lang: LanguageCode;
  circuitBreaker: CircuitBreakerState;
  onAttempt: (correct: boolean, latencyMs: number) => void;
  onRoundComplete: () => void;
  onSpeakCue: (text: string) => void;
}

export const SequencingPaithaniGame: React.FC<Props> = ({
  difficulty,
  lang,
  circuitBreaker,
  onAttempt,
  onRoundComplete,
  onSpeakCue,
}) => {
  const seqLen = difficulty <= 2 ? 2 : difficulty <= 4 ? 3 : 4;
  const poolSize = difficulty <= 2 ? 3 : 4;

  const [phase, setPhase] = useState<'observe' | 'recall' | 'done'>('observe');
  const [litIdx, setLitIdx] = useState<number>(0);
  const [userStep, setUserStep] = useState(0);
  const startTimeRef = useRef<number>(Date.now());

  const { pool, sequence } = useMemo(() => {
    const pickedPool = [...MOTIFS].sort(() => Math.random() - 0.5).slice(0, poolSize);
    const seq: CraftMotif[] = [];
    for (let i = 0; i < seqLen; i += 1) {
      seq.push(pickedPool[i % pickedPool.length]);
    }
    // Slight shuffle for difficulty >= 2
    if (difficulty >= 2) {
      for (let i = seq.length - 1; i > 0; i -= 1) {
        const j = Math.floor(Math.random() * (i + 1));
        [seq[i], seq[j]] = [seq[j], seq[i]];
      }
    }
    return { pool: pickedPool, sequence: seq };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [difficulty, seqLen, poolSize]);

  const runShowcase = () => {
    setPhase('observe');
    setLitIdx(0);
    setUserStep(0);
  };

  useEffect(() => {
    onSpeakCue(
      t(
        {
          en: 'Watch the Paithani and Warli weave order gently, then tap the motifs in the same order.',
          hi: 'पैठणी और वारली नक्काशी का क्रम ध्यान से देखें, फिर उसी क्रम में चुनें।',
          mr: 'पैठणी व वारली नक्षीचा क्रम शांतपणे पहा आणि त्याच क्रमाने स्पर्श करा.',
        },
        lang
      )
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [difficulty]);

  useEffect(() => {
    if (phase !== 'observe') return;
    if (litIdx >= sequence.length) {
      const doneTimer = window.setTimeout(() => {
        setPhase('recall');
        startTimeRef.current = Date.now();
      }, 450);
      return () => window.clearTimeout(doneTimer);
    }
    const stepTimer = window.setTimeout(() => {
      setLitIdx((i) => i + 1);
    }, 1050);
    return () => window.clearTimeout(stepTimer);
  }, [phase, litIdx, sequence.length]);

  const handleTap = (motif: CraftMotif) => {
    if (phase !== 'recall') return;
    const expected = sequence[userStep];
    const latency = Date.now() - startTimeRef.current;

    if (motif.key === expected.key) {
      const nextStep = userStep + 1;
      setUserStep(nextStep);
      startTimeRef.current = Date.now();
      if (nextStep >= sequence.length) {
        playWarmSuccess();
        setPhase('done');
        onAttempt(true, latency);
      }
    } else {
      playGentleBreath();
      onAttempt(false, latency);
    }
  };

  const expectedKey = sequence[userStep]?.key;

  return (
    <div className="w-full space-y-6">
      {/* Woven sequence border display */}
      <div className="rounded-2xl bg-[var(--bloom-lavender)]/45 border border-[var(--bloom-border)] p-4">
        <p className="text-center text-sm text-[var(--bloom-text-secondary)] mb-3">
          {phase === 'observe'
            ? t({ en: 'Watching the weave order…', hi: 'क्रम देख रहे हैं…', mr: 'नक्षीचा क्रम पहा…' }, lang)
            : t(
                {
                  en: `Tap motif ${Math.min(userStep + 1, sequence.length)} of ${sequence.length}`,
                  hi: `क्रम ${Math.min(userStep + 1, sequence.length)} / ${sequence.length} चुनें`,
                  mr: `नक्षी ${Math.min(userStep + 1, sequence.length)} / ${sequence.length} निवडा`,
                },
                lang
              )}
        </p>
        <div className="flex items-center justify-center gap-3 flex-wrap">
          {sequence.map((m, idx) => {
            const showFace =
              (phase === 'observe' && idx === litIdx) ||
              (phase === 'recall' && idx < userStep) ||
              phase === 'done';
            return (
              <div
                key={`${m.key}-${idx}`}
                className={`w-16 h-16 rounded-2xl border flex items-center justify-center transition-all duration-300 ${
                  phase === 'observe' && idx === litIdx
                    ? 'bg-[var(--bloom-raised)] border-[var(--bloom-accent)] scale-110 shadow-md'
                    : idx < userStep || phase === 'done'
                      ? 'bg-[var(--bloom-sage)] border-[#4e7a56]'
                      : 'bg-[var(--bloom-card)] border-[var(--bloom-border-strong)]'
                }`}
              >
                {showFace ? (
                  <CraftMotifIllustration kind={m.key} className="w-12 h-12" />
                ) : (
                  <span className="text-lg font-editorial text-[var(--bloom-text-secondary)]">
                    {idx + 1}
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {circuitBreaker.active && phase === 'recall' && (
        <div className="rounded-2xl bg-[var(--bloom-sage)]/70 border border-[var(--bloom-border-strong)] px-5 py-3.5 text-center">
          <p className="font-semibold text-[var(--bloom-text-primary)] flex items-center justify-center gap-2">
            <Sparkles className="w-5 h-5 text-[var(--bloom-accent)]" />
            {t(UI_COPY.circuitBreakerCalmTitle, lang)}
          </p>
        </div>
      )}

      {/* Choice cards */}
      <div className="grid grid-cols-2 gap-4">
        {pool.map((motif) => {
          const isExpected = motif.key === expectedKey;
          const isDimmed = phase === 'recall' && circuitBreaker.dimDistractors && !isExpected;
          const isHinted = phase === 'recall' && circuitBreaker.enlargeHitboxes && isExpected;
          return (
            <button
              key={motif.key}
              type="button"
              disabled={phase !== 'recall' || isDimmed}
              onClick={() => handleTap(motif)}
              className={`rounded-2xl border p-4 flex flex-col items-center justify-center gap-2.5 min-h-[128px] transition-all duration-300 cursor-pointer ${
                isHinted
                  ? 'bg-[var(--bloom-sage)] border-[#4e7a56] scale-[1.04] ring-4 ring-[#dde8dc] shadow-md'
                  : isDimmed
                    ? 'bg-[var(--bloom-card)] border-[var(--bloom-border)] opacity-25'
                    : 'bg-[var(--bloom-raised)] border-[var(--bloom-border-strong)] hover:border-[var(--bloom-accent)] hover:bg-[var(--bloom-blush)]/30 active:scale-[0.98]'
              }`}
            >
              <CraftMotifIllustration kind={motif.key} className="w-16 h-16" />
              <span className="text-base font-semibold text-[var(--bloom-text-primary)] text-center">
                {t(motif.label, lang)}
              </span>
            </button>
          );
        })}
      </div>

      {phase !== 'done' ? (
        <div className="flex justify-center">
          <button
            type="button"
            onClick={runShowcase}
            className="inline-flex items-center gap-2 rounded-full px-6 py-3 text-base font-medium border border-[var(--bloom-border-strong)] bg-[var(--bloom-raised)] text-[var(--bloom-text-primary)] cursor-pointer"
          >
            <Eye className="w-5 h-5 text-[var(--bloom-accent)]" />
            {t({ en: 'Show pattern again', hi: 'क्रम फिर से देखें', mr: 'क्रम पुन्हा पहा' }, lang)}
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
            className="rounded-full px-8 py-3.5 text-lg font-semibold bg-[var(--bloom-accent)] hover:bg-[var(--bloom-accent-hover)] text-white shadow-sm cursor-pointer"
          >
            {t(UI_COPY.nextStep, lang)}
          </button>
        </div>
      )}
    </div>
  );
};
