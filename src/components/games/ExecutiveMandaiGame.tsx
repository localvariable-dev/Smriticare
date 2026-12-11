import React, { useEffect, useMemo, useRef, useState } from 'react';
import { CheckCircle2, ShoppingBasket, Sparkles } from 'lucide-react';
import type { CircuitBreakerState, LanguageCode, LocalizedText } from '../../types/smriti';
import { MandaiIllustration, type MandaiItemKey } from '../CulturalArt';
import { playGentleBreath, playWarmSuccess } from '../../audio/indianSynth';
import { t, UI_COPY } from '../../i18n/translations';

interface IngredientMeta {
  key: MandaiItemKey;
  label: LocalizedText;
}

const INGREDIENTS: Record<MandaiItemKey, IngredientMeta> = {
  poha: { key: 'poha', label: { en: 'Flattened Poha', hi: 'पोहा', mr: 'पोहे' } },
  onion: { key: 'onion', label: { en: 'Red Onion', hi: 'प्याज़', mr: 'कांदा' } },
  peanuts: { key: 'peanuts', label: { en: 'Roasted Peanuts', hi: 'मूंगफली', mr: 'शेंगदाणे' } },
  ginger: { key: 'ginger', label: { en: 'Fresh Ginger', hi: 'अदरक', mr: 'आले' } },
  coriander: { key: 'coriander', label: { en: 'Coriander (Kothimbir)', hi: 'हरा धनिया', mr: 'कोथिंबीर' } },
  tomato: { key: 'tomato', label: { en: 'Ripe Tomato', hi: 'टमाटर', mr: 'टोमॅटो' } },
  okra: { key: 'okra', label: { en: 'Bhendi (Okra)', hi: 'भिंडी', mr: 'भेंडी' } },
  mango: { key: 'mango', label: { en: 'Hapus Mango', hi: 'हापुस आम', mr: 'हापूस आंबा' } },
  jaggery: { key: 'jaggery', label: { en: 'Kolhapuri Jaggery', hi: 'गुड़', mr: 'गूळ' } },
  coconut: { key: 'coconut', label: { en: 'Fresh Coconut', hi: 'नारियल', mr: 'ओलं खोबरं' } },
  cardamom: { key: 'cardamom', label: { en: 'Cardamom (Velchi)', hi: 'इलायची', mr: 'वेलची' } },
  dal: { key: 'dal', label: { en: 'Chana Dal', hi: 'चना दाल', mr: 'हरभरा डाळ' } },
};

interface DishRecipe {
  id: string;
  title: LocalizedText;
  required: MandaiItemKey[];
  distractors: MandaiItemKey[];
}

const RECIPES: DishRecipe[] = [
  {
    id: 'kande-pohe',
    title: {
      en: 'Morning Kande Pohe Tiffin',
      hi: 'सुबह का कांदे पोहा टिफिन',
      mr: 'सकाळचा कांदे पोहे डबा',
    },
    required: ['poha', 'onion', 'peanuts', 'coriander'],
    distractors: ['jaggery', 'mango', 'okra'],
  },
  {
    id: 'ukadiche-modak',
    title: {
      en: 'Festive Modak Sweet Filling',
      hi: 'त्यौहार के मोदक का सारण',
      mr: 'उकडीच्या मोदकाचे सारण',
    },
    required: ['coconut', 'jaggery', 'cardamom', 'dal'],
    distractors: ['onion', 'tomato', 'okra'],
  },
  {
    id: 'bhaji-mandai',
    title: {
      en: 'Evening Bhaji Mandai Basket',
      hi: 'शाम की सब्ज़ी मंडी टोकरी',
      mr: 'संध्याकाळची भाजी मंडई पिशवी',
    },
    required: ['okra', 'tomato', 'coriander', 'ginger'],
    distractors: ['poha', 'cardamom', 'jaggery'],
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

export const ExecutiveMandaiGame: React.FC<Props> = ({
  difficulty,
  lang,
  circuitBreaker,
  onAttempt,
  onRoundComplete,
  onSpeakCue,
}) => {
  const recipe = useMemo(() => RECIPES[difficulty % RECIPES.length], [difficulty]);
  const needCount = difficulty === 1 ? 2 : difficulty <= 3 ? 3 : 4;

  const { targetItems, boardItems } = useMemo(() => {
    const needed = recipe.required.slice(0, needCount);
    const distractorCount = difficulty <= 2 ? 2 : 3;
    const extras = recipe.distractors.slice(0, distractorCount);
    const combined = [...needed, ...extras].sort(() => Math.random() - 0.5);
    return { targetItems: needed, boardItems: combined };
  }, [recipe, needCount, difficulty]);

  const [picked, setPicked] = useState<MandaiItemKey[]>([]);
  const startTimeRef = useRef<number>(Date.now());

  useEffect(() => {
    setPicked([]);
    startTimeRef.current = Date.now();
    onSpeakCue(
      t(
        {
          en: `Let us pack ${t(recipe.title, 'en')}. Choose the fresh items shown on the list.`,
          hi: `आइए ${t(recipe.title, 'hi')} तैयार करें। सूची की ताज़ी सामग्री चुनें।`,
          mr: `चला ${t(recipe.title, 'mr')} तयार करूया. यादीतील ताजे जिन्नस टोपलीत टाका.`,
        },
        lang
      )
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [recipe.id, needCount]);

  const isComplete = targetItems.every((item) => picked.includes(item));
  const missingTargets = targetItems.filter((item) => !picked.includes(item));

  const handleToggleItem = (itemKey: MandaiItemKey) => {
    if (isComplete || picked.includes(itemKey)) return;
    const latency = Date.now() - startTimeRef.current;

    if (targetItems.includes(itemKey)) {
      const nextPicked = [...picked, itemKey];
      setPicked(nextPicked);
      startTimeRef.current = Date.now();
      const finished = targetItems.every((req) => nextPicked.includes(req));
      if (finished) {
        playWarmSuccess();
        onAttempt(true, latency);
      }
    } else {
      playGentleBreath();
      onAttempt(false, latency);
    }
  };

  return (
    <div className="w-full space-y-5">
      {/* Recipe & Needed List */}
      <div className="rounded-2xl bg-[var(--bloom-blush)]/40 border border-[var(--bloom-border)] p-4">
        <div className="flex items-center justify-center gap-2 text-lg font-editorial text-[var(--bloom-text-primary)]">
          <ShoppingBasket className="w-5 h-5 text-[var(--bloom-accent)]" />
          <span>{t(recipe.title, lang)}</span>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-2 mt-3">
          {targetItems.map((req) => {
            const done = picked.includes(req);
            return (
              <span
                key={req}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-medium border transition ${
                  done
                    ? 'bg-[var(--bloom-sage)] border-[#4e7a56] text-[var(--bloom-text-primary)] line-through opacity-75'
                    : 'bg-[var(--bloom-raised)] border-[var(--bloom-border-strong)] text-[var(--bloom-text-primary)]'
                }`}
              >
                {done && <CheckCircle2 className="w-4 h-4 text-[#3b6b47]" />}
                {t(INGREDIENTS[req].label, lang)}
              </span>
            );
          })}
        </div>
      </div>

      {circuitBreaker.active && !isComplete && (
        <div className="rounded-2xl bg-[var(--bloom-sage)]/70 border border-[var(--bloom-border-strong)] px-5 py-3.5 text-center">
          <p className="font-semibold text-[var(--bloom-text-primary)] flex items-center justify-center gap-2">
            <Sparkles className="w-5 h-5 text-[var(--bloom-accent)]" />
            {t(UI_COPY.circuitBreakerCalmTitle, lang)}
          </p>
        </div>
      )}

      {/* Mandai Basket Items */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5">
        {boardItems.map((itemKey) => {
          const isNeeded = targetItems.includes(itemKey);
          const alreadyPicked = picked.includes(itemKey);
          const isNextHint =
            circuitBreaker.active && !isComplete && missingTargets[0] === itemKey;
          const isDimmed =
            circuitBreaker.dimDistractors && !isComplete && !isNeeded && !alreadyPicked;

          return (
            <button
              key={itemKey}
              type="button"
              disabled={alreadyPicked || isComplete || isDimmed}
              onClick={() => handleToggleItem(itemKey)}
              className={`rounded-2xl border p-4 flex flex-col items-center justify-center gap-2 text-center min-h-[124px] transition-all duration-300 cursor-pointer ${
                alreadyPicked
                  ? 'bg-[var(--bloom-sage)] border-[#4e7a56] opacity-85'
                  : isNextHint
                    ? 'bg-[var(--bloom-sage)]/90 border-[#4e7a56] scale-[1.05] ring-4 ring-[#dde8dc] shadow-md'
                    : isDimmed
                      ? 'bg-[var(--bloom-card)] border-[var(--bloom-border)] opacity-25'
                      : 'bg-[var(--bloom-raised)] border-[var(--bloom-border-strong)] hover:border-[var(--bloom-accent)] hover:bg-[var(--bloom-blush)]/30 active:scale-[0.98]'
              }`}
            >
              <MandaiIllustration kind={itemKey} className="w-14 h-14" />
              <span className="text-base font-semibold text-[var(--bloom-text-primary)]">
                {t(INGREDIENTS[itemKey].label, lang)}
              </span>
            </button>
          );
        })}
      </div>

      {isComplete && (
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
