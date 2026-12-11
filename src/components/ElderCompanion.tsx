import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Check,
  Clock,
  Heart,
  Lock,
  Music,
  Volume2,
  VolumeX,
  ArrowLeft,
  Sun,
  Compass,
  Grid2x2,
  ShoppingBasket,
  BookOpen,
  PhoneCall,
} from 'lucide-react';
import type {
  BloomTheme,
  CircuitBreakerState,
  CognitiveDomain,
  FamilyContact,
  LanguageCode,
  MedicationReminder,
  MemoryItem,
  PatientProfile,
} from '../types/smriti';
import { LANGUAGE_SHORT, t, UI_COPY } from '../i18n/translations';
import {
  isVoiceRecognitionSupported,
  listenForSimpleIntent,
  speakGentle,
  stopAllVoice,
} from '../audio/voiceService';
import { BreathingVoiceOrb } from './BreathingVoiceOrb';
import { AuditoryTablaGame } from './games/AuditoryTablaGame';
import { VisualSahyadriGame } from './games/VisualSahyadriGame';
import { SequencingPaithaniGame } from './games/SequencingPaithaniGame';
import { ExecutiveMandaiGame } from './games/ExecutiveMandaiGame';
import { MemorySceneIllustration } from './CulturalArt';

type CompanionStep =
  | 'welcome'
  | 'picker'
  | 'reminder'
  | 'game'
  | 'memory'
  | 'family'
  | 'complete';

interface ElderCompanionProps {
  patient: PatientProfile;
  lang: LanguageCode;
  theme: BloomTheme;
  voiceEnabled: boolean;
  reminders: MedicationReminder[];
  memories: MemoryItem[];
  contacts: FamilyContact[];
  circuitBreaker: CircuitBreakerState;
  onChangeLanguage: (lang: LanguageCode) => void;
  onToggleVoice: () => void;
  onCycleTheme: () => void;
  onOpenCaregiverLock: () => void;
  onReminderAction: (reminderId: string, action: 'taken' | 'snoozed') => void;
  onGameAttempt: (domain: CognitiveDomain, correct: boolean, latencyMs: number) => void;
  onResetCircuitBreaker: () => void;
  onFamilyConnect: (contact: FamilyContact) => void;
}

export const ElderCompanion: React.FC<ElderCompanionProps> = ({
  patient,
  lang,
  theme,
  voiceEnabled,
  reminders,
  memories,
  contacts,
  circuitBreaker,
  onChangeLanguage,
  onToggleVoice,
  onCycleTheme,
  onOpenCaregiverLock,
  onReminderAction,
  onGameAttempt,
  onResetCircuitBreaker,
  onFamilyConnect,
}) => {
  const [step, setStep] = useState<CompanionStep>('welcome');
  const [activeDomain, setActiveDomain] = useState<CognitiveDomain>('visual');
  const [memoryIdx, setMemoryIdx] = useState(0);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [smileSent, setSmileSent] = useState(false);

  const speechSupported = useMemo(() => isVoiceRecognitionSupported(), []);

  // Pick next pending reminder for this patient
  const patientReminders = useMemo(
    () => reminders.filter((r) => r.pseudoId === patient.pseudoId),
    [reminders, patient.pseudoId]
  );
  const activeReminder = useMemo(
    () => patientReminders.find((r) => r.status === 'pending') ?? patientReminders[0],
    [patientReminders]
  );

  const patientMemories = useMemo(
    () => memories.filter((m) => m.pseudoId === patient.pseudoId),
    [memories, patient.pseudoId]
  );
  const activeMemory = patientMemories[memoryIdx % Math.max(1, patientMemories.length)];

  const primaryContact = useMemo(
    () => contacts.find((c) => c.pseudoId === patient.pseudoId) ?? contacts[0],
    [contacts, patient.pseudoId]
  );

  // Recommend lowest-mastery domain for today's gentle practice
  const recommendedDomain = useMemo<CognitiveDomain>(() => {
    const entries = Object.values(patient.bkt);
    entries.sort((a, b) => a.pMastery - b.pMastery);
    return entries[0]?.domain ?? 'visual';
  }, [patient.bkt]);

  const speakPrompt = useCallback(
    (text: string, customAudioDataUrl?: string) => {
      speakGentle({
        text,
        lang,
        enabled: voiceEnabled,
        customAudioDataUrl,
        onStart: () => setIsSpeaking(true),
        onEnd: () => setIsSpeaking(false),
      });
    },
    [lang, voiceEnabled]
  );

  const getGreeting = () => {
    const hr = new Date().getHours();
    if (hr < 12) return t(UI_COPY.greetingMorning, lang);
    if (hr < 17) return t(UI_COPY.greetingAfternoon, lang);
    return t(UI_COPY.greetingEvening, lang);
  };

  // Speak step prompt softly when step or language changes
  const getStepNarration = useCallback((): { text: string; audioUrl?: string } => {
    switch (step) {
      case 'welcome':
        return {
          text: `${getGreeting()}, ${t(patient.honorific, lang)}. ${t(UI_COPY.welcomeTitle, lang)} ${t(UI_COPY.welcomeBody, lang)}`,
        };
      case 'picker':
        return {
          text: `${t(UI_COPY.activityPickerTitle, lang)} ${t(UI_COPY.activityPickerSub, lang)}`,
        };
      case 'reminder':
        if (activeReminder) {
          return {
            text: t(activeReminder.voicePromptText, lang),
            audioUrl: activeReminder.customAudioDataUrl,
          };
        }
        return { text: t(UI_COPY.medicationCheckTitle, lang) };
      case 'memory':
        if (activeMemory) {
          return {
            text: `${t(activeMemory.title, lang)}. ${t(activeMemory.familyVoicePrompt, lang)}`,
            audioUrl: activeMemory.customAudioDataUrl,
          };
        }
        return { text: t(UI_COPY.memoryAlbumTitle, lang) };
      case 'family':
        return { text: t(UI_COPY.familyConnectDesc, lang) };
      case 'complete':
        return {
          text: `${t(UI_COPY.allDoneTodayTitle, lang)}. ${t(UI_COPY.allDoneTodayBody, lang)}`,
        };
      case 'game':
      default:
        return { text: t(getGameTitle(activeDomain), lang) };
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step, lang, patient.honorific, activeReminder, activeMemory, activeDomain]);

  useEffect(() => {
    if (step !== 'game') {
      const { text, audioUrl } = getStepNarration();
      speakPrompt(text, audioUrl);
    }
    return () => stopAllVoice();
  }, [step, lang, memoryIdx, getStepNarration, speakPrompt]);

  // Play calming family voice automatically when Circuit Breaker triggers
  useEffect(() => {
    if (circuitBreaker.active) {
      const calmingText =
        activeMemory?.familyVoicePrompt
          ? `${t(UI_COPY.circuitBreakerCalmTitle, lang)}. ${t(activeMemory.familyVoicePrompt, lang)}`
          : `${t(UI_COPY.circuitBreakerCalmTitle, lang)}. ${t(UI_COPY.circuitBreakerCalmMessage, lang)}`;
      speakPrompt(calmingText, activeMemory?.customAudioDataUrl);
    }
  }, [circuitBreaker.active, circuitBreaker.triggerCountInSession, activeMemory, lang, speakPrompt]);

  const handleToggleListen = () => {
    if (isListening) {
      setIsListening(false);
      return;
    }
    setIsListening(true);
    listenForSimpleIntent(
      lang,
      (intent) => {
        setIsListening(false);
        if (intent === 'repeat') {
          const { text, audioUrl } = getStepNarration();
          speakPrompt(text, audioUrl);
        } else if (intent === 'yes' || intent === 'next') {
          if (step === 'welcome') {
            setActiveDomain(recommendedDomain);
            setStep(activeReminder ? 'reminder' : 'game');
          } else if (step === 'reminder' && activeReminder) {
            onReminderAction(activeReminder.id, 'taken');
            setActiveDomain(recommendedDomain);
            setStep('game');
          } else if (step === 'memory') {
            setStep('family');
          } else if (step === 'family' && primaryContact) {
            onFamilyConnect(primaryContact);
            setSmileSent(true);
          }
        } else if (intent === 'no') {
          if (step === 'reminder' && activeReminder) {
            onReminderAction(activeReminder.id, 'snoozed');
            setActiveDomain(recommendedDomain);
            setStep('game');
          } else if (step === 'welcome') {
            setStep('picker');
          }
        }
      },
      () => setIsListening(false)
    );
  };

  const stepIndexMap: Record<CompanionStep, number> = {
    welcome: 1,
    picker: 1,
    reminder: 2,
    game: 3,
    memory: 4,
    family: 5,
    complete: 5,
  };

  const gameMetaList: Array<{
    domain: CognitiveDomain;
    title: { readonly en: string; readonly hi: string; readonly mr: string };
    desc: { readonly en: string; readonly hi: string; readonly mr: string };
    icon: React.ReactNode;
  }> = [
    {
      domain: 'auditory',
      title: UI_COPY.gameAuditoryTitle,
      desc: UI_COPY.gameAuditoryDesc,
      icon: <Music className="w-6 h-6 text-[var(--bloom-accent)]" />,
    },
    {
      domain: 'visual',
      title: UI_COPY.gameVisualTitle,
      desc: UI_COPY.gameVisualDesc,
      icon: <Compass className="w-6 h-6 text-[var(--bloom-accent)]" />,
    },
    {
      domain: 'sequencing',
      title: UI_COPY.gameSequencingTitle,
      desc: UI_COPY.gameSequencingDesc,
      icon: <Grid2x2 className="w-6 h-6 text-[var(--bloom-accent)]" />,
    },
    {
      domain: 'executive',
      title: UI_COPY.gameExecutiveTitle,
      desc: UI_COPY.gameExecutiveDesc,
      icon: <ShoppingBasket className="w-6 h-6 text-[var(--bloom-accent)]" />,
    },
  ];

  const startGame = (domain: CognitiveDomain) => {
    onResetCircuitBreaker();
    setActiveDomain(domain);
    setStep('game');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bloom-canvas)] text-[var(--bloom-text-primary)]">
      {/* Ultra-Minimal Top Companion Header (No bottom tab bar!) */}
      <header className="w-full max-w-3xl mx-auto px-4 sm:px-6 pt-4 pb-2 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-full bg-[var(--bloom-blush)] border border-[var(--bloom-border)] flex items-center justify-center">
            <img src="./icon.svg" alt="" className="w-6 h-6" />
          </div>
          <div>
            <span className="font-editorial text-lg tracking-tight text-[var(--bloom-text-primary)]">
              {t(UI_COPY.appName, lang)}
            </span>
            <span className="hidden sm:inline text-xs text-[var(--bloom-text-secondary)] ml-2">
              • {t(UI_COPY.stepOf, lang)} {stepIndexMap[step]} {t(UI_COPY.of, lang)} 5
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Strictly 3 Languages Switcher */}
          <div
            className="inline-flex rounded-full p-0.5 bg-[var(--bloom-card)] border border-[var(--bloom-border-strong)]"
            role="group"
            aria-label="Language"
          >
            {(['en', 'hi', 'mr'] as LanguageCode[]).map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => onChangeLanguage(code)}
                className={`px-2.5 py-1 rounded-full text-xs font-semibold transition cursor-pointer ${
                  lang === code
                    ? 'bg-[var(--bloom-accent)] text-white'
                    : 'text-[var(--bloom-text-secondary)] hover:text-[var(--bloom-text-primary)]'
                }`}
              >
                {LANGUAGE_SHORT[code]}
              </button>
            ))}
          </div>

          {/* Gentle Visual Contrast Comfort Toggle */}
          <button
            type="button"
            onClick={onCycleTheme}
            title={`Theme: ${theme}`}
            aria-label="Switch paper contrast"
            className="w-9 h-9 rounded-full bloom-raised flex items-center justify-center text-[var(--bloom-text-secondary)] hover:text-[var(--bloom-text-primary)] cursor-pointer"
          >
            <Sun className="w-4 h-4" />
          </button>

          {/* Voice Guidance Mute/Unmute */}
          <button
            type="button"
            onClick={onToggleVoice}
            aria-label={voiceEnabled ? 'Mute voice guidance' : 'Enable voice guidance'}
            className="w-9 h-9 rounded-full bloom-raised flex items-center justify-center text-[var(--bloom-text-secondary)] hover:text-[var(--bloom-text-primary)] cursor-pointer"
          >
            {voiceEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>

          {/* Subtle Top-Corner Lock Icon for Caregiver / ASHA Mode */}
          <button
            type="button"
            onClick={() => {
              stopAllVoice();
              onOpenCaregiverLock();
            }}
            aria-label={t(UI_COPY.unlockCaregiverTitle, lang)}
            title={t(UI_COPY.unlockCaregiverTitle, lang)}
            className="w-9 h-9 rounded-full bloom-raised flex items-center justify-center text-[var(--bloom-text-secondary)] hover:text-[var(--bloom-accent)] cursor-pointer"
          >
            <Lock className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Single-Focus Full-Screen Card Flow */}
      <main className="flex-1 flex items-center justify-center px-4 sm:px-6 py-4 sm:py-8">
        <section className="bloom-card w-full max-w-2xl rounded-[28px] p-6 sm:p-10 flex flex-col items-center">
          {/* Central Breathing / Voice Orb */}
          <BreathingVoiceOrb
            isSpeaking={isSpeaking}
            isListening={isListening}
            isCalming={step === 'game' && circuitBreaker.active}
            lang={lang}
            speechSupported={speechSupported}
            onTapOrb={() => {
              const { text, audioUrl } = getStepNarration();
              speakPrompt(text, audioUrl);
            }}
            onToggleListen={handleToggleListen}
          />

          {/* STEP 1: WELCOME */}
          {step === 'welcome' && (
            <div className="w-full text-center space-y-6 mt-2">
              <div className="space-y-2">
                <p className="text-sm font-semibold uppercase tracking-widest text-[var(--bloom-accent)]">
                  {getGreeting()}, {t(patient.honorific, lang)}
                </p>
                <h1 className="text-3xl sm:text-4xl font-editorial text-[var(--bloom-text-primary)] leading-snug">
                  {t(UI_COPY.welcomeTitle, lang)}
                </h1>
                <p className="text-lg text-[var(--bloom-text-secondary)] max-w-lg mx-auto leading-relaxed">
                  {t(UI_COPY.welcomeBody, lang)}
                </p>
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    if (activeReminder && activeReminder.status === 'pending') {
                      setStep('reminder');
                    } else {
                      startGame(recommendedDomain);
                    }
                  }}
                  className="w-full sm:w-auto min-w-[230px] min-h-[60px] rounded-full px-8 py-4 text-lg font-semibold bg-[var(--bloom-accent)] hover:bg-[var(--bloom-accent-hover)] text-white shadow-sm transition cursor-pointer"
                >
                  {t(UI_COPY.yesReady, lang)}
                </button>
                <button
                  type="button"
                  onClick={() => setStep('picker')}
                  className="w-full sm:w-auto min-w-[210px] min-h-[60px] rounded-full px-7 py-4 text-lg font-medium bloom-raised text-[var(--bloom-text-primary)] hover:bg-[var(--bloom-blush)]/40 transition cursor-pointer"
                >
                  {t(UI_COPY.chooseAnotherActivity, lang)}
                </button>
              </div>
            </div>
          )}

          {/* OPTIONAL CALM SINGLE-COLUMN ACTIVITY PICKER */}
          {step === 'picker' && (
            <div className="w-full space-y-5 mt-2">
              <div className="text-center">
                <h1 className="text-2xl sm:text-3xl font-editorial text-[var(--bloom-text-primary)]">
                  {t(UI_COPY.activityPickerTitle, lang)}
                </h1>
                <p className="text-base text-[var(--bloom-text-secondary)] mt-1">
                  {t(UI_COPY.activityPickerSub, lang)}
                </p>
              </div>

              <div className="space-y-3">
                {gameMetaList.map((g) => (
                  <button
                    key={g.domain}
                    type="button"
                    onClick={() => startGame(g.domain)}
                    className="w-full rounded-2xl bloom-raised p-4 sm:p-5 flex items-center gap-4 text-left hover:border-[var(--bloom-accent)] hover:bg-[var(--bloom-blush)]/30 transition cursor-pointer"
                  >
                    <div className="w-12 h-12 rounded-2xl bg-[var(--bloom-blush)]/70 flex items-center justify-center shrink-0">
                      {g.icon}
                    </div>
                    <div className="flex-1">
                      <div className="text-lg font-semibold text-[var(--bloom-text-primary)]">
                        {t(g.title, lang)}
                      </div>
                      <div className="text-sm text-[var(--bloom-text-secondary)]">
                        {t(g.desc, lang)}
                      </div>
                    </div>
                  </button>
                ))}

                <button
                  type="button"
                  onClick={() => setStep('memory')}
                  className="w-full rounded-2xl bloom-raised p-4 sm:p-5 flex items-center gap-4 text-left hover:border-[var(--bloom-accent)] hover:bg-[var(--bloom-lavender)]/40 transition cursor-pointer"
                >
                  <div className="w-12 h-12 rounded-2xl bg-[var(--bloom-lavender)] flex items-center justify-center shrink-0">
                    <BookOpen className="w-6 h-6 text-[var(--bloom-accent)]" />
                  </div>
                  <div className="flex-1">
                    <div className="text-lg font-semibold text-[var(--bloom-text-primary)]">
                      {t(UI_COPY.memoryAlbumTitle, lang)}
                    </div>
                    <div className="text-sm text-[var(--bloom-text-secondary)]">
                      {t(UI_COPY.memoryAlbumDesc, lang)}
                    </div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setStep('reminder')}
                  className="w-full rounded-2xl bloom-raised p-4 sm:p-5 flex items-center gap-4 text-left hover:border-[var(--bloom-accent)] hover:bg-[var(--bloom-sage)]/45 transition cursor-pointer"
                >
                  <div className="w-12 h-12 rounded-2xl bg-[var(--bloom-sage)] flex items-center justify-center shrink-0">
                    <Clock className="w-6 h-6 text-[#3b6b47]" />
                  </div>
                  <div className="flex-1">
                    <div className="text-lg font-semibold text-[var(--bloom-text-primary)]">
                      {t(UI_COPY.medicationCheckTitle, lang)}
                    </div>
                    <div className="text-sm text-[var(--bloom-text-secondary)]">
                      {activeReminder ? t(activeReminder.title, lang) : ''}
                    </div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setSmileSent(false);
                    setStep('family');
                  }}
                  className="w-full rounded-2xl bloom-raised p-4 sm:p-5 flex items-center gap-4 text-left hover:border-[var(--bloom-accent)] hover:bg-[var(--bloom-blush)]/30 transition cursor-pointer"
                >
                  <div className="w-12 h-12 rounded-2xl bg-[var(--bloom-blush)] flex items-center justify-center shrink-0">
                    <PhoneCall className="w-6 h-6 text-[var(--bloom-accent)]" />
                  </div>
                  <div className="flex-1">
                    <div className="text-lg font-semibold text-[var(--bloom-text-primary)]">
                      {t(UI_COPY.familyConnectTitle, lang)}
                    </div>
                    <div className="text-sm text-[var(--bloom-text-secondary)]">
                      {t(UI_COPY.familyConnectDesc, lang)}
                    </div>
                  </div>
                </button>
              </div>

              <div className="flex justify-center pt-1">
                <button
                  type="button"
                  onClick={() => setStep('welcome')}
                  className="inline-flex items-center gap-2 text-sm font-medium text-[var(--bloom-text-secondary)] hover:text-[var(--bloom-text-primary)] cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                  {t(UI_COPY.backToWelcome, lang)}
                </button>
              </div>
            </div>
          )}

          {/* STEP 2: MEDICATION / HYDRATION REMINDER */}
          {step === 'reminder' && activeReminder && (
            <div className="w-full text-center space-y-6 mt-2">
              <div className="inline-flex items-center gap-2 rounded-full bg-[var(--bloom-sage)] px-4 py-1.5 text-sm font-semibold text-[#2c4f33]">
                <Clock className="w-4 h-4" />
                {activeReminder.scheduleTime}
              </div>

              <div className="space-y-2">
                <h1 className="text-2xl sm:text-3xl font-editorial text-[var(--bloom-text-primary)]">
                  {t(activeReminder.title, lang)}
                </h1>
                <p className="text-lg text-[var(--bloom-text-secondary)] max-w-md mx-auto leading-relaxed">
                  “{t(activeReminder.voicePromptText, lang)}”
                </p>
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    onReminderAction(activeReminder.id, 'taken');
                    startGame(recommendedDomain);
                  }}
                  className="w-full sm:w-auto min-w-[220px] min-h-[60px] rounded-full px-8 py-4 text-lg font-semibold bg-[var(--bloom-accent)] hover:bg-[var(--bloom-accent-hover)] text-white shadow-sm inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Check className="w-5 h-5" />
                  {t(UI_COPY.yesTookIt, lang)}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    onReminderAction(activeReminder.id, 'snoozed');
                    startGame(recommendedDomain);
                  }}
                  className="w-full sm:w-auto min-w-[210px] min-h-[60px] rounded-full px-7 py-4 text-lg font-medium bloom-raised text-[var(--bloom-text-primary)] hover:bg-[var(--bloom-blush)]/40 cursor-pointer"
                >
                  {t(UI_COPY.remindLater, lang)}
                </button>
              </div>
            </div>
          )}

          {/* STEP 3: ONE ACTIVE COGNITIVE GAME */}
          {step === 'game' && (
            <div className="w-full space-y-4 mt-1">
              <div className="text-center">
                <span className="inline-block text-xs font-semibold uppercase tracking-widest text-[var(--bloom-text-secondary)]">
                  {t(getGameTitle(activeDomain), lang)} •{' '}
                  {t({ en: 'Gentle Level', hi: 'स्तर', mr: 'पातळी' }, lang)}{' '}
                  {patient.bkt[activeDomain].difficulty}
                </span>
              </div>

              {activeDomain === 'auditory' && (
                <AuditoryTablaGame
                  difficulty={patient.bkt.auditory.difficulty}
                  lang={lang}
                  circuitBreaker={circuitBreaker}
                  onAttempt={(correct, latencyMs) =>
                    onGameAttempt('auditory', correct, latencyMs)
                  }
                  onRoundComplete={() => setStep('memory')}
                  onSpeakCue={(text) => speakPrompt(text)}
                />
              )}

              {activeDomain === 'visual' && (
                <VisualSahyadriGame
                  difficulty={patient.bkt.visual.difficulty}
                  lang={lang}
                  circuitBreaker={circuitBreaker}
                  onAttempt={(correct, latencyMs) =>
                    onGameAttempt('visual', correct, latencyMs)
                  }
                  onRoundComplete={() => setStep('memory')}
                  onSpeakCue={(text) => speakPrompt(text)}
                />
              )}

              {activeDomain === 'sequencing' && (
                <SequencingPaithaniGame
                  difficulty={patient.bkt.sequencing.difficulty}
                  lang={lang}
                  circuitBreaker={circuitBreaker}
                  onAttempt={(correct, latencyMs) =>
                    onGameAttempt('sequencing', correct, latencyMs)
                  }
                  onRoundComplete={() => setStep('memory')}
                  onSpeakCue={(text) => speakPrompt(text)}
                />
              )}

              {activeDomain === 'executive' && (
                <ExecutiveMandaiGame
                  difficulty={patient.bkt.executive.difficulty}
                  lang={lang}
                  circuitBreaker={circuitBreaker}
                  onAttempt={(correct, latencyMs) =>
                    onGameAttempt('executive', correct, latencyMs)
                  }
                  onRoundComplete={() => setStep('memory')}
                  onSpeakCue={(text) => speakPrompt(text)}
                />
              )}

              <div className="flex items-center justify-between pt-2">
                <button
                  type="button"
                  onClick={() => setStep('picker')}
                  className="text-sm font-medium text-[var(--bloom-text-secondary)] hover:text-[var(--bloom-text-primary)] cursor-pointer"
                >
                  {t(UI_COPY.chooseAnotherActivity, lang)}
                </button>
                <button
                  type="button"
                  onClick={() => setStep('memory')}
                  className="text-sm font-medium text-[var(--bloom-accent)] hover:underline cursor-pointer"
                >
                  {t(UI_COPY.notNow, lang)} →
                </button>
              </div>
            </div>
          )}

          {/* STEP 4: SMRITI KATHA MEMORY ALBUM */}
          {step === 'memory' && activeMemory && (
            <div className="w-full space-y-5 mt-2">
              <div className="text-center">
                <p className="text-xs font-semibold uppercase tracking-widest text-[var(--bloom-accent)]">
                  {t(activeMemory.eraOrPlace, lang)}
                </p>
                <h1 className="text-2xl sm:text-3xl font-editorial text-[var(--bloom-text-primary)] mt-1">
                  {t(activeMemory.title, lang)}
                </h1>
              </div>

              <div className="rounded-2xl overflow-hidden border border-[var(--bloom-border)] bg-[var(--bloom-raised)]">
                {activeMemory.imageDataUrl ? (
                  <img
                    src={activeMemory.imageDataUrl}
                    alt={t(activeMemory.title, lang)}
                    className="w-full h-48 object-cover"
                  />
                ) : (
                  <MemorySceneIllustration kind={activeMemory.illustrationKey} />
                )}
              </div>

              <p className="text-lg text-[var(--bloom-text-primary)] leading-relaxed text-center">
                {t(activeMemory.story, lang)}
              </p>

              <div className="rounded-2xl bg-[var(--bloom-blush)]/45 border border-[var(--bloom-border)] p-4 text-center">
                <p className="text-sm font-medium text-[var(--bloom-text-secondary)]">
                  “{t(activeMemory.familyVoicePrompt, lang)}”
                </p>
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => setMemoryIdx((i) => i + 1)}
                  className="w-full sm:w-auto min-h-[56px] rounded-full px-7 py-3.5 text-base font-medium bloom-raised text-[var(--bloom-text-primary)] hover:bg-[var(--bloom-lavender)]/40 cursor-pointer"
                >
                  {t({ en: 'Another memory', hi: 'एक और याद', mr: 'पुढची आठवण' }, lang)}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSmileSent(false);
                    setStep('family');
                  }}
                  className="w-full sm:w-auto min-w-[200px] min-h-[56px] rounded-full px-8 py-3.5 text-lg font-semibold bg-[var(--bloom-accent)] hover:bg-[var(--bloom-accent-hover)] text-white shadow-sm cursor-pointer"
                >
                  {t(UI_COPY.nextStep, lang)}
                </button>
              </div>
            </div>
          )}

          {/* STEP 5: FAMILY CONNECT */}
          {step === 'family' && primaryContact && (
            <div className="w-full text-center space-y-6 mt-2">
              <div className="space-y-2">
                <p className="text-xs font-semibold uppercase tracking-widest text-[var(--bloom-accent)]">
                  {t(primaryContact.relation, lang)} • {primaryContact.maskedPhone}
                </p>
                <h1 className="text-2xl sm:text-3xl font-editorial text-[var(--bloom-text-primary)]">
                  {t(primaryContact.displayLabel, lang)}
                </h1>
                <p className="text-lg text-[var(--bloom-text-secondary)] max-w-md mx-auto">
                  {t(UI_COPY.familyConnectDesc, lang)}
                </p>
              </div>

              {smileSent && (
                <div className="rounded-2xl bg-[var(--bloom-sage)]/80 border border-[#4e7a56]/30 p-4 text-[var(--bloom-text-primary)] font-medium">
                  {t(UI_COPY.smileSentConfirm, lang)}
                </div>
              )}

              <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5">
                <button
                  type="button"
                  onClick={() => {
                    onFamilyConnect(primaryContact);
                    setSmileSent(true);
                    speakPrompt(t(UI_COPY.smileSentConfirm, lang));
                  }}
                  className="w-full sm:w-auto min-w-[230px] min-h-[60px] rounded-full px-8 py-4 text-lg font-semibold bg-[var(--bloom-accent)] hover:bg-[var(--bloom-accent-hover)] text-white shadow-sm inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Heart className="w-5 h-5" />
                  {t(UI_COPY.sendSmile, lang)}
                </button>

                <button
                  type="button"
                  onClick={() => setStep('complete')}
                  className="w-full sm:w-auto min-w-[180px] min-h-[60px] rounded-full px-7 py-4 text-lg font-medium bloom-raised text-[var(--bloom-text-primary)] hover:bg-[var(--bloom-blush)]/40 cursor-pointer"
                >
                  {t(UI_COPY.nextStep, lang)}
                </button>
              </div>
            </div>
          )}

          {/* STEP 6: PEACEFUL SESSION COMPLETE */}
          {step === 'complete' && (
            <div className="w-full text-center space-y-6 mt-2">
              <div className="space-y-2">
                <h1 className="text-3xl font-editorial text-[var(--bloom-text-primary)]">
                  {t(UI_COPY.allDoneTodayTitle, lang)}
                </h1>
                <p className="text-lg text-[var(--bloom-text-secondary)] max-w-md mx-auto leading-relaxed">
                  {t(UI_COPY.allDoneTodayBody, lang)}
                </p>
              </div>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => setStep('welcome')}
                  className="w-full sm:w-auto min-w-[220px] min-h-[58px] rounded-full px-8 py-4 text-lg font-semibold bg-[var(--bloom-accent)] hover:bg-[var(--bloom-accent-hover)] text-white shadow-sm cursor-pointer"
                >
                  {t(UI_COPY.backToWelcome, lang)}
                </button>
                <button
                  type="button"
                  onClick={() => setStep('picker')}
                  className="w-full sm:w-auto min-w-[220px] min-h-[58px] rounded-full px-7 py-4 text-lg font-medium bloom-raised text-[var(--bloom-text-primary)] cursor-pointer"
                >
                  {t(UI_COPY.chooseAnotherActivity, lang)}
                </button>
              </div>
            </div>
          )}
        </section>
      </main>
    </div>
  );
};

function getGameTitle(domain: CognitiveDomain) {
  switch (domain) {
    case 'auditory':
      return UI_COPY.gameAuditoryTitle;
    case 'visual':
      return UI_COPY.gameVisualTitle;
    case 'sequencing':
      return UI_COPY.gameSequencingTitle;
    case 'executive':
      return UI_COPY.gameExecutiveTitle;
  }
}
