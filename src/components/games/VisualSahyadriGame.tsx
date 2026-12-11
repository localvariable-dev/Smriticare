import React, { useEffect, useMemo, useRef, useState } from 'react';
import { CheckCircle2, Sparkles } from 'lucide-react';
import type { CircuitBreakerState, LanguageCode, LocalizedText } from '../../types/smriti';
import { WildlifeIllustration, type WildlifeMotifKey } from '../CulturalArt';
import { playGentleBreath, playWarmSuccess } from '../../audio/indianSynth';
import { t, UI_COPY } from '../../i18n/translations';

interface WildlifeCard {
  key: WildlifeMotifKey;
  label: LocalizedText;
  region: LocalizedText;
}

const SAHYADRI_CARDS: WildlifeCard[] = [
  {
    key: 'peacock',
    label: { en: 'Peacock (Mor)', hi: 'मोर', mr: 'मोर' },
    region: { en: 'Sahyadri Groves', hi: 'सह्याद्रि वन', mr: 'सह्याद्री राई' },
  },
  {
    key: 'tiger',
    label: { en: 'Bengal Tiger (Vagh)', hi: 'बाघ', mr: 'वाघ' },
    region: { en: 'Tadoba Reserve', hi: 'ताडोबा अभयारण्य', mr: 'ताडोबा जंगल' },
  },
  {
    key: 'chital',
    label: { en: 'Spotted Deer (Chital)', hi: 'चितल हिरण', mr: 'चितळ' },
    region: { en: 'Tadoba Meadows', hi: 'ताडोबा मैदान', mr: 'ताडोबा कुरण' },
  },
  {
    key: 'marigold',
    label: { en: 'Marigold (Zendu)', hi: 'गेंदे का फूल', mr: 'झेंडूचे फूल' },
    region: { en: 'Festival Garland', hi: 'तोरण फूल', mr: 'सणाचे तोरण' },
  },
  {
    key: 'lotus',
    label: { en: 'Sacred Lotus (Kamal)', hi: 'कमल का फूल', mr: 'कमळ' },
    region: { en: 'Temple Pond', hi: 'मंदिर सरोवर', mr: 'तळे' },
  },
  {
    key: 'fort',
    label: { en: 'Sahyadri Fort', hi: 'सह्याद्रि किला', mr: 'रायगड किल्ला' },
    region: { en: 'Western Ghats', hi: 'पश्चिम घाट', mr: 'सह्याद्री शिखर' },
  },
  {
    key: 'diya',
    label: { en: 'Brass Diya (Samai)', hi: 'पीतल का दीया', mr: 'समई / दिवा' },
    region: { en: 'Evening Prayer', hi: 'शाम की आरती', mr: 'संध्या आरती' },
  },
  {
    key: 'hornbill',
    label: { en: 'Malabar Hornbill', hi: 'धनेश पक्षी', mr: 'धनेश पक्षी' },
    region: { en: 'Konkan Canopy', hi: 'कोंकण वन', mr: 'कोकण जंगल' },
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

export const VisualSahyadriGame: React.FC<Props> = ({
  difficulty,
  lang,
  circuitBreaker,
  onAttempt,
  onRoundComplete,
  onSpeakCue,
}) => {
  const cardCount = difficulty === 1 ? 3 : difficulty <= 3 ? 4 : 6;
  const [roundSeed, setRoundSeed] = useState(0);
  const [roundDone, setRoundDone] = useState(false);
  const startTimeRef = useRef<number>(Date.now());

  const { options, target } = useMemo(() => {
    const shuffled = [...SAHYADRI_CARDS].sort(() => Math.random() - 0.5);
    const chosen = shuffled.slice(0, cardCount);
    const pickTarget = chosen[Math.floor(Math.random() * chosen.length)];
    return { options: chosen, target: pickTarget };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cardCount, roundSeed]);

  useEffect(() => {
    setRoundDone(false);
    startTimeRef.current = Date.now();
    const targetName = t(target.label, lang);
    const prompt = {
      en: `Please gently touch the ${targetName}.`,
      hi: `कृपया आराम से ${targetName} को चुनें।`,
      mr: `कृपया शांतपणे ${targetName} ओळखा आणि स्पर्श करा.`,
    };
    onSpeakCue(t(prompt, lang));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target.key, roundSeed]);

  const handleSelect = (card: WildlifeCard) => {
    if (roundDone) return;
    const latency = Date.now() - startTimeRef.current;
    if (card.key === target.key) {
      playWarmSuccess();
      setRoundDone(true);
      onAttempt(true, latency);
    } else {
      playGentleBreath();
      onAttempt(false, latency);
    }
  };

  return (
    <div className="w-full space-y-6">
      <div className="rounded-2xl bg-[var(--bloom-blush)]/45 border border-[var(--bloom-border)] px-5 py-4 text-center">
        <p className="text-sm uppercase tracking-wider text-[var(--bloom-text-secondary)] font-medium">
          {t({ en: 'Spot gently', hi: 'आराम से पहचानें', mr: 'शांतपणे शोधा' }, lang)}
        </p>
        <p className="text-2xl font-editorial text-[var(--bloom-text-primary)] mt-1">
          {t(target.label, lang)}
        </p>
      </div>

      {circuitBreaker.active && !roundDone && (
        <div className="rounded-2xl bg-[var(--bloom-sage)]/70 border border-[var(--bloom-border-strong)] px-5 py-3.5 text-center">
          <p className="font-semibold text-[var(--bloom-text-primary)] flex items-center justify-center gap-2">
            <Sparkles className="w-5 h-5 text-[var(--bloom-accent)]" />
            {t(UI_COPY.circuitBreakerCalmTitle, lang)}
          </p>
        </div>
      )}

      <div
        className={`grid gap-4 ${
          cardCount <= 3 ? 'grid-cols-1 sm:grid-cols-3' : 'grid-cols-2 sm:grid-cols-3'
        }`}
      >
        {options.map((card) => {
          const isTarget = card.key === target.key;
          const isDimmed = circuitBreaker.dimDistractors && !isTarget && !roundDone;
          const isEnlarged = circuitBreaker.enlargeHitboxes && isTarget && !roundDone;

          return (
            <button
              key={card.key}
              type="button"
              disabled={roundDone || isDimmed}
              onClick={() => handleSelect(card)}
              className={`rounded-2xl border p-5 flex flex-col items-center justify-center text-center gap-3 transition-all duration-300 cursor-pointer min-h-[144px] ${
                roundDone && isTarget
                  ? 'bg-[var(--bloom-sage)] border-[#4e7a56] ring-4 ring-[#dde8dc]'
                  : isEnlarged
                    ? 'bg-[var(--bloom-sage)]/90 border-[#4e7a56] scale-[1.06] ring-4 ring-[#dde8dc] shadow-md'
                    : isDimmed
                      ? 'bg-[var(--bloom-card)] border-[var(--bloom-border)] opacity-25'
                      : 'bg-[var(--bloom-raised)] border-[var(--bloom-border-strong)] hover:border-[var(--bloom-accent)] hover:bg-[var(--bloom-blush)]/30 active:scale-[0.98]'
              }`}
            >
              <WildlifeIllustration kind={card.key} className="w-20 h-20" />
              <div>
                <div className="text-lg font-semibold text-[var(--bloom-text-primary)]">
                  {t(card.label, lang)}
                </div>
                <div className="text-xs text-[var(--bloom-text-secondary)]">
                  {t(card.region, lang)}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {roundDone && (
        <div className="rounded-2xl bg-[var(--bloom-sage)]/80 border border-[#4e7a56]/30 p-5 text-center space-y-4">
          <p className="text-xl font-editorial text-[var(--bloom-text-primary)] flex items-center justify-center gap-2">
            <CheckCircle2 className="w-6 h-6 text-[#3b6b47]" />
            {t(UI_COPY.roundSuccessPraise, lang)}
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => setRoundSeed((s) => s + 1)}
              className="rounded-full px-6 py-3.5 text-base font-medium border border-[var(--bloom-border-strong)] bg-[var(--bloom-raised)] text-[var(--bloom-text-primary)] cursor-pointer"
            >
              {t({ en: 'One more calmly', hi: 'एक और खेलें', mr: 'आणखी एक खेळा' }, lang)}
            </button>
            <button
              type="button"
              onClick={onRoundComplete}
              className="rounded-full px-8 py-3.5 text-lg font-semibold bg-[var(--bloom-accent)] hover:bg-[var(--bloom-accent-hover)] text-white shadow-sm cursor-pointer"
            >
              {t(UI_COPY.nextStep, lang)}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
