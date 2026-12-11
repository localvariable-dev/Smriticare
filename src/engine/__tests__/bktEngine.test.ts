import { describe, expect, it } from 'vitest';
import {
  analyzeSundowning,
  createInitialCircuitBreaker,
  stepCircuitBreaker,
  updateBKTAndDifficulty,
} from '../bktEngine';
import { createSeedSnapshot } from '../../storage/smritiDb';
import type { CognitiveEvent, DomainBKTState } from '../../types/smriti';

describe('BKT & DCDA Adaptive Engine', () => {
  const baseState: DomainBKTState = {
    domain: 'auditory',
    pMastery: 0.55,
    difficulty: 2,
    attempts: 5,
    correctCount: 3,
    avgLatencyMs: 4000,
    lastUpdated: new Date().toISOString(),
  };

  it('increases mastery on correct response and decreases on error', () => {
    const morning = new Date('2026-12-11T09:30:00');
    const up = updateBKTAndDifficulty(baseState, true, 3200, 1, false, morning);
    const down = updateBKTAndDifficulty(baseState, false, 6500, 0, false, morning);

    expect(up.pMastery).toBeGreaterThan(baseState.pMastery);
    expect(down.pMastery).toBeLessThan(baseState.pMastery);
    expect(up.attempts).toBe(6);
    expect(up.correctCount).toBe(4);
  });

  it('raises difficulty up to max 5 when mastery >= 0.78 and streak >= 2 during daytime', () => {
    const morning = new Date('2026-12-11T10:00:00');
    const highState: DomainBKTState = {
      ...baseState,
      pMastery: 0.76,
      difficulty: 3,
    };
    const next = updateBKTAndDifficulty(highState, true, 2800, 2, false, morning);
    expect(next.pMastery).toBeGreaterThanOrEqual(0.78);
    expect(next.difficulty).toBe(4);
  });

  it('lowers difficulty when anti-agitation circuit breaker triggers', () => {
    const morning = new Date('2026-12-11T10:00:00');
    const next = updateBKTAndDifficulty(baseState, false, 9000, 0, true, morning);
    expect(next.difficulty).toBe(1);
  });
});

describe('Anti-Agitation Circuit Breaker', () => {
  it('triggers after 2 consecutive mistakes and resets on success', () => {
    let cb = createInitialCircuitBreaker();
    expect(cb.suppressErrorSound).toBe(true);
    expect(cb.active).toBe(false);

    cb = stepCircuitBreaker(cb, false);
    expect(cb.consecutiveErrors).toBe(1);
    expect(cb.active).toBe(false);
    expect(cb.dimDistractors).toBe(false);

    cb = stepCircuitBreaker(cb, false);
    expect(cb.consecutiveErrors).toBe(2);
    expect(cb.active).toBe(true);
    expect(cb.dimDistractors).toBe(true);
    expect(cb.enlargeHitboxes).toBe(true);
    expect(cb.triggerCountInSession).toBe(1);

    cb = stepCircuitBreaker(cb, true);
    expect(cb.consecutiveErrors).toBe(0);
    expect(cb.active).toBe(false);
    expect(cb.dimDistractors).toBe(false);
  });
});

describe('Sundowning Risk Analyzer & Privacy Check', () => {
  it('flags elevated sundowning risk when evening errors and circuit breakers spike', () => {
    const events: CognitiveEvent[] = [
      {
        id: '1',
        pseudoId: 'SMR-MH-104',
        domain: 'visual',
        difficulty: 2,
        correct: true,
        latencyMs: 3000,
        consecutiveErrors: 0,
        circuitBreakerTriggered: false,
        pMasteryAfter: 0.7,
        timeBucket: 'morning',
        timestamp: '2026-12-11T09:00:00Z',
        synced: true,
      },
      {
        id: '2',
        pseudoId: 'SMR-MH-104',
        domain: 'sequencing',
        difficulty: 2,
        correct: false,
        latencyMs: 9100,
        consecutiveErrors: 2,
        circuitBreakerTriggered: true,
        pMasteryAfter: 0.5,
        timeBucket: 'evening',
        timestamp: '2026-12-11T18:30:00Z',
        synced: false,
      },
      {
        id: '3',
        pseudoId: 'SMR-MH-104',
        domain: 'auditory',
        difficulty: 2,
        correct: false,
        latencyMs: 8500,
        consecutiveErrors: 2,
        circuitBreakerTriggered: true,
        pMasteryAfter: 0.45,
        timeBucket: 'evening',
        timestamp: '2026-12-11T19:00:00Z',
        synced: false,
      },
    ];
    const report = analyzeSundowning(events);
    expect(report.riskLevel).toBe('elevated');
    expect(report.eveningCircuitBreakers).toBe(2);
    expect(report.eveningErrorRate).toBe(100);
  });

  it('uses pseudo-IDs with no raw PII in delta sync packets', () => {
    const seed = createSeedSnapshot();
    expect(seed.patients.every((p) => p.pseudoId.startsWith('SMR-'))).toBe(true);
    for (const pkt of seed.deltaPackets) {
      const serialized = JSON.stringify(pkt);
      expect(serialized).not.toMatch(/aadhaar|email|address/i);
    }
  });
});
