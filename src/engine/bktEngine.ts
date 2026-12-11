import type {
  BKTParameters,
  CircuitBreakerState,
  CognitiveDomain,
  CognitiveEvent,
  DomainBKTState,
  SundowningAssessment,
} from '../types/smriti';

export const DEFAULT_BKT_PARAMS: Record<CognitiveDomain, BKTParameters> = {
  auditory: { pInit: 0.45, pTransit: 0.14, pGuess: 0.22, pSlip: 0.12 },
  visual: { pInit: 0.5, pTransit: 0.15, pGuess: 0.2, pSlip: 0.1 },
  sequencing: { pInit: 0.42, pTransit: 0.13, pGuess: 0.18, pSlip: 0.12 },
  executive: { pInit: 0.48, pTransit: 0.14, pGuess: 0.2, pSlip: 0.11 },
};

export function clamp(val: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, val));
}

export function getTimeBucket(date = new Date()): CognitiveEvent['timeBucket'] {
  const hour = date.getHours();
  if (hour >= 5 && hour < 12) return 'morning';
  if (hour >= 12 && hour < 16) return 'afternoon';
  if (hour >= 16 && hour < 21) return 'evening';
  return 'night';
}

/**
 * Bayesian Knowledge Tracing (BKT) posterior update + DCDA difficulty tuning (1-5).
 * Incorporates sundowning cushion in evening/night hours so elders are never pushed
 * into frustration late in the day.
 */
export function updateBKTAndDifficulty(
  current: DomainBKTState,
  observedCorrect: boolean,
  latencyMs: number,
  consecutiveCorrectStreak: number,
  circuitBreakerTriggered: boolean,
  now = new Date()
): DomainBKTState {
  const params = DEFAULT_BKT_PARAMS[current.domain];
  const pL = clamp(current.pMastery, 0.05, 0.98);

  let posterior: number;
  if (observedCorrect) {
    const num = pL * (1 - params.pSlip);
    const den = num + (1 - pL) * params.pGuess;
    posterior = den > 0 ? num / den : pL;
  } else {
    const num = pL * params.pSlip;
    const den = num + (1 - pL) * (1 - params.pGuess);
    posterior = den > 0 ? num / den : pL;
  }

  // Apply transition probability
  let nextMastery = posterior + (1 - posterior) * params.pTransit;

  // Gentle latency modulation (fast confident recall gets tiny boost, slow struggle softens)
  if (observedCorrect && latencyMs < 4500) {
    nextMastery += 0.015;
  } else if (!observedCorrect && latencyMs > 12000) {
    nextMastery -= 0.015;
  }
  nextMastery = Number(clamp(nextMastery, 0.08, 0.97).toFixed(4));

  const timeBucket = getTimeBucket(now);
  const isSundowningWindow = timeBucket === 'evening' || timeBucket === 'night';

  // DCDA: Dynamic Cognitive Difficulty Adaptation (1 to 5)
  let nextDifficulty: number = current.difficulty;
  if (circuitBreakerTriggered) {
    nextDifficulty = Math.max(1, current.difficulty - 1);
  } else if (
    observedCorrect &&
    nextMastery >= 0.78 &&
    consecutiveCorrectStreak >= 2 &&
    (!isSundowningWindow || nextMastery >= 0.88)
  ) {
    nextDifficulty = Math.min(5, current.difficulty + 1);
  } else if (!observedCorrect && nextMastery <= 0.38) {
    nextDifficulty = Math.max(1, current.difficulty - 1);
  } else {
    // Map steady-state mastery band gently when no immediate edge trigger
    const targetBand = clamp(Math.round(nextMastery * 4.5 + 0.5), 1, 5);
    if (isSundowningWindow && targetBand > current.difficulty) {
      nextDifficulty = current.difficulty;
    } else if (Math.abs(targetBand - current.difficulty) >= 2) {
      nextDifficulty =
        targetBand > current.difficulty ? current.difficulty + 1 : current.difficulty - 1;
    }
  }

  const totalAttempts = current.attempts + 1;
  const nextAvgLatency = Math.round(
    (current.avgLatencyMs * current.attempts + Math.min(latencyMs, 30000)) / totalAttempts
  );

  return {
    domain: current.domain,
    pMastery: nextMastery,
    difficulty: clamp(nextDifficulty, 1, 5) as 1 | 2 | 3 | 4 | 5,
    attempts: totalAttempts,
    correctCount: current.correctCount + (observedCorrect ? 1 : 0),
    avgLatencyMs: nextAvgLatency,
    lastUpdated: now.toISOString(),
  };
}

/**
 * Anti-Agitation Circuit Breaker:
 * - Zero harsh error sounds on any mistake
 * - Activates after 2 consecutive mistakes: dims distractors, enlarges hitboxes,
 *   and signals UI to play a calming family voice prompt.
 */
export function createInitialCircuitBreaker(): CircuitBreakerState {
  return {
    consecutiveErrors: 0,
    active: false,
    dimDistractors: false,
    enlargeHitboxes: false,
    suppressErrorSound: true,
    triggerCountInSession: 0,
  };
}

export function stepCircuitBreaker(
  prev: CircuitBreakerState,
  wasCorrect: boolean
): CircuitBreakerState {
  if (wasCorrect) {
    return {
      consecutiveErrors: 0,
      active: false,
      dimDistractors: false,
      enlargeHitboxes: false,
      suppressErrorSound: true,
      triggerCountInSession: prev.triggerCountInSession,
    };
  }

  const nextErrors = prev.consecutiveErrors + 1;
  const shouldTrigger = nextErrors >= 2;
  return {
    consecutiveErrors: nextErrors,
    active: shouldTrigger,
    dimDistractors: shouldTrigger,
    enlargeHitboxes: shouldTrigger,
    suppressErrorSound: true,
    triggerCountInSession:
      shouldTrigger && !prev.active
        ? prev.triggerCountInSession + 1
        : prev.triggerCountInSession,
  };
}

/**
 * Analyzes patient telemetry across time buckets to detect Sundowning patterns
 * (late-afternoon/evening error spikes, latency surges, and circuit breaker activations).
 */
export function analyzeSundowning(events: CognitiveEvent[]): SundowningAssessment {
  const eveningEvents = events.filter(
    (e) => e.timeBucket === 'evening' || e.timeBucket === 'night'
  );
  const daytimeEvents = events.filter(
    (e) => e.timeBucket === 'morning' || e.timeBucket === 'afternoon'
  );

  const eveningErrorRate =
    eveningEvents.length > 0
      ? eveningEvents.filter((e) => !e.correct).length / eveningEvents.length
      : 0;
  const daytimeErrorRate =
    daytimeEvents.length > 0
      ? daytimeEvents.filter((e) => !e.correct).length / daytimeEvents.length
      : 0;

  const eveningCircuitBreakers = eveningEvents.filter(
    (e) => e.circuitBreakerTriggered
  ).length;

  const avgEveningLatencyMs =
    eveningEvents.length > 0
      ? Math.round(
          eveningEvents.reduce((acc, e) => acc + e.latencyMs, 0) / eveningEvents.length
        )
      : 0;

  const delta = eveningErrorRate - daytimeErrorRate;
  let riskLevel: SundowningAssessment['riskLevel'] = 'low';
  if (eveningCircuitBreakers >= 2 || (eveningEvents.length >= 3 && delta >= 0.25)) {
    riskLevel = 'elevated';
  } else if (eveningCircuitBreakers >= 1 || (eveningEvents.length >= 2 && delta >= 0.12)) {
    riskLevel = 'moderate';
  }

  const recommendation =
    riskLevel === 'elevated'
      ? {
          en: 'Evening agitation signals detected after 4:00 PM. Shift cognitive games to morning chai hours and enable soothing family voice reminiscence at dusk.',
          hi: 'शाम 4 बजे के बाद बेचैनी के संकेत दिखे हैं। संज्ञानात्मक खेल सुबह चाय के समय रखें और शाम को शांत पारिवारिक स्मृति सुनाएं।',
          mr: 'संध्याकाळी ४ नंतर अस्वस्थतेची चिन्हे दिसली आहेत. खेळ सकाळच्या चहाच्या वेळी ठेवा आणि संध्याकाळी कुटुंबाच्या आवाजातील शांत आठवणी ऐकवा.',
        }
      : riskLevel === 'moderate'
        ? {
            en: 'Mild evening fatigue observed. Keep dusk sessions at Difficulty 1–2 with warm lighting or High Contrast mode.',
            hi: 'शाम को हल्की थकान दिखी है। शाम के सत्र स्तर 1–2 पर सरल रखें।',
            mr: 'संध्याकाळी थोडा थकवा जाणवला आहे. संध्याकाळचा सराव पातळी १–२ वर सौम्य ठेवा.',
          }
        : {
            en: 'Steady cognitive calm across morning and evening sessions. Continue current routine.',
            hi: 'सुबह और शाम दोनों सत्रों में शांत और स्थिर प्रदर्शन है। वर्तमान दिनचर्या जारी रखें।',
            mr: 'सकाळ व संध्याकाळ दोन्ही वेळचा प्रतिसाद शांत आणि स्थिर आहे. सध्याची दिनचर्या सुरू ठेवा.',
          };

  return {
    riskLevel,
    eveningErrorRate: Number((eveningErrorRate * 100).toFixed(1)),
    daytimeErrorRate: Number((daytimeErrorRate * 100).toFixed(1)),
    eveningCircuitBreakers,
    avgEveningLatencyMs,
    recommendation,
  };
}
