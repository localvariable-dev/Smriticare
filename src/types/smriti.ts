export type LanguageCode = 'en' | 'hi' | 'mr';

export type BloomTheme = 'default' | 'rose-warmth' | 'high-contrast';

export type CognitiveDomain = 'auditory' | 'visual' | 'sequencing' | 'executive';

export type AppMode = 'elder' | 'caregiver';

export interface LocalizedText {
  en: string;
  hi: string;
  mr: string;
}

export interface BKTParameters {
  pInit: number;
  pTransit: number;
  pGuess: number;
  pSlip: number;
}

export interface DomainBKTState {
  domain: CognitiveDomain;
  pMastery: number;
  difficulty: 1 | 2 | 3 | 4 | 5;
  attempts: number;
  correctCount: number;
  avgLatencyMs: number;
  lastUpdated: string;
}

export interface PatientProfile {
  pseudoId: string; // e.g. SMR-MH-104 (zero raw PII)
  honorific: LocalizedText; // e.g. Aaji / Aajoba
  cohortRegion: string; // Block/District level only, e.g. Satara Block, MH
  preferredLanguage: LanguageCode;
  ageBand: '65-74' | '75-84' | '85+';
  caregiverRelation: LocalizedText;
  bkt: Record<CognitiveDomain, DomainBKTState>;
  calmIndex: number; // 0-100
  lastSyncAt: string;
}

export interface CognitiveEvent {
  id: string;
  pseudoId: string;
  domain: CognitiveDomain;
  difficulty: 1 | 2 | 3 | 4 | 5;
  correct: boolean;
  latencyMs: number;
  consecutiveErrors: number;
  circuitBreakerTriggered: boolean;
  pMasteryAfter: number;
  timeBucket: 'morning' | 'afternoon' | 'evening' | 'night';
  timestamp: string;
  synced: boolean;
}

export interface MedicationReminder {
  id: string;
  pseudoId: string;
  category: 'medication' | 'hydration';
  title: LocalizedText;
  scheduleTime: string; // e.g. "08:30"
  period: 'morning' | 'afternoon' | 'evening';
  voicePromptText: LocalizedText;
  customAudioDataUrl?: string;
  status: 'pending' | 'taken' | 'snoozed';
  lastActedAt?: string;
}

export interface MemoryItem {
  id: string;
  pseudoId: string;
  title: LocalizedText;
  story: LocalizedText;
  eraOrPlace: LocalizedText;
  illustrationKey: 'veranda-chai' | 'ganesh-modak' | 'godavari-aarti' | 'paithani-wedding' | 'sahyadri-monsoon';
  imageDataUrl?: string;
  familyVoicePrompt: LocalizedText;
  customAudioDataUrl?: string;
  createdAt: string;
}

export interface FamilyContact {
  id: string;
  pseudoId: string;
  relation: LocalizedText;
  displayLabel: LocalizedText;
  maskedPhone: string; // e.g. "+91 ••••••1947"
  lastContactedAt?: string;
}

export interface DeltaSyncPacket {
  packetId: string;
  pseudoId: string;
  createdAt: string;
  eventCount: number;
  domainMasterySnapshot: Record<CognitiveDomain, number>;
  adherenceCompleted: number;
  adherenceTotal: number;
  circuitBreakerCount: number;
  status: 'pending' | 'synced';
  syncedAt?: string;
  transport: 'local-queue' | 'api-gateway';
}

export interface IvrCallbackLog {
  id: string;
  pseudoId: string;
  maskedPhone: string;
  triggerType: 'missed-call-ivr' | 'family-connect';
  language: LanguageCode;
  status: 'queued-offline' | 'dispatched' | 'completed';
  summary: string;
  timestamp: string;
}

export interface SundowningAssessment {
  riskLevel: 'low' | 'moderate' | 'elevated';
  eveningErrorRate: number;
  daytimeErrorRate: number;
  eveningCircuitBreakers: number;
  avgEveningLatencyMs: number;
  recommendation: LocalizedText;
}

export interface CircuitBreakerState {
  consecutiveErrors: number;
  active: boolean;
  dimDistractors: boolean;
  enlargeHitboxes: boolean;
  suppressErrorSound: boolean;
  triggerCountInSession: number;
}
