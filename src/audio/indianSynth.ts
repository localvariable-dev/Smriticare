// Offline Web Audio API Synthesizer for Hindustani Tabla Bols & Harmonium Raga Notes
// Zero external audio asset dependencies; never produces harsh error buzzers.

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  if (!audioCtx) {
    audioCtx = new Ctor();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => undefined);
  }
  return audioCtx;
}

export type TablaBolId = 'dha' | 'ge' | 'na' | 'tin';
export type HarmoniumSwaraId = 'sa' | 're' | 'ga' | 'pa';

export type AuditoryTokenId = TablaBolId | HarmoniumSwaraId;

const SWARA_FREQ: Record<HarmoniumSwaraId, number> = {
  sa: 261.63, // C4
  re: 293.66, // D4
  ga: 329.63, // E4
  pa: 392.0, // G4 (Raga Bhupali / Yaman warm open intervals)
};

export function playTablaBol(bol: TablaBolId): void {
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;

  if (bol === 'dha' || bol === 'ge') {
    // Bayan resonant bass membrane sweep
    const bassOsc = ctx.createOscillator();
    const bassGain = ctx.createGain();
    bassOsc.type = 'sine';
    bassOsc.frequency.setValueAtTime(bol === 'dha' ? 128 : 112, now);
    bassOsc.frequency.exponentialRampToValueAtTime(58, now + 0.36);

    bassGain.gain.setValueAtTime(0.001, now);
    bassGain.gain.linearRampToValueAtTime(0.42, now + 0.015);
    bassGain.gain.exponentialRampToValueAtTime(0.001, now + 0.48);

    bassOsc.connect(bassGain);
    bassGain.connect(ctx.destination);
    bassOsc.start(now);
    bassOsc.stop(now + 0.5);
  }

  if (bol === 'dha' || bol === 'na' || bol === 'tin') {
    // Dayan tuned treble membrane overtone
    const trebleOsc = ctx.createOscillator();
    const harmonicOsc = ctx.createOscillator();
    const trebleGain = ctx.createGain();

    const baseFreq = bol === 'na' ? 430 : bol === 'tin' ? 340 : 315;
    const decay = bol === 'na' ? 0.22 : 0.42;

    trebleOsc.type = 'triangle';
    trebleOsc.frequency.setValueAtTime(baseFreq, now);
    trebleOsc.frequency.exponentialRampToValueAtTime(baseFreq * 0.96, now + decay);

    harmonicOsc.type = 'sine';
    harmonicOsc.frequency.setValueAtTime(baseFreq * 1.5, now);

    trebleGain.gain.setValueAtTime(0.001, now);
    trebleGain.gain.linearRampToValueAtTime(bol === 'na' ? 0.28 : 0.24, now + 0.01);
    trebleGain.gain.exponentialRampToValueAtTime(0.001, now + decay);

    trebleOsc.connect(trebleGain);
    harmonicOsc.connect(trebleGain);
    trebleGain.connect(ctx.destination);

    trebleOsc.start(now);
    harmonicOsc.start(now);
    trebleOsc.stop(now + decay + 0.05);
    harmonicOsc.stop(now + decay + 0.05);
  }
}

export function playHarmoniumSwara(swara: HarmoniumSwaraId, durationSec = 0.62): void {
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  const freq = SWARA_FREQ[swara];

  // Two slightly detuned reed oscillators for authentic warm bellows timbre
  const osc1 = ctx.createOscillator();
  const osc2 = ctx.createOscillator();
  const filter = ctx.createBiquadFilter();
  const gain = ctx.createGain();

  osc1.type = 'sawtooth';
  osc1.frequency.setValueAtTime(freq, now);

  osc2.type = 'triangle';
  osc2.frequency.setValueAtTime(freq * 1.003, now);

  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(1150, now);
  filter.Q.setValueAtTime(1.4, now);

  gain.gain.setValueAtTime(0.001, now);
  gain.gain.linearRampToValueAtTime(0.18, now + 0.06);
  gain.gain.setValueAtTime(0.16, now + durationSec * 0.65);
  gain.gain.exponentialRampToValueAtTime(0.001, now + durationSec);

  osc1.connect(filter);
  osc2.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);

  osc1.start(now);
  osc2.start(now);
  osc1.stop(now + durationSec + 0.05);
  osc2.stop(now + durationSec + 0.05);
}

export function playAuditoryToken(token: AuditoryTokenId): void {
  if (token === 'dha' || token === 'ge' || token === 'na' || token === 'tin') {
    playTablaBol(token);
  } else {
    playHarmoniumSwara(token);
  }
}

/** Gentle warm tanpura-inspired chord on positive completion */
export function playWarmSuccess(): void {
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  [261.63, 392.0].forEach((freq, idx) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now + idx * 0.09);
    gain.gain.setValueAtTime(0.001, now + idx * 0.09);
    gain.gain.linearRampToValueAtTime(0.12, now + idx * 0.09 + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.09 + 0.55);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now + idx * 0.09);
    osc.stop(now + idx * 0.09 + 0.6);
  });
}

/** Anti-agitation: soft, warm wooden breath pulse instead of any harsh buzzer */
export function playGentleBreath(): void {
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(210, now);
  osc.frequency.exponentialRampToValueAtTime(165, now + 0.25);
  gain.gain.setValueAtTime(0.001, now);
  gain.gain.linearRampToValueAtTime(0.06, now + 0.04);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.3);
}
