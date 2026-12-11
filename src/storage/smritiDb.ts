import type {
  BloomTheme,
  CognitiveEvent,
  DeltaSyncPacket,
  FamilyContact,
  IvrCallbackLog,
  LanguageCode,
  MedicationReminder,
  MemoryItem,
  PatientProfile,
} from '../types/smriti';

const DB_NAME = 'smriti_care_offline_db';
const DB_VERSION = 1;
const STORE_KV = 'kv_store';

export interface SmritiDatabaseSnapshot {
  activePatientId: string;
  patients: PatientProfile[];
  events: CognitiveEvent[];
  reminders: MedicationReminder[];
  memories: MemoryItem[];
  contacts: FamilyContact[];
  deltaPackets: DeltaSyncPacket[];
  ivrLogs: IvrCallbackLog[];
  caregiverPin: string;
  theme: BloomTheme;
  language: LanguageCode;
  voiceEnabled: boolean;
  simulateOffline: boolean;
}

function isoHoursAgo(hoursAgo: number): string {
  return new Date(Date.now() - hoursAgo * 3600 * 1000).toISOString();
}

function isoAtHourDaysAgo(daysAgo: number, hour: number): string {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  d.setHours(hour, 15, 0, 0);
  return d.toISOString();
}

export function createSeedSnapshot(): SmritiDatabaseSnapshot {
  const patients: PatientProfile[] = [
    {
      pseudoId: 'SMR-MH-104',
      honorific: { en: 'Aaji (Grandmother)', hi: 'आजी (दादी/नानी)', mr: 'आजी' },
      cohortRegion: 'Satara Block, MH',
      preferredLanguage: 'mr',
      ageBand: '75-84',
      caregiverRelation: { en: 'Daughter (Pune)', hi: 'बेटी (पुणे)', mr: 'मुलगी (पुणे)' },
      calmIndex: 86,
      lastSyncAt: isoHoursAgo(4),
      bkt: {
        auditory: {
          domain: 'auditory',
          pMastery: 0.68,
          difficulty: 2,
          attempts: 14,
          correctCount: 11,
          avgLatencyMs: 4200,
          lastUpdated: isoHoursAgo(5),
        },
        visual: {
          domain: 'visual',
          pMastery: 0.74,
          difficulty: 3,
          attempts: 16,
          correctCount: 13,
          avgLatencyMs: 3600,
          lastUpdated: isoHoursAgo(5),
        },
        sequencing: {
          domain: 'sequencing',
          pMastery: 0.56,
          difficulty: 2,
          attempts: 12,
          correctCount: 8,
          avgLatencyMs: 5400,
          lastUpdated: isoHoursAgo(18),
        },
        executive: {
          domain: 'executive',
          pMastery: 0.71,
          difficulty: 2,
          attempts: 15,
          correctCount: 12,
          avgLatencyMs: 4800,
          lastUpdated: isoHoursAgo(19),
        },
      },
    },
    {
      pseudoId: 'SMR-MH-108',
      honorific: { en: 'Aajoba (Grandfather)', hi: 'आजोबा (दादा/नाना)', mr: 'आजोबा' },
      cohortRegion: 'Baramati PHC, MH',
      preferredLanguage: 'mr',
      ageBand: '75-84',
      caregiverRelation: { en: 'Son (Mumbai)', hi: 'बेटा (मुंबई)', mr: 'मुलगा (मुंबई)' },
      calmIndex: 78,
      lastSyncAt: isoHoursAgo(26),
      bkt: {
        auditory: {
          domain: 'auditory',
          pMastery: 0.58,
          difficulty: 2,
          attempts: 10,
          correctCount: 7,
          avgLatencyMs: 4900,
          lastUpdated: isoHoursAgo(12),
        },
        visual: {
          domain: 'visual',
          pMastery: 0.63,
          difficulty: 2,
          attempts: 11,
          correctCount: 8,
          avgLatencyMs: 4400,
          lastUpdated: isoHoursAgo(12),
        },
        sequencing: {
          domain: 'sequencing',
          pMastery: 0.49,
          difficulty: 1,
          attempts: 9,
          correctCount: 5,
          avgLatencyMs: 6100,
          lastUpdated: isoHoursAgo(24),
        },
        executive: {
          domain: 'executive',
          pMastery: 0.65,
          difficulty: 2,
          attempts: 10,
          correctCount: 7,
          avgLatencyMs: 5200,
          lastUpdated: isoHoursAgo(24),
        },
      },
    },
    {
      pseudoId: 'SMR-MH-112',
      honorific: { en: 'Tai (Elder Aunt)', hi: 'ताई (बड़ी बहन)', mr: 'ताई' },
      cohortRegion: 'Nashik Ward 4, MH',
      preferredLanguage: 'hi',
      ageBand: '65-74',
      caregiverRelation: { en: 'Niece (Nashik)', hi: 'भतीजी (नाशिक)', mr: 'पुतणी (नाशिक)' },
      calmIndex: 91,
      lastSyncAt: isoHoursAgo(2),
      bkt: {
        auditory: {
          domain: 'auditory',
          pMastery: 0.81,
          difficulty: 3,
          attempts: 18,
          correctCount: 15,
          avgLatencyMs: 3100,
          lastUpdated: isoHoursAgo(3),
        },
        visual: {
          domain: 'visual',
          pMastery: 0.84,
          difficulty: 4,
          attempts: 20,
          correctCount: 17,
          avgLatencyMs: 2900,
          lastUpdated: isoHoursAgo(3),
        },
        sequencing: {
          domain: 'sequencing',
          pMastery: 0.72,
          difficulty: 3,
          attempts: 14,
          correctCount: 11,
          avgLatencyMs: 3900,
          lastUpdated: isoHoursAgo(8),
        },
        executive: {
          domain: 'executive',
          pMastery: 0.79,
          difficulty: 3,
          attempts: 15,
          correctCount: 13,
          avgLatencyMs: 3600,
          lastUpdated: isoHoursAgo(8),
        },
      },
    },
  ];

  const events: CognitiveEvent[] = [
    {
      id: 'ev-1',
      pseudoId: 'SMR-MH-104',
      domain: 'auditory',
      difficulty: 2,
      correct: true,
      latencyMs: 3800,
      consecutiveErrors: 0,
      circuitBreakerTriggered: false,
      pMasteryAfter: 0.62,
      timeBucket: 'morning',
      timestamp: isoAtHourDaysAgo(4, 9),
      synced: true,
    },
    {
      id: 'ev-2',
      pseudoId: 'SMR-MH-104',
      domain: 'visual',
      difficulty: 2,
      correct: true,
      latencyMs: 3400,
      consecutiveErrors: 0,
      circuitBreakerTriggered: false,
      pMasteryAfter: 0.69,
      timeBucket: 'morning',
      timestamp: isoAtHourDaysAgo(3, 10),
      synced: true,
    },
    {
      id: 'ev-3',
      pseudoId: 'SMR-MH-104',
      domain: 'sequencing',
      difficulty: 2,
      correct: false,
      latencyMs: 7900,
      consecutiveErrors: 1,
      circuitBreakerTriggered: false,
      pMasteryAfter: 0.54,
      timeBucket: 'evening',
      timestamp: isoAtHourDaysAgo(2, 18),
      synced: true,
    },
    {
      id: 'ev-4',
      pseudoId: 'SMR-MH-104',
      domain: 'sequencing',
      difficulty: 2,
      correct: false,
      latencyMs: 9200,
      consecutiveErrors: 2,
      circuitBreakerTriggered: true,
      pMasteryAfter: 0.48,
      timeBucket: 'evening',
      timestamp: isoAtHourDaysAgo(2, 18),
      synced: true,
    },
    {
      id: 'ev-5',
      pseudoId: 'SMR-MH-104',
      domain: 'executive',
      difficulty: 2,
      correct: true,
      latencyMs: 4100,
      consecutiveErrors: 0,
      circuitBreakerTriggered: false,
      pMasteryAfter: 0.71,
      timeBucket: 'morning',
      timestamp: isoAtHourDaysAgo(1, 9),
      synced: true,
    },
    {
      id: 'ev-6',
      pseudoId: 'SMR-MH-104',
      domain: 'auditory',
      difficulty: 2,
      correct: true,
      latencyMs: 3900,
      consecutiveErrors: 0,
      circuitBreakerTriggered: false,
      pMasteryAfter: 0.68,
      timeBucket: 'morning',
      timestamp: isoAtHourDaysAgo(0, 9),
      synced: false,
    },
    {
      id: 'ev-7',
      pseudoId: 'SMR-MH-108',
      domain: 'sequencing',
      difficulty: 2,
      correct: false,
      latencyMs: 8800,
      consecutiveErrors: 2,
      circuitBreakerTriggered: true,
      pMasteryAfter: 0.49,
      timeBucket: 'evening',
      timestamp: isoAtHourDaysAgo(1, 19),
      synced: false,
    },
  ];

  const reminders: MedicationReminder[] = [
    {
      id: 'rem-1',
      pseudoId: 'SMR-MH-104',
      category: 'medication',
      title: {
        en: 'Morning BP Tablet & Warm Chai',
        hi: 'सुबह की बीपी की गोली और गर्म चाय',
        mr: 'सकाळची बीपीची गोळी आणि कोमट पाणी',
      },
      scheduleTime: '08:30 AM',
      period: 'morning',
      voicePromptText: {
        en: 'Good morning Aaji! Please take your small white morning tablet with a sip of warm water.',
        hi: 'सुप्रभात आजी! कृपया गुनगुने पानी के साथ अपनी सुबह की सफेद गोली ले लीजिए।',
        mr: 'शुभ सकाळ आजी! कृपया कोमट पाण्यासोबत सकाळची पांढरी गोळी घ्या बरं.',
      },
      status: 'pending',
    },
    {
      id: 'rem-2',
      pseudoId: 'SMR-MH-104',
      category: 'hydration',
      title: {
        en: 'Midday Matka Water & Kokum',
        hi: 'दोपहर का मटके का पानी',
        mr: 'दुपारचे माठाचे पाणी आणि कोकम सरबत',
      },
      scheduleTime: '01:00 PM',
      period: 'afternoon',
      voicePromptText: {
        en: 'Aaji, it is afternoon. Let us drink one calm glass of cool matka water.',
        hi: 'आजी, दोपहर हो गई है। आइए एक गिलास ताज़ा पानी पी लें।',
        mr: 'आजी, दुपार झाली आहे. चला, एक ग्लास माठाचं थंड पाणी पिऊया.',
      },
      status: 'taken',
      lastActedAt: isoHoursAgo(3),
    },
    {
      id: 'rem-3',
      pseudoId: 'SMR-MH-104',
      category: 'medication',
      title: {
        en: 'Evening Memory & Vitamin Dose',
        hi: 'शाम की याददाश्त और विटामिन की खुराक',
        mr: 'संध्याकाळची गोळी आणि दूध',
      },
      scheduleTime: '06:30 PM',
      period: 'evening',
      voicePromptText: {
        en: 'Evening lamps are lit, Aaji. Time for your evening tablet after a light snack.',
        hi: 'शाम हो गई है आजी। हल्के नाश्ते के बाद अपनी शाम की गोली ले लें।',
        mr: 'आजी, संध्याकाळची वेळ झाली. थोडा खाऊ खाऊन संध्याकाळची गोळी घ्या.',
      },
      status: 'pending',
    },
  ];

  const memories: MemoryItem[] = [
    {
      id: 'mem-1',
      pseudoId: 'SMR-MH-104',
      title: {
        en: 'Monsoon Masala Chai on the Satara Veranda',
        hi: 'सातारा के बरामदे में बारिश और अदरक की चाय',
        mr: 'साताऱ्याच्या ओसरीवर पावसाळ्यातली आल्याची चहा',
      },
      story: {
        en: 'Every July, the smell of wet red soil and crushed ginger chai filled the veranda while everyone listened to old Marathi Natyageet on the radio.',
        hi: 'हर जुलाई में गीली मिट्टी और अदरक वाली चाय की खुशबू बरामदे में फैल जाती थी, और रेडियो पर पुराने गीत बजते थे।',
        mr: 'दर जुलैमध्ये पहिल्या पावसाचा सुगंध आणि आल्याच्या चहाचा घमघमाट ओसरीवर दरवळायचा, आणि रेडिओवर जुनी नाट्यगीते वाजायची.',
      },
      eraOrPlace: {
        en: 'Satara • Monsoon 1984',
        hi: 'सातारा • मानसून 1984',
        mr: 'सातारा • पावसाळा १९८४',
      },
      illustrationKey: 'veranda-chai',
      familyVoicePrompt: {
        en: 'Aaji, remember how you always added fresh tulsi leaves to the monsoon chai?',
        hi: 'आजी, याद है आप बारिश की चाय में हमेशा तुलसी के पत्ते डालती थीं?',
        mr: 'आजी, तुला आठवतं का तू पावसाळ्याच्या चहात नेहमी तुळशीची पानं घालायचीस?',
      },
      createdAt: isoAtHourDaysAgo(10, 10),
    },
    {
      id: 'mem-2',
      pseudoId: 'SMR-MH-104',
      title: {
        en: 'Ganeshotsav & Steamed Ukadiche Modak',
        hi: 'गणेशोत्सव और गरमागरम उकडीचे मोदक',
        mr: 'गणेशोत्सव आणि गरमागरम उकडीचे मोदक',
      },
      story: {
        en: 'Freshly grated coconut, Kolhapur jaggery, and cardamom simmering in the brass kadhai while children counted twenty-one modaks on the banana leaf.',
        hi: 'ताज़ा कसा हुआ नारियल, कोल्हापुरी गुड़ और इलायची की महक, और केले के पत्ते पर गिने जाते इक्कीस मोदक।',
        mr: 'ओलं खोबरं, कोल्हापुरी गूळ आणि वेलचीचा सुवास, आणि केळीच्या पानावर मुलं मोजायची ती २१ उकडीची मोदकं.',
      },
      eraOrPlace: {
        en: 'Family Kitchen • Bhadrapada',
        hi: 'घर की रसोई • भाद्रपद',
        mr: 'घरचं स्वयंपाकघर • भाद्रपद',
      },
      illustrationKey: 'ganesh-modak',
      familyVoicePrompt: {
        en: 'Nobody pleats modak petals as neatly as your hands, Aaji.',
        hi: 'आजी, आपके हाथों जैसे सुंदर मोदक कोई नहीं बना सकता।',
        mr: 'आजी, तुझ्या हातासारख्या सुबक कळ्या मोदकाला कुणालाच पाडता येत नाहीत.',
      },
      createdAt: isoAtHourDaysAgo(8, 11),
    },
    {
      id: 'mem-3',
      pseudoId: 'SMR-MH-104',
      title: {
        en: 'Evening Deep-Aarti by the Riverbank',
        hi: 'गोदावरी किनारे शाम की दीप आरती',
        mr: 'नदीकाठची संध्याकाळची दीपारती',
      },
      story: {
        en: 'Brass diyas floating softly on the calm evening water as temple bells echoed across the stone ghats.',
        hi: 'शांत शाम को पानी पर तैरते पीतल के दीये और मंदिर की घंटियों की मधुर गूंज।',
        mr: 'संध्याकाळच्या शांत पाण्यावर तरंगणारे पितळेचे दिवे आणि घाटावर घुमणारा मंदिराच्या घंटांचा नाद.',
      },
      eraOrPlace: {
        en: 'Godavari Ghat • Kartik Purnima',
        hi: 'गोदावरी घाट • कार्तिक पूर्णिमा',
        mr: 'गोदावरी घाट • कार्तिक पौर्णिमा',
      },
      illustrationKey: 'godavari-aarti',
      familyVoicePrompt: {
        en: 'We lit two brass diyas in your name today, Aaji.',
        hi: 'आजी, आज हमने आपके नाम के दो दीये जलाए हैं।',
        mr: 'आजी, आज आम्ही तुझ्या नावाने दोन दिवे लावले आहेत बरं.',
      },
      createdAt: isoAtHourDaysAgo(5, 17),
    },
    {
      id: 'mem-4',
      pseudoId: 'SMR-MH-104',
      title: {
        en: 'Yeola Paithani Looms & Gold Zari Borders',
        hi: 'येवला की पैठणी और सुनहरे मोरपंख किनारे',
        mr: 'येवल्याची पैठणी आणि सोनेरी मोरपीस काठ',
      },
      story: {
        en: 'Choosing the deep magenta Paithani with woven peacock feathers and lotus motifs for the family wedding.',
        hi: 'परिवार की शादी के लिए मोरपंख और कमल वाली गहरी गुलाबी पैठणी साड़ी चुनने की प्यारी याद।',
        mr: 'लग्नासाठी निवडलेली गडद गुलाबी येवला पैठणी, तिच्या पदरावरचे मोर आणि कमळाची नक्षी.',
      },
      eraOrPlace: {
        en: 'Yeola • Family Celebration',
        hi: 'येवला • पारिवारिक उत्सव',
        mr: 'येवला • कौटुंबिक सोहळा',
      },
      illustrationKey: 'paithani-wedding',
      familyVoicePrompt: {
        en: 'Your Paithani saree is still folded safely in the sandalwood trunk!',
        hi: 'आजी, आपकी पैठणी साड़ी आज भी चंदन की पेटी में संभालकर रखी है!',
        mr: 'आजी, तुझी पैठणी आजही चंदनाच्या पेटीत अगदी जपून ठेवली आहे!',
      },
      createdAt: isoAtHourDaysAgo(3, 14),
    },
  ];

  const contacts: FamilyContact[] = [
    {
      id: 'fc-1',
      pseudoId: 'SMR-MH-104',
      relation: { en: 'Daughter', hi: 'बेटी', mr: 'मुलगी' },
      displayLabel: { en: 'Meera (Pune)', hi: 'मीरा (पुणे)', mr: 'मीरा (पुणे)' },
      maskedPhone: '+91 ••••••1947',
      lastContactedAt: isoHoursAgo(14),
    },
    {
      id: 'fc-2',
      pseudoId: 'SMR-MH-104',
      relation: { en: 'ASHA Didi', hi: 'आशा दीदी', mr: 'आशा ताई (आरोग्य सेविका)' },
      displayLabel: { en: 'ASHA PHC Satara', hi: 'आशा केंद्र सातारा', mr: 'आशा केंद्र सातारा' },
      maskedPhone: '+91 ••••••4021',
      lastContactedAt: isoHoursAgo(26),
    },
  ];

  const deltaPackets: DeltaSyncPacket[] = [
    {
      packetId: 'PKT-2026-104-A',
      pseudoId: 'SMR-MH-104',
      createdAt: isoHoursAgo(2),
      eventCount: 1,
      domainMasterySnapshot: {
        auditory: 0.68,
        visual: 0.74,
        sequencing: 0.56,
        executive: 0.71,
      },
      adherenceCompleted: 1,
      adherenceTotal: 3,
      circuitBreakerCount: 0,
      status: 'pending',
      transport: 'local-queue',
    },
    {
      packetId: 'PKT-2026-108-B',
      pseudoId: 'SMR-MH-108',
      createdAt: isoHoursAgo(12),
      eventCount: 1,
      domainMasterySnapshot: {
        auditory: 0.58,
        visual: 0.63,
        sequencing: 0.49,
        executive: 0.65,
      },
      adherenceCompleted: 2,
      adherenceTotal: 3,
      circuitBreakerCount: 1,
      status: 'pending',
      transport: 'local-queue',
    },
    {
      packetId: 'PKT-2026-104-PREV',
      pseudoId: 'SMR-MH-104',
      createdAt: isoHoursAgo(28),
      eventCount: 5,
      domainMasterySnapshot: {
        auditory: 0.62,
        visual: 0.69,
        sequencing: 0.48,
        executive: 0.68,
      },
      adherenceCompleted: 3,
      adherenceTotal: 3,
      circuitBreakerCount: 1,
      status: 'synced',
      syncedAt: isoHoursAgo(24),
      transport: 'api-gateway',
    },
  ];

  const ivrLogs: IvrCallbackLog[] = [
    {
      id: 'ivr-1',
      pseudoId: 'SMR-MH-104',
      maskedPhone: '+91 ••••••1947',
      triggerType: 'missed-call-ivr',
      language: 'mr',
      status: 'completed',
      summary: 'Missed-call IVR callback played Marathi morning medicine prompt; elder pressed 1 (Taken).',
      timestamp: isoHoursAgo(20),
    },
  ];

  return {
    activePatientId: 'SMR-MH-104',
    patients,
    events,
    reminders,
    memories,
    contacts,
    deltaPackets,
    ivrLogs,
    caregiverPin: '1234',
    theme: 'default',
    language: 'mr',
    voiceEnabled: true,
    simulateOffline: false,
  };
}

let memoryFallback: SmritiDatabaseSnapshot | null = null;

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_KV)) {
        db.createObjectStore(STORE_KV);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error('Failed to open IndexedDB'));
  });
}

export async function loadSnapshot(): Promise<SmritiDatabaseSnapshot> {
  try {
    const db = await openDb();
    const data = await new Promise<SmritiDatabaseSnapshot | undefined>((resolve, reject) => {
      const tx = db.transaction(STORE_KV, 'readonly');
      const store = tx.objectStore(STORE_KV);
      const req = store.get('snapshot');
      req.onsuccess = () => resolve(req.result as SmritiDatabaseSnapshot | undefined);
      req.onerror = () => reject(req.error);
    });
    db.close();
    if (data && Array.isArray(data.patients) && data.patients.length > 0) {
      memoryFallback = data;
      return data;
    }
  } catch {
    // Fallback to localStorage or memory
    if (typeof localStorage !== 'undefined') {
      const raw = localStorage.getItem('smriti_care_snapshot_v1');
      if (raw) {
        try {
          const parsed = JSON.parse(raw) as SmritiDatabaseSnapshot;
          if (parsed && Array.isArray(parsed.patients)) {
            memoryFallback = parsed;
            return parsed;
          }
        } catch {
          // ignore corrupted fallback
        }
      }
    }
  }

  const seeded = memoryFallback ?? createSeedSnapshot();
  await saveSnapshot(seeded);
  return seeded;
}

export async function saveSnapshot(snapshot: SmritiDatabaseSnapshot): Promise<void> {
  memoryFallback = snapshot;
  try {
    const db = await openDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_KV, 'readwrite');
      const store = tx.objectStore(STORE_KV);
      const req = store.put(snapshot, 'snapshot');
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
    db.close();
  } catch {
    // fallback silently
  }

  if (typeof localStorage !== 'undefined') {
    try {
      localStorage.setItem('smriti_care_snapshot_v1', JSON.stringify(snapshot));
    } catch {
      // ignore quota error if large audio blobs exist; IndexedDB holds primary state
    }
  }
}

export async function resetDemoDatabase(): Promise<SmritiDatabaseSnapshot> {
  const seeded = createSeedSnapshot();
  await saveSnapshot(seeded);
  return seeded;
}
