import { useEffect, useMemo, useRef, useState } from 'react';
import type {
  AppMode,
  BloomTheme,
  CognitiveDomain,
  CognitiveEvent,
  DeltaSyncPacket,
  FamilyContact,
  LanguageCode,
  MedicationReminder,
  MemoryItem,
} from './types/smriti';
import {
  createInitialCircuitBreaker,
  getTimeBucket,
  stepCircuitBreaker,
  updateBKTAndDifficulty,
} from './engine/bktEngine';
import {
  createSeedSnapshot,
  loadSnapshot,
  resetDemoDatabase,
  saveSnapshot,
  type SmritiDatabaseSnapshot,
} from './storage/smritiDb';
import { syncDeltaPackets, triggerMissedCallIvr } from './services/apiClient';
import { ElderCompanion } from './components/ElderCompanion';
import { CaregiverWorkspace } from './components/CaregiverWorkspace';
import { PinUnlockModal } from './components/PinUnlockModal';

export default function App() {
  const [db, setDb] = useState<SmritiDatabaseSnapshot>(() => createSeedSnapshot());
  const [loaded, setLoaded] = useState(false);
  const [mode, setMode] = useState<AppMode>('elder');
  const [showPinModal, setShowPinModal] = useState(false);
  const [circuitBreaker, setCircuitBreaker] = useState(createInitialCircuitBreaker);
  const streakRef = useRef<Record<CognitiveDomain, number>>({
    auditory: 0,
    visual: 0,
    sequencing: 0,
    executive: 0,
  });

  // Load persisted IndexedDB snapshot on mount
  useEffect(() => {
    let mounted = true;
    loadSnapshot().then((snapshot) => {
      if (mounted) {
        setDb(snapshot);
        setLoaded(true);
      }
    });
    return () => {
      mounted = false;
    };
  }, []);

  // Apply Bloom theme attribute to document root
  useEffect(() => {
    const root = document.documentElement;
    if (db.theme === 'default') {
      root.removeAttribute('data-bloom-theme');
    } else {
      root.setAttribute('data-bloom-theme', db.theme);
    }
  }, [db.theme]);

  // Persist changes to IndexedDB whenever db updates after initial load
  useEffect(() => {
    if (!loaded) return;
    saveSnapshot(db);
  }, [db, loaded]);

  const activePatient = useMemo(
    () => db.patients.find((p) => p.pseudoId === db.activePatientId) ?? db.patients[0],
    [db.patients, db.activePatientId]
  );

  const handleCycleTheme = () => {
    const order: BloomTheme[] = ['default', 'rose-warmth', 'high-contrast'];
    const next = order[(order.indexOf(db.theme) + 1) % order.length];
    setDb((prev) => ({ ...prev, theme: next }));
  };

  const handleGameAttempt = (
    domain: CognitiveDomain,
    correct: boolean,
    latencyMs: number
  ) => {
    const nextBreaker = stepCircuitBreaker(circuitBreaker, correct);
    setCircuitBreaker(nextBreaker);

    if (correct) {
      streakRef.current[domain] += 1;
    } else {
      streakRef.current[domain] = 0;
    }

    const now = new Date();
    setDb((prev) => {
      const patient =
        prev.patients.find((p) => p.pseudoId === prev.activePatientId) ?? prev.patients[0];
      const currentBkt = patient.bkt[domain];
      const nextBkt = updateBKTAndDifficulty(
        currentBkt,
        correct,
        latencyMs,
        streakRef.current[domain],
        nextBreaker.active,
        now
      );

      const newEvent: CognitiveEvent = {
        id: `ev-${Date.now()}`,
        pseudoId: patient.pseudoId,
        domain,
        difficulty: currentBkt.difficulty,
        correct,
        latencyMs,
        consecutiveErrors: nextBreaker.consecutiveErrors,
        circuitBreakerTriggered: nextBreaker.active,
        pMasteryAfter: nextBkt.pMastery,
        timeBucket: getTimeBucket(now),
        timestamp: now.toISOString(),
        synced: false,
      };

      const nextPatients = prev.patients.map((p) => {
        if (p.pseudoId !== patient.pseudoId) return p;
        const calmDelta = nextBreaker.active ? -2 : correct ? 1 : 0;
        return {
          ...p,
          calmIndex: Math.min(100, Math.max(50, p.calmIndex + calmDelta)),
          bkt: {
            ...p.bkt,
            [domain]: nextBkt,
          },
        };
      });

      // Append/update pending de-identified delta packet for ASHA sync
      const patientReminders = prev.reminders.filter((r) => r.pseudoId === patient.pseudoId);
      const takenCount = patientReminders.filter((r) => r.status === 'taken').length;
      const existingPendingIdx = prev.deltaPackets.findIndex(
        (pkt) => pkt.pseudoId === patient.pseudoId && pkt.status === 'pending'
      );

      const updatedMasterySnapshot = {
        auditory: domain === 'auditory' ? nextBkt.pMastery : patient.bkt.auditory.pMastery,
        visual: domain === 'visual' ? nextBkt.pMastery : patient.bkt.visual.pMastery,
        sequencing: domain === 'sequencing' ? nextBkt.pMastery : patient.bkt.sequencing.pMastery,
        executive: domain === 'executive' ? nextBkt.pMastery : patient.bkt.executive.pMastery,
      };

      const nextPackets: DeltaSyncPacket[] = [...prev.deltaPackets];
      if (existingPendingIdx >= 0) {
        const cur = nextPackets[existingPendingIdx];
        nextPackets[existingPendingIdx] = {
          ...cur,
          eventCount: cur.eventCount + 1,
          domainMasterySnapshot: updatedMasterySnapshot,
          adherenceCompleted: takenCount,
          adherenceTotal: patientReminders.length,
          circuitBreakerCount: cur.circuitBreakerCount + (nextBreaker.active ? 1 : 0),
        };
      } else {
        nextPackets.unshift({
          packetId: `PKT-${Date.now().toString().slice(-6)}`,
          pseudoId: patient.pseudoId,
          createdAt: now.toISOString(),
          eventCount: 1,
          domainMasterySnapshot: updatedMasterySnapshot,
          adherenceCompleted: takenCount,
          adherenceTotal: patientReminders.length,
          circuitBreakerCount: nextBreaker.active ? 1 : 0,
          status: 'pending',
          transport: 'local-queue',
        });
      }

      return {
        ...prev,
        patients: nextPatients,
        events: [newEvent, ...prev.events],
        deltaPackets: nextPackets,
      };
    });
  };

  const handleReminderAction = (reminderId: string, action: 'taken' | 'snoozed') => {
    const now = new Date().toISOString();
    setDb((prev) => ({
      ...prev,
      reminders: prev.reminders.map((r) =>
        r.id === reminderId ? { ...r, status: action, lastActedAt: now } : r
      ),
    }));
  };

  const handleFamilyConnect = async (contact: FamilyContact) => {
    const log = await triggerMissedCallIvr({
      pseudoId: activePatient.pseudoId,
      maskedPhone: contact.maskedPhone,
      language: db.language,
      triggerType: 'family-connect',
      isOffline: db.simulateOffline,
    });
    setDb((prev) => ({
      ...prev,
      ivrLogs: [log, ...prev.ivrLogs],
    }));
  };

  const handleSyncNow = async () => {
    const result = await syncDeltaPackets(db.deltaPackets, db.simulateOffline);
    if (result.ok) {
      setDb((prev) => ({
        ...prev,
        deltaPackets: prev.deltaPackets.map((pkt) =>
          pkt.status === 'pending'
            ? {
                ...pkt,
                status: 'synced',
                syncedAt: result.syncedAt,
                transport: result.mode === 'live-api' ? 'api-gateway' : 'local-queue',
              }
            : pkt
        ),
        events: prev.events.map((e) => ({ ...e, synced: true })),
        patients: prev.patients.map((p) => ({ ...p, lastSyncAt: result.syncedAt })),
      }));
    }
    return result.message;
  };

  const handleTriggerMissedCallIvr = async (pseudoId: string) => {
    const contact =
      db.contacts.find((c) => c.pseudoId === pseudoId) ?? {
        maskedPhone: '+91 ••••••1947',
      };
    const log = await triggerMissedCallIvr({
      pseudoId,
      maskedPhone: contact.maskedPhone,
      language: db.language,
      triggerType: 'missed-call-ivr',
      isOffline: db.simulateOffline,
    });
    setDb((prev) => ({
      ...prev,
      ivrLogs: [log, ...prev.ivrLogs],
    }));
  };

  const handleSaveReminderAudio = (reminderId: string, audioDataUrl: string) => {
    setDb((prev) => ({
      ...prev,
      reminders: prev.reminders.map((r) =>
        r.id === reminderId ? { ...r, customAudioDataUrl: audioDataUrl } : r
      ),
    }));
  };

  const handleAddReminder = (reminder: Omit<MedicationReminder, 'id' | 'status'>) => {
    const created: MedicationReminder = {
      ...reminder,
      id: `rem-${Date.now()}`,
      status: 'pending',
    };
    setDb((prev) => ({
      ...prev,
      reminders: [...prev.reminders, created],
    }));
  };

  const handleAddMemory = (memory: Omit<MemoryItem, 'id' | 'createdAt'>) => {
    const created: MemoryItem = {
      ...memory,
      id: `mem-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    setDb((prev) => ({
      ...prev,
      memories: [created, ...prev.memories],
    }));
  };

  return (
    <>
      {mode === 'elder' ? (
        <ElderCompanion
          patient={activePatient}
          lang={db.language}
          theme={db.theme}
          voiceEnabled={db.voiceEnabled}
          reminders={db.reminders}
          memories={db.memories}
          contacts={db.contacts}
          circuitBreaker={circuitBreaker}
          onChangeLanguage={(lang: LanguageCode) => setDb((prev) => ({ ...prev, language: lang }))}
          onToggleVoice={() => setDb((prev) => ({ ...prev, voiceEnabled: !prev.voiceEnabled }))}
          onCycleTheme={handleCycleTheme}
          onOpenCaregiverLock={() => setShowPinModal(true)}
          onReminderAction={handleReminderAction}
          onGameAttempt={handleGameAttempt}
          onResetCircuitBreaker={() => setCircuitBreaker(createInitialCircuitBreaker())}
          onFamilyConnect={handleFamilyConnect}
        />
      ) : (
        <CaregiverWorkspace
          patients={db.patients}
          activePatient={activePatient}
          events={db.events}
          reminders={db.reminders}
          memories={db.memories}
          deltaPackets={db.deltaPackets}
          ivrLogs={db.ivrLogs}
          lang={db.language}
          theme={db.theme}
          simulateOffline={db.simulateOffline}
          caregiverPin={db.caregiverPin}
          onSelectPatient={(pseudoId) =>
            setDb((prev) => ({ ...prev, activePatientId: pseudoId }))
          }
          onChangeLanguage={(lang: LanguageCode) => setDb((prev) => ({ ...prev, language: lang }))}
          onChangeTheme={(theme: BloomTheme) => setDb((prev) => ({ ...prev, theme }))}
          onToggleOffline={() =>
            setDb((prev) => ({ ...prev, simulateOffline: !prev.simulateOffline }))
          }
          onSyncNow={handleSyncNow}
          onTriggerMissedCallIvr={handleTriggerMissedCallIvr}
          onSaveReminderAudio={handleSaveReminderAudio}
          onAddReminder={handleAddReminder}
          onAddMemory={handleAddMemory}
          onUpdatePin={(newPin) => setDb((prev) => ({ ...prev, caregiverPin: newPin }))}
          onResetDemo={async () => {
            const fresh = await resetDemoDatabase();
            setDb(fresh);
          }}
          onExitToElder={() => setMode('elder')}
        />
      )}

      {showPinModal && (
        <PinUnlockModal
          expectedPin={db.caregiverPin}
          lang={db.language}
          onSuccess={() => {
            setShowPinModal(false);
            setMode('caregiver');
          }}
          onClose={() => setShowPinModal(false)}
        />
      )}
    </>
  );
}
