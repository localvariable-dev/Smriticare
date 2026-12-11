import React, { useMemo, useRef, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowLeft,
  BellRing,
  BookOpen,
  CheckCircle2,
  CloudOff,
  CloudUpload,
  Mic,
  Palette,
  PhoneCall,
  Plus,
  RefreshCw,
  ShieldCheck,
  Square,
  Volume2,
  Wifi,
  WifiOff,
} from 'lucide-react';
import type {
  BloomTheme,
  CognitiveDomain,
  CognitiveEvent,
  DeltaSyncPacket,
  IvrCallbackLog,
  LanguageCode,
  MedicationReminder,
  MemoryItem,
  PatientProfile,
} from '../types/smriti';
import { analyzeSundowning } from '../engine/bktEngine';
import { LANGUAGE_LABELS, LANGUAGE_SHORT, t, UI_COPY } from '../i18n/translations';
import { speakGentle } from '../audio/voiceService';

type ClinicalTab = 'overview' | 'sundowning' | 'medications' | 'memories' | 'asha' | 'settings';

interface CaregiverWorkspaceProps {
  patients: PatientProfile[];
  activePatient: PatientProfile;
  events: CognitiveEvent[];
  reminders: MedicationReminder[];
  memories: MemoryItem[];
  deltaPackets: DeltaSyncPacket[];
  ivrLogs: IvrCallbackLog[];
  lang: LanguageCode;
  theme: BloomTheme;
  simulateOffline: boolean;
  caregiverPin: string;
  onSelectPatient: (pseudoId: string) => void;
  onChangeLanguage: (lang: LanguageCode) => void;
  onChangeTheme: (theme: BloomTheme) => void;
  onToggleOffline: () => void;
  onSyncNow: () => Promise<string>;
  onTriggerMissedCallIvr: (pseudoId: string) => Promise<void>;
  onSaveReminderAudio: (reminderId: string, audioDataUrl: string) => void;
  onAddReminder: (reminder: Omit<MedicationReminder, 'id' | 'status'>) => void;
  onAddMemory: (memory: Omit<MemoryItem, 'id' | 'createdAt'>) => void;
  onUpdatePin: (newPin: string) => void;
  onResetDemo: () => void;
  onExitToElder: () => void;
}

const DOMAIN_LABELS: Record<CognitiveDomain, { en: string; hi: string; mr: string }> = {
  auditory: { en: 'Auditory (Tabla/Raga)', hi: 'श्रवण (तबला/राग)', mr: 'श्रवण (तबला/राग)' },
  visual: { en: 'Visual (Sahyadri/Tadoba)', hi: 'दृष्टि (सह्याद्रि/ताडोबा)', mr: 'दृष्टी (सह्याद्री/ताडोबा)' },
  sequencing: { en: 'Sequencing (Paithani/Warli)', hi: 'क्रम (पैठणी/वारली)', mr: 'क्रम (पैठणी/वारली)' },
  executive: { en: 'Executive (Bhaji Mandai)', hi: 'योजना (भाजी मंडी)', mr: 'नियोजन (भाजी मंडई)' },
};

export const CaregiverWorkspace: React.FC<CaregiverWorkspaceProps> = ({
  patients,
  activePatient,
  events,
  reminders,
  memories,
  deltaPackets,
  ivrLogs,
  lang,
  theme,
  simulateOffline,
  caregiverPin,
  onSelectPatient,
  onChangeLanguage,
  onChangeTheme,
  onToggleOffline,
  onSyncNow,
  onTriggerMissedCallIvr,
  onSaveReminderAudio,
  onAddReminder,
  onAddMemory,
  onUpdatePin,
  onResetDemo,
  onExitToElder,
}) => {
  const [tab, setTab] = useState<ClinicalTab>('overview');
  const [syncMessage, setSyncMessage] = useState<string | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);

  // Recording state for family voice prompt
  const [recordingForId, setRecordingForId] = useState<string | null>(null);
  const [recordingError, setRecordingError] = useState<string | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  // New Reminder form
  const [newRemTitle, setNewRemTitle] = useState('');
  const [newRemTime, setNewRemTime] = useState('04:30 PM');
  const [newRemCategory, setNewRemCategory] = useState<'medication' | 'hydration'>('hydration');

  // New Memory form
  const [newMemTitle, setNewMemTitle] = useState('');
  const [newMemPlace, setNewMemPlace] = useState('Satara • Family Home');
  const [newMemStory, setNewMemStory] = useState('');
  const [newMemVoice, setNewMemVoice] = useState('');
  const [newMemImage, setNewMemImage] = useState<string | undefined>(undefined);

  // PIN update
  const [pinDraft, setPinDraft] = useState(caregiverPin);
  const [pinSaved, setPinSaved] = useState(false);

  const patientEvents = useMemo(
    () =>
      events
        .filter((e) => e.pseudoId === activePatient.pseudoId)
        .sort((a, b) => b.timestamp.localeCompare(a.timestamp)),
    [events, activePatient.pseudoId]
  );

  const patientReminders = useMemo(
    () => reminders.filter((r) => r.pseudoId === activePatient.pseudoId),
    [reminders, activePatient.pseudoId]
  );

  const patientMemories = useMemo(
    () => memories.filter((m) => m.pseudoId === activePatient.pseudoId),
    [memories, activePatient.pseudoId]
  );

  const sundowning = useMemo(() => analyzeSundowning(patientEvents), [patientEvents]);

  const pendingPacketsCount = useMemo(
    () => deltaPackets.filter((p) => p.status === 'pending').length,
    [deltaPackets]
  );

  const adherenceStats = useMemo(() => {
    const total = patientReminders.length;
    const taken = patientReminders.filter((r) => r.status === 'taken').length;
    return {
      taken,
      total,
      pct: total > 0 ? Math.round((taken / total) * 100) : 100,
    };
  }, [patientReminders]);

  const startVoiceRecording = async (reminderId: string) => {
    setRecordingError(null);
    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      setRecordingError('Microphone recording is unavailable in this browser context.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      chunksRef.current = [];
      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunksRef.current.push(ev.data);
      };
      recorder.onstop = () => {
        stream.getTracks().forEach((tr) => tr.stop());
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
        const reader = new FileReader();
        reader.onloadend = () => {
          if (typeof reader.result === 'string') {
            onSaveReminderAudio(reminderId, reader.result);
          }
        };
        reader.readAsDataURL(blob);
        setRecordingForId(null);
      };
      mediaRecorderRef.current = recorder;
      recorder.start();
      setRecordingForId(reminderId);
    } catch {
      setRecordingError('Microphone permission declined or hardware unavailable.');
    }
  };

  const stopVoiceRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
  };

  const handleSyncClick = async () => {
    setIsSyncing(true);
    const msg = await onSyncNow();
    setSyncMessage(msg);
    setIsSyncing(false);
  };

  const navItems: Array<{ id: ClinicalTab; label: string; icon: React.ReactNode; badge?: number }> = [
    { id: 'overview', label: 'Cognitive Trends (BKT)', icon: <Activity className="w-4 h-4" /> },
    {
      id: 'sundowning',
      label: 'Sundowning & Calm',
      icon: <AlertTriangle className="w-4 h-4" />,
      badge: sundowning.riskLevel === 'low' ? undefined : sundowning.eveningCircuitBreakers || 1,
    },
    { id: 'medications', label: 'Meds & Family Voice', icon: <BellRing className="w-4 h-4" /> },
    { id: 'memories', label: 'Memory Album', icon: <BookOpen className="w-4 h-4" /> },
    {
      id: 'asha',
      label: 'ASHA Delta-Sync & IVR',
      icon: <CloudUpload className="w-4 h-4" />,
      badge: pendingPacketsCount > 0 ? pendingPacketsCount : undefined,
    },
    { id: 'settings', label: 'Theme & Privacy', icon: <Palette className="w-4 h-4" /> },
  ];

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[var(--bloom-canvas)] text-[var(--bloom-text-primary)]">
      {/* Left Clinical Sidebar */}
      <aside className="w-full lg:w-72 shrink-0 border-b lg:border-b-0 lg:border-r border-[var(--bloom-border)] bg-[var(--bloom-card)] p-4 sm:p-5 flex flex-col justify-between gap-5">
        <div className="space-y-5">
          {/* Brand + Return */}
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <img src="./icon.svg" alt="" className="w-8 h-8" />
              <div>
                <h1 className="font-editorial text-xl leading-none">Smriti-Care</h1>
                <p className="text-xs text-[var(--bloom-text-secondary)]">
                  Caregiver & ASHA Console
                </p>
              </div>
            </div>
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                simulateOffline
                  ? 'bg-[var(--bloom-blush)] text-[var(--bloom-accent)]'
                  : 'bg-[var(--bloom-sage)] text-[#2c4f33]'
              }`}
            >
              {simulateOffline ? <WifiOff className="w-3 h-3" /> : <Wifi className="w-3 h-3" />}
              {simulateOffline ? 'Offline' : 'Ready'}
            </span>
          </div>

          {/* Patient Pseudo-ID Roster Switcher */}
          <div className="rounded-2xl bloom-raised p-3 space-y-2">
            <label className="block text-[11px] font-semibold uppercase tracking-wider text-[var(--bloom-text-secondary)]">
              Active Pseudo-ID (Zero PII)
            </label>
            <select
              value={activePatient.pseudoId}
              onChange={(e) => onSelectPatient(e.target.value)}
              className="w-full rounded-xl border border-[var(--bloom-border-strong)] bg-[var(--bloom-canvas)] px-3 py-2 text-sm font-semibold text-[var(--bloom-text-primary)]"
            >
              {patients.map((p) => (
                <option key={p.pseudoId} value={p.pseudoId}>
                  {p.pseudoId} • {t(p.honorific, lang)} ({p.cohortRegion})
                </option>
              ))}
            </select>
            <div className="flex items-center justify-between text-xs text-[var(--bloom-text-secondary)] pt-0.5">
              <span>Age Band: {activePatient.ageBand}</span>
              <span>Calm: {activePatient.calmIndex}%</span>
            </div>
          </div>

          {/* Navigation */}
          <nav className="grid grid-cols-2 lg:grid-cols-1 gap-1.5" aria-label="Clinical navigation">
            {navItems.map((item) => {
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  className={`w-full rounded-xl px-3.5 py-2.5 text-left text-sm font-medium flex items-center justify-between gap-2 transition cursor-pointer ${
                    active
                      ? 'bg-[var(--bloom-accent)] text-white shadow-sm'
                      : 'text-[var(--bloom-text-primary)] hover:bg-[var(--bloom-blush)]/45'
                  }`}
                >
                  <span className="flex items-center gap-2.5 truncate">
                    {item.icon}
                    <span className="truncate">{item.label}</span>
                  </span>
                  {item.badge !== undefined && (
                    <span
                      className={`px-2 py-0.5 rounded-full text-xs font-bold ${
                        active
                          ? 'bg-white/20 text-white'
                          : 'bg-[var(--bloom-blush)] text-[var(--bloom-accent)]'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Footer Controls */}
        <div className="space-y-3 pt-3 border-t border-[var(--bloom-border)]">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs text-[var(--bloom-text-secondary)]">Language</span>
            <div className="inline-flex rounded-full p-0.5 bg-[var(--bloom-canvas)] border border-[var(--bloom-border-strong)]">
              {(['en', 'hi', 'mr'] as LanguageCode[]).map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => onChangeLanguage(code)}
                  className={`px-2.5 py-0.5 rounded-full text-xs font-semibold cursor-pointer ${
                    lang === code
                      ? 'bg-[var(--bloom-accent)] text-white'
                      : 'text-[var(--bloom-text-secondary)]'
                  }`}
                >
                  {LANGUAGE_SHORT[code]}
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={onExitToElder}
            className="w-full rounded-full py-2.5 px-4 text-sm font-semibold bloom-raised text-[var(--bloom-text-primary)] hover:bg-[var(--bloom-blush)]/45 flex items-center justify-center gap-2 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 text-[var(--bloom-accent)]" />
            {t(UI_COPY.returnToElder, lang)}
          </button>
        </div>
      </aside>

      {/* Main Clinical Workspace */}
      <main className="flex-1 p-5 sm:p-8 max-w-5xl w-full space-y-6">
        {/* Top Clinical Context Strip */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--bloom-border)] pb-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--bloom-accent)]">
              <ShieldCheck className="w-4 h-4" />
              Pseudo-ID: {activePatient.pseudoId} • {activePatient.cohortRegion}
            </div>
            <h2 className="text-2xl sm:text-3xl font-editorial mt-0.5">
              {t(activePatient.honorific, lang)} —{' '}
              {navItems.find((n) => n.id === tab)?.label}
            </h2>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onToggleOffline}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold border flex items-center gap-1.5 cursor-pointer ${
                simulateOffline
                  ? 'bg-[var(--bloom-blush)] border-[var(--bloom-accent)] text-[var(--bloom-accent)]'
                  : 'bloom-raised text-[var(--bloom-text-secondary)]'
              }`}
            >
              {simulateOffline ? <CloudOff className="w-3.5 h-3.5" /> : <Wifi className="w-3.5 h-3.5" />}
              {simulateOffline ? 'Simulated Offline' : 'Simulate Offline'}
            </button>
          </div>
        </div>

        {/* TAB 1: COGNITIVE TRENDS & BKT */}
        {tab === 'overview' && (
          <div className="space-y-6">
            {/* Summary Strip */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bloom-card rounded-2xl p-5">
                <p className="text-xs font-semibold uppercase tracking-wider text-[var(--bloom-text-secondary)]">
                  Composite BKT Mastery
                </p>
                <p className="text-3xl font-editorial mt-1">
                  {Math.round(
                    (Object.values(activePatient.bkt).reduce((s, d) => s + d.pMastery, 0) / 4) *
                      100
                  )}
                  %
                </p>
                <p className="text-xs text-[var(--bloom-text-secondary)] mt-1">
                  Bayesian Knowledge Tracing posterior
                </p>
              </div>
              <div className="bloom-card rounded-2xl p-5">
                <p className="text-xs font-semibold uppercase tracking-wider text-[var(--bloom-text-secondary)]">
                  Medication & Hydration
                </p>
                <p className="text-3xl font-editorial mt-1">{adherenceStats.pct}%</p>
                <p className="text-xs text-[var(--bloom-text-secondary)] mt-1">
                  {adherenceStats.taken} of {adherenceStats.total} doses confirmed today
                </p>
              </div>
              <div className="bloom-card rounded-2xl p-5">
                <p className="text-xs font-semibold uppercase tracking-wider text-[var(--bloom-text-secondary)]">
                  Sundowning Status
                </p>
                <p className="text-3xl font-editorial mt-1 capitalize">{sundowning.riskLevel}</p>
                <p className="text-xs text-[var(--bloom-text-secondary)] mt-1">
                  {sundowning.eveningCircuitBreakers} evening circuit-breaker trigger(s)
                </p>
              </div>
            </div>

            {/* 4-Domain BKT / DCDA Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {(Object.keys(activePatient.bkt) as CognitiveDomain[]).map((domain) => {
                const st = activePatient.bkt[domain];
                const pct = Math.round(st.pMastery * 100);
                return (
                  <div key={domain} className="bloom-card rounded-2xl p-5 space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="text-lg font-editorial">{t(DOMAIN_LABELS[domain], lang)}</h3>
                        <p className="text-xs text-[var(--bloom-text-secondary)]">
                          {st.correctCount}/{st.attempts} accurate • Avg {(st.avgLatencyMs / 1000).toFixed(1)}s
                        </p>
                      </div>
                      <span className="rounded-full bg-[var(--bloom-blush)] px-3 py-1 text-xs font-semibold text-[var(--bloom-accent)]">
                        DCDA Lvl {st.difficulty}/5
                      </span>
                    </div>

                    <div className="w-full h-2.5 rounded-full bg-[var(--bloom-canvas)] overflow-hidden border border-[var(--bloom-border)]">
                      <div
                        className="h-full rounded-full bg-[var(--bloom-accent)] transition-all duration-500"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <div className="flex items-center justify-between text-xs text-[var(--bloom-text-secondary)]">
                      <span>P(Mastery): {st.pMastery.toFixed(2)}</span>
                      <span>{pct}%</span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* SVG BKT Trajectory + Recent Events */}
            <div className="bloom-card rounded-2xl p-5 space-y-4">
              <h3 className="text-lg font-editorial">Recent BKT Mastery & Latency Log</h3>
              {patientEvents.length === 0 ? (
                <p className="text-sm text-[var(--bloom-text-secondary)]">
                  No cognitive events recorded yet for this pseudo-ID.
                </p>
              ) : (
                <>
                  <MasterySparkline events={[...patientEvents].reverse()} />
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                      <thead>
                        <tr className="border-b border-[var(--bloom-border)] text-xs uppercase text-[var(--bloom-text-secondary)]">
                          <th className="py-2 pr-3">Domain</th>
                          <th className="py-2 pr-3">Lvl</th>
                          <th className="py-2 pr-3">Outcome</th>
                          <th className="py-2 pr-3">P(L)</th>
                          <th className="py-2 pr-3">Window</th>
                          <th className="py-2">Breaker</th>
                        </tr>
                      </thead>
                      <tbody>
                        {patientEvents.slice(0, 7).map((ev) => (
                          <tr key={ev.id} className="border-b border-[var(--bloom-border)]/60">
                            <td className="py-2.5 pr-3 font-medium capitalize">{ev.domain}</td>
                            <td className="py-2.5 pr-3">{ev.difficulty}</td>
                            <td className="py-2.5 pr-3">
                              <span
                                className={`inline-block rounded-full px-2 py-0.5 text-xs font-semibold ${
                                  ev.correct
                                    ? 'bg-[var(--bloom-sage)] text-[#2c4f33]'
                                    : 'bg-[var(--bloom-blush)] text-[var(--bloom-accent)]'
                                }`}
                              >
                                {ev.correct ? 'Recalled' : 'Gentle Retry'}
                              </span>
                            </td>
                            <td className="py-2.5 pr-3">{ev.pMasteryAfter.toFixed(2)}</td>
                            <td className="py-2.5 pr-3 capitalize">{ev.timeBucket}</td>
                            <td className="py-2.5">
                              {ev.circuitBreakerTriggered ? 'Activated (Calmed)' : '—'}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </>
              )}
            </div>
          </div>
        )}

        {/* TAB 2: SUNDOWNING & CIRCUIT BREAKER */}
        {tab === 'sundowning' && (
          <div className="space-y-5">
            <div className="bloom-card rounded-2xl p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-xl font-editorial">Sundowning & Agitation Assessment</h3>
                  <p className="text-sm text-[var(--bloom-text-secondary)]">
                    Compares morning/afternoon vs. late-afternoon/evening (4–9 PM) error spikes & latency.
                  </p>
                </div>
                <span
                  className={`rounded-full px-4 py-1.5 text-sm font-semibold capitalize ${
                    sundowning.riskLevel === 'elevated'
                      ? 'bg-[var(--bloom-blush)] text-[var(--bloom-accent)]'
                      : sundowning.riskLevel === 'moderate'
                        ? 'bg-[var(--bloom-lavender)] text-[var(--bloom-text-primary)]'
                        : 'bg-[var(--bloom-sage)] text-[#2c4f33]'
                  }`}
                >
                  {sundowning.riskLevel} Risk
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
                <div className="bloom-raised rounded-xl p-4">
                  <p className="text-xs text-[var(--bloom-text-secondary)]">Daytime Error Rate</p>
                  <p className="text-2xl font-editorial mt-1">{sundowning.daytimeErrorRate}%</p>
                </div>
                <div className="bloom-raised rounded-xl p-4">
                  <p className="text-xs text-[var(--bloom-text-secondary)]">Evening Error Rate (4–9 PM)</p>
                  <p className="text-2xl font-editorial mt-1">{sundowning.eveningErrorRate}%</p>
                </div>
                <div className="bloom-raised rounded-xl p-4">
                  <p className="text-xs text-[var(--bloom-text-secondary)]">Avg Evening Latency</p>
                  <p className="text-2xl font-editorial mt-1">
                    {(sundowning.avgEveningLatencyMs / 1000).toFixed(1)}s
                  </p>
                </div>
              </div>

              <div className="rounded-2xl bg-[var(--bloom-sage)]/55 border border-[var(--bloom-border)] p-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#2c4f33]">
                  Clinical Guidance
                </p>
                <p className="text-sm text-[var(--bloom-text-primary)] mt-1 leading-relaxed">
                  {t(sundowning.recommendation, lang)}
                </p>
              </div>
            </div>

            <div className="bloom-card rounded-2xl p-6 space-y-3">
              <h3 className="text-lg font-editorial">Anti-Agitation Circuit Breaker Protocol</h3>
              <ul className="space-y-2 text-sm text-[var(--bloom-text-secondary)]">
                <li>1. Zero harsh buzzers or red error states — wrong taps emit only a soft wooden breath cue.</li>
                <li>2. After 2 consecutive mistakes, distractors dim to 25–30% opacity and target hitboxes enlarge.</li>
                <li>3. Plays a soothing recorded family voice prompt or localized Marathi/Hindi reassurance.</li>
                <li>4. Automatically lowers DCDA difficulty cushion by 1 level during dusk hours.</li>
              </ul>
            </div>
          </div>
        )}

        {/* TAB 3: MEDICATION & FAMILY VOICE RECORDING */}
        {tab === 'medications' && (
          <div className="space-y-5">
            {recordingError && (
              <div className="rounded-2xl bg-[var(--bloom-blush)] border border-[var(--bloom-accent)]/30 px-4 py-3 text-sm text-[var(--bloom-accent)]">
                {recordingError}
              </div>
            )}

            <div className="space-y-3">
              {patientReminders.map((rem) => {
                const isRec = recordingForId === rem.id;
                return (
                  <div
                    key={rem.id}
                    className="bloom-card rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="rounded-full bg-[var(--bloom-canvas)] border border-[var(--bloom-border)] px-2.5 py-0.5 text-xs font-semibold">
                          {rem.scheduleTime}
                        </span>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${
                            rem.status === 'taken'
                              ? 'bg-[var(--bloom-sage)] text-[#2c4f33]'
                              : 'bg-[var(--bloom-blush)] text-[var(--bloom-accent)]'
                          }`}
                        >
                          {rem.status}
                        </span>
                        {rem.customAudioDataUrl && (
                          <span className="rounded-full bg-[var(--bloom-lavender)] px-2.5 py-0.5 text-xs font-medium">
                            Family Voice Recorded
                          </span>
                        )}
                      </div>
                      <h3 className="text-lg font-editorial">{t(rem.title, lang)}</h3>
                      <p className="text-sm text-[var(--bloom-text-secondary)]">
                        “{t(rem.voicePromptText, lang)}”
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() =>
                          speakGentle({
                            text: t(rem.voicePromptText, lang),
                            lang,
                            enabled: true,
                            customAudioDataUrl: rem.customAudioDataUrl,
                          })
                        }
                        className="rounded-full px-3.5 py-2 text-xs font-semibold bloom-raised flex items-center gap-1.5 cursor-pointer"
                      >
                        <Volume2 className="w-4 h-4 text-[var(--bloom-accent)]" />
                        Play
                      </button>

                      {!isRec ? (
                        <button
                          type="button"
                          onClick={() => startVoiceRecording(rem.id)}
                          className="rounded-full px-3.5 py-2 text-xs font-semibold bg-[var(--bloom-accent)] text-white flex items-center gap-1.5 cursor-pointer"
                        >
                          <Mic className="w-4 h-4" />
                          Record Family Voice
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={stopVoiceRecording}
                          className="rounded-full px-3.5 py-2 text-xs font-semibold bg-[#292321] text-white flex items-center gap-1.5 cursor-pointer"
                        >
                          <Square className="w-3.5 h-3.5" />
                          Stop & Save
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Add New Reminder */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!newRemTitle.trim()) return;
                onAddReminder({
                  pseudoId: activePatient.pseudoId,
                  category: newRemCategory,
                  title: { en: newRemTitle, hi: newRemTitle, mr: newRemTitle },
                  scheduleTime: newRemTime,
                  period: 'afternoon',
                  voicePromptText: {
                    en: `Gentle reminder for ${newRemTitle}.`,
                    hi: `${newRemTitle} का समय हो गया है।`,
                    mr: `${newRemTitle} ची वेळ झाली आहे बरं.`,
                  },
                });
                setNewRemTitle('');
              }}
              className="bloom-card rounded-2xl p-5 space-y-4"
            >
              <h3 className="text-lg font-editorial flex items-center gap-2">
                <Plus className="w-5 h-5 text-[var(--bloom-accent)]" />
                Add Medication or Hydration Prompt
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input
                  type="text"
                  value={newRemTitle}
                  onChange={(e) => setNewRemTitle(e.target.value)}
                  placeholder="e.g. Evening Tulsi Water"
                  className="rounded-xl border border-[var(--bloom-border-strong)] bg-[var(--bloom-raised)] px-3.5 py-2.5 text-sm"
                />
                <input
                  type="text"
                  value={newRemTime}
                  onChange={(e) => setNewRemTime(e.target.value)}
                  placeholder="04:30 PM"
                  className="rounded-xl border border-[var(--bloom-border-strong)] bg-[var(--bloom-raised)] px-3.5 py-2.5 text-sm"
                />
                <select
                  value={newRemCategory}
                  onChange={(e) =>
                    setNewRemCategory(e.target.value as 'medication' | 'hydration')
                  }
                  className="rounded-xl border border-[var(--bloom-border-strong)] bg-[var(--bloom-raised)] px-3.5 py-2.5 text-sm"
                >
                  <option value="hydration">Hydration</option>
                  <option value="medication">Medication</option>
                </select>
              </div>
              <button
                type="submit"
                className="rounded-full px-5 py-2.5 text-sm font-semibold bg-[var(--bloom-accent)] text-white cursor-pointer"
              >
                Save Reminder Locally
              </button>
            </form>
          </div>
        )}

        {/* TAB 4: MEMORY ALBUM MANAGER */}
        {tab === 'memories' && (
          <div className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {patientMemories.map((m) => (
                <div key={m.id} className="bloom-card rounded-2xl p-5 space-y-2">
                  <span className="text-xs font-semibold text-[var(--bloom-accent)]">
                    {t(m.eraOrPlace, lang)}
                  </span>
                  <h3 className="text-lg font-editorial">{t(m.title, lang)}</h3>
                  <p className="text-sm text-[var(--bloom-text-secondary)] line-clamp-3">
                    {t(m.story, lang)}
                  </p>
                  <p className="text-xs italic text-[var(--bloom-text-secondary)] pt-1">
                    Voice cue: “{t(m.familyVoicePrompt, lang)}”
                  </p>
                </div>
              ))}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!newMemTitle.trim() || !newMemStory.trim()) return;
                onAddMemory({
                  pseudoId: activePatient.pseudoId,
                  title: { en: newMemTitle, hi: newMemTitle, mr: newMemTitle },
                  eraOrPlace: { en: newMemPlace, hi: newMemPlace, mr: newMemPlace },
                  story: { en: newMemStory, hi: newMemStory, mr: newMemStory },
                  illustrationKey: 'sahyadri-monsoon',
                  imageDataUrl: newMemImage,
                  familyVoicePrompt: {
                    en: newMemVoice || `Remember this lovely day, ${t(activePatient.honorific, 'en')}?`,
                    hi: newMemVoice || 'यह प्यारा दिन याद है?',
                    mr: newMemVoice || 'हा सुंदर दिवस आठवतो का?',
                  },
                });
                setNewMemTitle('');
                setNewMemStory('');
                setNewMemVoice('');
                setNewMemImage(undefined);
              }}
              className="bloom-card rounded-2xl p-5 space-y-3"
            >
              <h3 className="text-lg font-editorial flex items-center gap-2">
                <Plus className="w-5 h-5 text-[var(--bloom-accent)]" />
                Add Family Memory Card (Stored Offline)
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  value={newMemTitle}
                  onChange={(e) => setNewMemTitle(e.target.value)}
                  placeholder="Memory title (e.g. Pandharpur Wari Visit)"
                  className="rounded-xl border border-[var(--bloom-border-strong)] bg-[var(--bloom-raised)] px-3.5 py-2.5 text-sm"
                />
                <input
                  type="text"
                  value={newMemPlace}
                  onChange={(e) => setNewMemPlace(e.target.value)}
                  placeholder="Place & Year"
                  className="rounded-xl border border-[var(--bloom-border-strong)] bg-[var(--bloom-raised)] px-3.5 py-2.5 text-sm"
                />
              </div>
              <textarea
                value={newMemStory}
                onChange={(e) => setNewMemStory(e.target.value)}
                rows={3}
                placeholder="Write a warm sensory story (smells, songs, relatives present)..."
                className="w-full rounded-xl border border-[var(--bloom-border-strong)] bg-[var(--bloom-raised)] px-3.5 py-2.5 text-sm"
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-center">
                <input
                  type="text"
                  value={newMemVoice}
                  onChange={(e) => setNewMemVoice(e.target.value)}
                  placeholder="Family voice prompt line..."
                  className="rounded-xl border border-[var(--bloom-border-strong)] bg-[var(--bloom-raised)] px-3.5 py-2.5 text-sm"
                />
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    const reader = new FileReader();
                    reader.onload = () => {
                      if (typeof reader.result === 'string') setNewMemImage(reader.result);
                    };
                    reader.readAsDataURL(file);
                  }}
                  className="text-xs text-[var(--bloom-text-secondary)]"
                />
              </div>
              <button
                type="submit"
                className="rounded-full px-5 py-2.5 text-sm font-semibold bg-[var(--bloom-accent)] text-white cursor-pointer"
              >
                Add to Memory Album
              </button>
            </form>
          </div>
        )}

        {/* TAB 5: ASHA WORKER OFFLINE DELTA-SYNC & MISSED-CALL IVR */}
        {tab === 'asha' && (
          <div className="space-y-5">
            <div className="bloom-card rounded-2xl p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-xl font-editorial">ASHA Worker Offline Delta-Sync Queue</h3>
                  <p className="text-sm text-[var(--bloom-text-secondary)]">
                    Compressed, de-identified delta packets stored in IndexedDB for low-connectivity PHC rounds.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleSyncClick}
                  disabled={isSyncing}
                  className="rounded-full px-5 py-2.5 text-sm font-semibold bg-[var(--bloom-accent)] hover:bg-[var(--bloom-accent-hover)] text-white inline-flex items-center gap-2 cursor-pointer disabled:opacity-60"
                >
                  <RefreshCw className={`w-4 h-4 ${isSyncing ? 'animate-spin' : ''}`} />
                  Sync Delta Packets ({pendingPacketsCount} pending)
                </button>
              </div>

              {syncMessage && (
                <div className="rounded-xl bg-[var(--bloom-sage)]/70 border border-[#4e7a56]/30 px-4 py-3 text-sm text-[var(--bloom-text-primary)] flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#2c4f33]" />
                  {syncMessage}
                </div>
              )}

              <div className="space-y-3">
                {deltaPackets.map((pkt) => (
                  <div
                    key={pkt.packetId}
                    className="bloom-raised rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold">{pkt.packetId}</span>
                        <span className="text-xs text-[var(--bloom-text-secondary)]">
                          Pseudo-ID: {pkt.pseudoId}
                        </span>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                            pkt.status === 'synced'
                              ? 'bg-[var(--bloom-sage)] text-[#2c4f33]'
                              : 'bg-[var(--bloom-blush)] text-[var(--bloom-accent)]'
                          }`}
                        >
                          {pkt.status}
                        </span>
                      </div>
                      <p className="text-xs text-[var(--bloom-text-secondary)]">
                        Events: {pkt.eventCount} • Adherence: {pkt.adherenceCompleted}/{pkt.adherenceTotal} •
                        Circuit Breakers: {pkt.circuitBreakerCount} • Raw PII: None
                      </p>
                    </div>
                    <span className="text-xs text-[var(--bloom-text-secondary)]">
                      {new Date(pkt.createdAt).toLocaleString()}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Missed-Call IVR Trigger */}
            <div className="bloom-card rounded-2xl p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-xl font-editorial">Missed-Call IVR Callback Bridge</h3>
                  <p className="text-sm text-[var(--bloom-text-secondary)]">
                    For elders using feature phones or without smartphones: triggers a toll-free voice callback in {LANGUAGE_LABELS[lang]}.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onTriggerMissedCallIvr(activePatient.pseudoId)}
                  className="rounded-full px-5 py-2.5 text-sm font-semibold bloom-raised hover:bg-[var(--bloom-blush)]/40 text-[var(--bloom-text-primary)] inline-flex items-center gap-2 cursor-pointer"
                >
                  <PhoneCall className="w-4 h-4 text-[var(--bloom-accent)]" />
                  Trigger Missed-Call IVR ({activePatient.pseudoId})
                </button>
              </div>

              <div className="space-y-2">
                {ivrLogs.map((log) => (
                  <div
                    key={log.id}
                    className="bloom-raised rounded-xl px-4 py-3 text-sm flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                  >
                    <div>
                      <span className="font-semibold">{log.pseudoId}</span>{' '}
                      <span className="text-xs text-[var(--bloom-text-secondary)]">
                        ({log.maskedPhone} • {log.language.toUpperCase()})
                      </span>
                      <p className="text-xs text-[var(--bloom-text-secondary)] mt-0.5">
                        {log.summary}
                      </p>
                    </div>
                    <span className="rounded-full bg-[var(--bloom-lavender)] px-2.5 py-0.5 text-xs font-semibold self-start sm:self-center">
                      {log.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 6: APPEARANCE & PRIVACY */}
        {tab === 'settings' && (
          <div className="space-y-5">
            <div className="bloom-card rounded-2xl p-6 space-y-4">
              <h3 className="text-xl font-editorial">Bloom Paper-and-Ink Theme Variants</h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {(
                  [
                    { id: 'default', name: 'Default Warm Cream', swatch: '#f7f1e9' },
                    { id: 'rose-warmth', name: 'Rose Warmth', swatch: '#f8f0ee' },
                    { id: 'high-contrast', name: 'High Contrast Vision', swatch: '#ffffff' },
                  ] as Array<{ id: BloomTheme; name: string; swatch: string }>
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onChangeTheme(item.id)}
                    className={`rounded-2xl p-4 border text-left transition cursor-pointer ${
                      theme === item.id
                        ? 'border-[var(--bloom-accent)] bg-[var(--bloom-blush)]/40 ring-2 ring-[var(--bloom-accent)]/30'
                        : 'bloom-raised'
                    }`}
                  >
                    <div
                      className="w-8 h-8 rounded-full border border-[var(--bloom-border-strong)] mb-2"
                      style={{ backgroundColor: item.swatch }}
                    />
                    <div className="font-semibold text-sm">{item.name}</div>
                  </button>
                ))}
              </div>
            </div>

            <div className="bloom-card rounded-2xl p-6 space-y-4">
              <h3 className="text-xl font-editorial">Caregiver PIN & Privacy Architecture</h3>
              <p className="text-sm text-[var(--bloom-text-secondary)]">
                All patient telemetry is indexed strictly under regional pseudo-IDs (e.g.{' '}
                <code className="font-mono">{activePatient.pseudoId}</code>) in local IndexedDB. No
                names, Aadhaar numbers, or full phone numbers are persisted in delta-sync packets.
              </p>

              <div className="flex flex-wrap items-center gap-3">
                <input
                  type="password"
                  maxLength={4}
                  value={pinDraft}
                  onChange={(e) => {
                    setPinDraft(e.target.value.replace(/\D/g, '').slice(0, 4));
                    setPinSaved(false);
                  }}
                  className="w-32 rounded-xl border border-[var(--bloom-border-strong)] bg-[var(--bloom-raised)] px-3.5 py-2 text-sm font-mono"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (pinDraft.length === 4) {
                      onUpdatePin(pinDraft);
                      setPinSaved(true);
                    }
                  }}
                  className="rounded-full px-5 py-2 text-sm font-semibold bg-[var(--bloom-accent)] text-white cursor-pointer"
                >
                  Update 4-Digit PIN
                </button>
                {pinSaved && (
                  <span className="text-xs font-semibold text-[#2c4f33]">PIN updated!</span>
                )}
              </div>

              <div className="pt-3 border-t border-[var(--bloom-border)]">
                <button
                  type="button"
                  onClick={onResetDemo}
                  className="rounded-full px-4 py-2 text-xs font-semibold border border-[var(--bloom-border-strong)] text-[var(--bloom-text-secondary)] hover:text-[var(--bloom-accent)] cursor-pointer"
                >
                  Reset Local IndexedDB Demo Data
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

function MasterySparkline({ events }: { events: CognitiveEvent[] }) {
  if (events.length < 2) return null;
  const w = 520;
  const h = 110;
  const pad = 16;
  const pts = events.map((ev, idx) => {
    const x = pad + (idx / Math.max(1, events.length - 1)) * (w - pad * 2);
    const y = h - pad - ev.pMasteryAfter * (h - pad * 2);
    return { x, y, ev };
  });
  const pathD = pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');

  return (
    <div className="w-full overflow-x-auto">
      <svg viewBox={`0 0 ${w} ${h}`} className="w-full max-w-xl h-28" aria-label="BKT mastery trajectory">
        <line x1={pad} y1={h - pad} x2={w - pad} y2={h - pad} stroke="rgba(41,35,33,0.12)" />
        <line x1={pad} y1={pad} x2={w - pad} y2={pad} stroke="rgba(41,35,33,0.08)" strokeDasharray="4 4" />
        <path d={pathD} fill="none" stroke="#a83f53" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
        {pts.map(({ x, y, ev }) => (
          <circle
            key={ev.id}
            cx={x}
            cy={y}
            r={ev.circuitBreakerTriggered ? 5.5 : 4}
            fill={ev.circuitBreakerTriggered ? '#e8b882' : ev.correct ? '#3b6b47' : '#a83f53'}
            stroke="#fcf9f4"
            strokeWidth="1.5"
          />
        ))}
      </svg>
    </div>
  );
}
