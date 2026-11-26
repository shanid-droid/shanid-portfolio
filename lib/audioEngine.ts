/**
 * ISOMER.OS Audio Engine
 * Synthesized via Web Audio API — no external assets.
 * Restrained, cinematic monochrome sound design.
 * Reuses a single AudioContext, tracks active boot nodes for clean skip/unmount
 * cleanup, and persists mute/volume settings across components.
 */

const STORAGE_MUTE_KEY = "isomer_audio_muted";
const STORAGE_VOL_KEY = "isomer_audio_volume";

let ctx: AudioContext | null = null;
let masterGain: GainNode | null = null;
let _muted = false;
let _volume = 0.65;
let _prefsLoaded = false;

/** Active boot-sequence nodes so skip/unmount can silence them cleanly. */
const activeBootNodes = new Set<{ stop?: () => void; disconnect: () => void }>();
const listeners = new Set<() => void>();

function loadPrefs(): void {
  if (_prefsLoaded || typeof window === "undefined") return;
  _prefsLoaded = true;
  try {
    const savedMute = window.localStorage.getItem(STORAGE_MUTE_KEY);
    if (savedMute !== null) _muted = savedMute === "true";
    const savedVol = window.localStorage.getItem(STORAGE_VOL_KEY);
    if (savedVol !== null) {
      const parsed = Number(savedVol);
      if (!Number.isNaN(parsed)) _volume = Math.max(0, Math.min(1, parsed));
    }
  } catch {
    // Ignore storage errors in restricted environments
  }
}

function notifyListeners(): void {
  listeners.forEach((fn) => fn());
}

export function subscribeAudioState(fn: () => void): () => void {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

/** Lazily creates and returns the shared AudioContext + master gain node. */
function getCtx(): { ctx: AudioContext; master: GainNode } | null {
  if (typeof window === "undefined") return null;
  loadPrefs();
  if (!ctx) {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    ctx = new AudioCtx();
    masterGain = ctx.createGain();
    masterGain.gain.value = _muted ? 0 : _volume;
    masterGain.connect(ctx.destination);
  }
  return { ctx, master: masterGain! };
}

/**
 * Must be called inside a user-gesture handler (click / keydown).
 * Resumes a suspended AudioContext created before the gesture.
 */
export async function resumeAudio(): Promise<void> {
  const res = getCtx();
  if (!res) return;
  if (res.ctx.state === "suspended") {
    await res.ctx.resume();
  }
}

export function setMuted(m: boolean): void {
  loadPrefs();
  _muted = m;
  try {
    if (typeof window !== "undefined") {
      window.localStorage.setItem(STORAGE_MUTE_KEY, String(m));
    }
  } catch {
    // Ignore storage errors
  }
  if (masterGain && ctx) {
    masterGain.gain.setTargetAtTime(m ? 0 : _volume, ctx.currentTime, 0.015);
  }
  notifyListeners();
}

export function isMuted(): boolean {
  loadPrefs();
  return _muted;
}

/** v: 0–1 */
export function setVolume(v: number): void {
  loadPrefs();
  _volume = Math.max(0, Math.min(1, v));
  try {
    if (typeof window !== "undefined") {
      window.localStorage.setItem(STORAGE_VOL_KEY, String(_volume));
    }
  } catch {
    // Ignore storage errors
  }
  if (masterGain && ctx && !_muted) {
    masterGain.gain.setTargetAtTime(_volume, ctx.currentTime, 0.015);
  }
  notifyListeners();
}

export function getVolume(): number {
  loadPrefs();
  return _volume;
}

/** Immediately stops and disconnects any active boot-sequence audio nodes. */
export function stopBootAudio(): void {
  activeBootNodes.forEach((node) => {
    try {
      node.stop?.();
    } catch {
      // Already stopped
    }
    try {
      node.disconnect();
    } catch {
      // Already disconnected
    }
  });
  activeBootNodes.clear();
}

// ─── Internal Synthesis Helpers ─────────────────────────────────────────────

function trackBootNode<T extends { stop?: () => void; disconnect: () => void }>(
  node: T,
  trackForBoot: boolean
): T {
  if (trackForBoot) activeBootNodes.add(node);
  return node;
}

function playOsc(
  type: OscillatorType,
  startFreq: number,
  endFreq: number,
  startTime: number,
  duration: number,
  gainPeak: number,
  trackForBoot = true,
  attackSec = 0.02
): void {
  const res = getCtx();
  if (!res || res.ctx.state !== "running") return;
  const { ctx: c, master } = res;

  const o = trackBootNode(c.createOscillator(), trackForBoot);
  const g = trackBootNode(c.createGain(), trackForBoot);

  o.type = type;
  o.frequency.setValueAtTime(startFreq, startTime);
  if (endFreq !== startFreq) {
    o.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), startTime + duration);
  }

  g.gain.setValueAtTime(0.0001, startTime);
  g.gain.linearRampToValueAtTime(gainPeak, startTime + Math.min(attackSec, duration * 0.35));
  g.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

  o.connect(g);
  g.connect(master);

  o.onended = () => {
    activeBootNodes.delete(o);
    activeBootNodes.delete(g);
    try {
      g.disconnect();
    } catch {
      // Ignore
    }
  };

  o.start(startTime);
  o.stop(startTime + duration + 0.02);
}

function playNoise(
  startTime: number,
  duration: number,
  gainPeak: number,
  filterType: BiquadFilterType,
  filterFreq: number,
  trackForBoot = true
): void {
  const res = getCtx();
  if (!res || res.ctx.state !== "running") return;
  const { ctx: c, master } = res;

  const bufferSize = Math.max(1, Math.ceil(c.sampleRate * duration));
  const buffer = c.createBuffer(1, bufferSize, c.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;

  const src = trackBootNode(c.createBufferSource(), trackForBoot);
  src.buffer = buffer;

  const filter = trackBootNode(c.createBiquadFilter(), trackForBoot);
  filter.type = filterType;
  filter.frequency.value = filterFreq;

  const g = trackBootNode(c.createGain(), trackForBoot);
  g.gain.setValueAtTime(gainPeak, startTime);
  g.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

  src.connect(filter);
  filter.connect(g);
  g.connect(master);

  src.onended = () => {
    activeBootNodes.delete(src);
    activeBootNodes.delete(filter);
    activeBootNodes.delete(g);
    try {
      g.disconnect();
    } catch {
      // Ignore
    }
  };

  src.start(startTime);
  src.stop(startTime + duration + 0.02);
}

// ─── Boot Timeline Sounds (Restrained Monochrome Character) ──────────────────

/**
 * 1. Deep, restrained power-on hum (1.5s).
 */
export function playPowerOn(): void {
  stopBootAudio();
  const res = getCtx();
  if (!res || res.ctx.state !== "running") return;
  const t = res.ctx.currentTime;

  // Warm sub-bass swell
  playOsc("sine", 36, 58, t, 1.45, 0.28, true, 0.14);

  // Soft lowpass harmonic body
  const { ctx: c, master } = res;
  const tri = trackBootNode(c.createOscillator(), true);
  const lp = trackBootNode(c.createBiquadFilter(), true);
  const g = trackBootNode(c.createGain(), true);

  tri.type = "triangle";
  tri.frequency.setValueAtTime(72, t);
  tri.frequency.exponentialRampToValueAtTime(144, t + 1.2);

  lp.type = "lowpass";
  lp.frequency.setValueAtTime(220, t);
  lp.frequency.exponentialRampToValueAtTime(480, t + 1.1);

  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(0.11, t + 0.2);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 1.4);

  tri.connect(lp);
  lp.connect(g);
  g.connect(master);
  tri.onended = () => {
    activeBootNodes.delete(tri);
    activeBootNodes.delete(lp);
    activeBootNodes.delete(g);
  };
  tri.start(t);
  tri.stop(t + 1.45);
}

/**
 * 2. Subtle diagnostic batch pulse (×3).
 */
export function playBatchTick(batchIndex: 0 | 1 | 2): void {
  const res = getCtx();
  if (!res || res.ctx.state !== "running") return;
  const t = res.ctx.currentTime;
  const tones = [320, 360, 410];
  playOsc("sine", tones[batchIndex], tones[batchIndex] * 0.92, t, 0.06, 0.038, true, 0.008);
  playNoise(t, 0.025, 0.022, "bandpass", 1800 + batchIndex * 300, true);
}

/**
 * 3. Smooth structural activation (280ms).
 */
export function playConstruct(): void {
  const res = getCtx();
  if (!res || res.ctx.state !== "running") return;
  const t = res.ctx.currentTime;
  playOsc("sine", 140, 280, t, 0.28, 0.11, true, 0.03);
  playNoise(t, 0.02, 0.03, "lowpass", 1600, true);
}

/**
 * 4. Quiet panel settle tick (90ms).
 */
export function playSettle(): void {
  const res = getCtx();
  if (!res || res.ctx.state !== "running") return;
  const t = res.ctx.currentTime;
  playOsc("sine", 540, 420, t, 0.09, 0.035, true, 0.008);
}

/**
 * 5. Understated, memorable system-ready tone (open fifth + ninth, 1.6s).
 */
export function playSystemReady(): void {
  const res = getCtx();
  if (!res || res.ctx.state !== "running") return;
  const t = res.ctx.currentTime;

  playOsc("sine", 110, 110, t, 1.5, 0.16, true, 0.04);        // A2
  playOsc("sine", 329.63, 329.63, t + 0.0, 1.35, 0.09, true, 0.04); // E4
  playOsc("sine", 440, 440, t + 0.06, 1.25, 0.075, true, 0.04); // A4
  playOsc("sine", 493.88, 493.88, t + 0.12, 1.15, 0.05, true, 0.05); // B4 (warm ninth)
}

/**
 * Soft electronic transition into workspace (380ms).
 */
export function playTransition(): void {
  const res = getCtx();
  if (!res || res.ctx.state !== "running") return;
  const t = res.ctx.currentTime;
  playOsc("sine", 420, 110, t, 0.36, 0.13, false, 0.015);
  playNoise(t, 0.06, 0.028, "lowpass", 1100, false);
}

/**
 * Short UI click — 45ms (used by terminal & keyboard).
 */
export function playClick(): void {
  const res = getCtx();
  if (!res || res.ctx.state !== "running") return;
  playOsc("sine", 880, 260, res.ctx.currentTime, 0.045, 0.1, false, 0.004);
}
