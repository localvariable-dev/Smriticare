import { describe, expect, it } from 'vitest';
import { syncDeltaPackets, triggerMissedCallIvr } from '../apiClient';
import { LANGUAGE_LABELS } from '../../i18n/translations';
import { createSeedSnapshot } from '../../storage/smritiDb';

describe('Languages & API-ready Offline Sync', () => {
  it('supports strictly English, Hindi, and Marathi', () => {
    expect(Object.keys(LANGUAGE_LABELS).sort()).toEqual(['en', 'hi', 'mr']);
  });

  it('queues delta packets safely when offline and syncs when online', async () => {
    const seed = createSeedSnapshot();
    const offlineRes = await syncDeltaPackets(seed.deltaPackets, true);
    expect(offlineRes.ok).toBe(false);
    expect(offlineRes.mode).toBe('queued-offline');
    expect(offlineRes.syncedCount).toBe(0);

    const onlineRes = await syncDeltaPackets(seed.deltaPackets, false);
    expect(onlineRes.ok).toBe(true);
    expect(onlineRes.syncedCount).toBe(2);
  });

  it('creates missed-call IVR callback log in selected language', async () => {
    const log = await triggerMissedCallIvr({
      pseudoId: 'SMR-MH-104',
      maskedPhone: '+91 ••••••1947',
      language: 'mr',
      triggerType: 'missed-call-ivr',
      isOffline: true,
    });
    expect(log.pseudoId).toBe('SMR-MH-104');
    expect(log.language).toBe('mr');
    expect(log.status).toBe('queued-offline');
  });
});
