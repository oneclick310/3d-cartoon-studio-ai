import type {
  BgmTrackId,
  StoredAudioClip,
  VoiceEffectId,
} from '../../types/project';

type WebAudioContextCtor = typeof AudioContext;

function getAudioContextCtor(): WebAudioContextCtor | null {
  if (typeof window === 'undefined') return null;
  return (
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: WebAudioContextCtor }).webkitAudioContext ||
    null
  );
}

const BGM_PATTERNS: Record<
  Exclude<BgmTrackId, 'none'>,
  { bpm: number; wave: OscillatorType; notes: number[] }
> = {
  'happy-day': {
    bpm: 124,
    wave: 'triangle',
    notes: [523.25, 659.25, 783.99, 659.25, 587.33, 739.99, 880.0, 783.99],
  },
  'gentle-lullaby': {
    bpm: 78,
    wave: 'sine',
    notes: [392.0, 493.88, 587.33, 493.88, 329.63, 392.0, 493.88, 392.0],
  },
  adventure: {
    bpm: 138,
    wave: 'triangle',
    notes: [440.0, 523.25, 659.25, 587.33, 659.25, 783.99, 880.0, 659.25],
  },
  'playful-mystery': {
    bpm: 104,
    wave: 'sine',
    notes: [329.63, 392.0, 369.99, 329.63, 493.88, 440.0, 392.0, 329.63],
  },
  'khmer-horror-drone': {
    bpm: 52,
    wave: 'sawtooth',
    notes: [110.0, 116.54, 110.0, 103.83, 98.0, 116.54, 110.0, 92.5],
  },
};

export class StudioAudioEngine {
  private ctx: AudioContext | null = null;
  private activeNodes: AudioNode[] = [];
  private activeTimers: number[] = [];

  ensureContext(): AudioContext {
    if (!this.ctx) {
      const Ctor = getAudioContextCtor();
      if (!Ctor) throw new Error('Web Audio API unavailable');
      this.ctx = new Ctor();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  stopAll(): void {
    this.activeTimers.forEach((id) => window.clearInterval(id));
    this.activeTimers = [];

    for (const node of this.activeNodes) {
      try {
        if ('stop' in node && typeof (node as AudioScheduledSourceNode).stop === 'function') {
          (node as AudioScheduledSourceNode).stop();
        }
        node.disconnect();
      } catch {
        // Ignore already stopped sources
      }
    }
    this.activeNodes = [];
  }

  /**
   * Decodes an audio Blob and extracts a compact 20Hz RMS lip-sync envelope (0..1)
   * plus accurate duration in seconds.
   */
  async analyzeAudioBlob(
    blob: Blob
  ): Promise<{ durationSec: number; lipSyncEnvelope: number[] }> {
    try {
      const ctx = this.ensureContext();
      const arrayBuf = await blob.arrayBuffer();
      const audioBuf = await ctx.decodeAudioData(arrayBuf.slice(0));
      const channel = audioBuf.getChannelData(0);
      const sampleRate = audioBuf.sampleRate;
      const step = Math.max(1, Math.floor(sampleRate / 20)); // 20 samples/sec
      const envelope: number[] = [];
      let peak = 0.001;

      for (let i = 0; i < channel.length; i += step) {
        let sumSq = 0;
        const end = Math.min(channel.length, i + step);
        for (let j = i; j < end; j++) {
          sumSq += channel[j] * channel[j];
        }
        const rms = Math.sqrt(sumSq / Math.max(1, end - i));
        if (rms > peak) peak = rms;
        envelope.push(rms);
      }

      const normalized = envelope.map((v) =>
        Number(Math.min(1, Math.max(0, (v / peak) * 1.15)).toFixed(2))
      );

      return {
        durationSec: Number(Math.max(0.4, audioBuf.duration).toFixed(2)),
        lipSyncEnvelope: normalized,
      };
    } catch {
      return {
        durationSec: 2.0,
        lipSyncEnvelope: Array.from({ length: 40 }, (_, i) =>
          Number((0.35 + Math.abs(Math.sin(i * 0.7)) * 0.55).toFixed(2))
        ),
      };
    }
  }

  private connectWithEffect(
    ctx: AudioContext,
    source: AudioBufferSourceNode,
    effect: VoiceEffectId,
    destination: AudioNode
  ): void {
    const outGain = ctx.createGain();
    outGain.gain.value = 1.0;

    switch (effect) {
      case 'cute-kid': {
        source.playbackRate.value = 1.28;
        const boost = ctx.createBiquadFilter();
        boost.type = 'highshelf';
        boost.frequency.value = 1400;
        boost.gain.value = 4;
        source.connect(boost);
        boost.connect(outGain);
        break;
      }
      case 'chipmunk': {
        source.playbackRate.value = 1.56;
        const hp = ctx.createBiquadFilter();
        hp.type = 'highpass';
        hp.frequency.value = 340;
        source.connect(hp);
        hp.connect(outGain);
        break;
      }
      case 'deep-giant': {
        source.playbackRate.value = 0.76;
        const low = ctx.createBiquadFilter();
        low.type = 'lowshelf';
        low.frequency.value = 280;
        low.gain.value = 8;
        source.connect(low);
        low.connect(outGain);
        break;
      }
      case 'robot': {
        source.playbackRate.value = 1.02;
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.value = 1100;
        bp.Q.value = 2.4;

        const ringGain = ctx.createGain();
        ringGain.gain.value = 0.5;
        const modOsc = ctx.createOscillator();
        modOsc.frequency.value = 48;
        const modDepth = ctx.createGain();
        modDepth.gain.value = 0.45;
        modOsc.connect(modDepth);
        modDepth.connect(ringGain.gain);
        modOsc.start();
        this.activeNodes.push(modOsc, modDepth, ringGain);

        source.connect(bp);
        bp.connect(ringGain);
        ringGain.connect(outGain);
        break;
      }
      default: {
        source.playbackRate.value = 1.0;
        source.connect(outGain);
        break;
      }
    }

    outGain.connect(destination);
    this.activeNodes.push(source, outGain);
  }

  async playSingleClip(
    clip: StoredAudioClip,
    destination?: AudioNode
  ): Promise<void> {
    this.stopAll();
    const ctx = this.ensureContext();
    const target = destination ?? ctx.destination;
    const buf = await ctx.decodeAudioData((await clip.blob.arrayBuffer()).slice(0));
    const src = ctx.createBufferSource();
    src.buffer = buf;
    this.connectWithEffect(ctx, src, clip.effect, target);
    src.start();
  }

  /**
   * Schedules a cheerful royalty-free procedural cartoon BGM track
   * directly on Web Audio API (zero copyright, 100% offline).
   */
  scheduleProceduralBgm(
    trackId: BgmTrackId,
    volume: number,
    durationSec: number,
    destination?: AudioNode
  ): void {
    if (trackId === 'none' || volume <= 0.01) return;
    const pattern = BGM_PATTERNS[trackId];
    if (!pattern) return;

    const ctx = this.ensureContext();
    const target = destination ?? ctx.destination;
    const master = ctx.createGain();
    master.gain.value = Math.min(0.45, volume * 0.35);
    master.connect(target);
    this.activeNodes.push(master);

    const beatSec = 60 / pattern.bpm;
    const now = ctx.currentTime + 0.04;
    const totalBeats = Math.ceil(durationSec / beatSec);

    let bgmOut: AudioNode = master;
    if (trackId === 'khmer-horror-drone') {
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 340;
      lp.Q.value = 3.2;
      lp.connect(master);
      bgmOut = lp;
      this.activeNodes.push(lp);
    }

    for (let i = 0; i < totalBeats; i++) {
      const start = now + i * beatSec;
      const noteFreq = pattern.notes[i % pattern.notes.length];
      const osc = ctx.createOscillator();
      const env = ctx.createGain();

      osc.type = pattern.wave;
      osc.frequency.setValueAtTime(noteFreq, start);

      env.gain.setValueAtTime(0.0001, start);
      env.gain.linearRampToValueAtTime(trackId === 'khmer-horror-drone' ? 0.28 : 0.32, start + 0.06);
      env.gain.exponentialRampToValueAtTime(0.0001, start + beatSec * 0.92);

      osc.connect(env);
      env.connect(bgmOut);
      osc.start(start);
      osc.stop(start + beatSec * 0.95);
      this.activeNodes.push(osc, env);
    }
  }

  async scheduleScenePlayback(
    clips: StoredAudioClip[],
    bgmTrack: BgmTrackId,
    bgmVolume: number,
    fromSec: number,
    sceneDurationSec: number,
    destination?: AudioNode
  ): Promise<void> {
    this.stopAll();
    const ctx = this.ensureContext();
    const target = destination ?? ctx.destination;
    const remaining = Math.max(0.5, sceneDurationSec - fromSec);

    this.scheduleProceduralBgm(bgmTrack, bgmVolume, remaining, target);

    const baseTime = ctx.currentTime + 0.05;
    for (const clip of clips) {
      const clipEnd = clip.startTimeSec + clip.durationSec;
      if (clipEnd <= fromSec) continue;

      try {
        const audioBuf = await ctx.decodeAudioData(
          (await clip.blob.arrayBuffer()).slice(0)
        );
        const src = ctx.createBufferSource();
        src.buffer = audioBuf;
        this.connectWithEffect(ctx, src, clip.effect, target);

        const delay = Math.max(0, clip.startTimeSec - fromSec);
        const offset = Math.max(0, fromSec - clip.startTimeSec);
        src.start(baseTime + delay, offset);
      } catch {
        // Skip undecodable clip safely
      }
    }
  }

  playSfx(
    sfx:
      | 'pop'
      | 'boing'
      | 'sparkle'
      | 'chime'
      | 'knock'
      | 'speaker-buzz'
      | 'heartbeat'
      | 'thunder'
  ): void {
    const ctx = this.ensureContext();
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);

    if (sfx === 'pop') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(320, now);
      osc.frequency.exponentialRampToValueAtTime(860, now + 0.09);
      gain.gain.setValueAtTime(0.28, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
      osc.start(now);
      osc.stop(now + 0.13);
    } else if (sfx === 'boing') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(190, now);
      osc.frequency.exponentialRampToValueAtTime(520, now + 0.14);
      osc.frequency.exponentialRampToValueAtTime(290, now + 0.34);
      gain.gain.setValueAtTime(0.32, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
      osc.start(now);
      osc.stop(now + 0.4);
    } else if (sfx === 'sparkle') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(880, now);
      osc.frequency.setValueAtTime(1174.66, now + 0.08);
      osc.frequency.setValueAtTime(1567.98, now + 0.16);
      gain.gain.setValueAtTime(0.2, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.36);
      osc.start(now);
      osc.stop(now + 0.38);
    } else if (sfx === 'knock') {
      // Hollow coffin / wooden door knock (3 knocks)
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(145, now);
      osc.frequency.exponentialRampToValueAtTime(68, now + 0.09);
      gain.gain.setValueAtTime(0.42, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
      osc.start(now);
      osc.stop(now + 0.12);
    } else if (sfx === 'speaker-buzz') {
      // Eerie Khmer village loudspeaker static feedback hum
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(980, now);
      osc.frequency.linearRampToValueAtTime(1260, now + 0.35);
      osc.frequency.linearRampToValueAtTime(840, now + 0.72);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.14, now + 0.12);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.75);
      osc.start(now);
      osc.stop(now + 0.78);
    } else if (sfx === 'heartbeat') {
      // Deep double suspense heartbeat
      osc.type = 'sine';
      osc.frequency.setValueAtTime(76, now);
      osc.frequency.exponentialRampToValueAtTime(38, now + 0.16);
      gain.gain.setValueAtTime(0.45, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.19);
      gain.gain.setValueAtTime(0.32, now + 0.24);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.44);
      osc.start(now);
      osc.stop(now + 0.46);
    } else if (sfx === 'thunder') {
      // Distant night village thunder rumble
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(95, now);
      osc.frequency.exponentialRampToValueAtTime(36, now + 0.95);
      gain.gain.setValueAtTime(0.36, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 1.05);
      osc.start(now);
      osc.stop(now + 1.08);
    } else {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(523.25, now);
      osc.frequency.setValueAtTime(659.25, now + 0.11);
      osc.frequency.setValueAtTime(783.99, now + 0.22);
      gain.gain.setValueAtTime(0.22, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.5);
      osc.start(now);
      osc.stop(now + 0.52);
    }
  }

  /** Creates a MediaStreamAudioDestinationNode for live mixing into Video Export */
  createCaptureDestination(): MediaStreamAudioDestinationNode {
    const ctx = this.ensureContext();
    return ctx.createMediaStreamDestination();
  }
}

export const studioAudioEngine = new StudioAudioEngine();
