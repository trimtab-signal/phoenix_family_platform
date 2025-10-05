/* Lightweight SoundPlayer with WebAudio fallback and HTMLAudio fallback.
   - Preloads a sound map
   - Unlocks audio on user gesture
   - setEnabled, setVolume, play(name)
*/

type SoundMap = Record<string, string>;

class SoundPlayer {
  private context: AudioContext | null = null;
  private buffers = new Map<string, AudioBuffer | HTMLAudioElement>();
  private enabled = true;
  private volume = 1;
  private unlocked = false;
  private minIntervalMs = 120;
  private lastPlayed = new Map<string, number>();

  constructor() {
    // Try to create WebAudio context lazily
    try {
      // @ts-ignore
      const AudioCtx =
        window.AudioContext || (window as any).webkitAudioContext;
      if (AudioCtx) {
        this.context = new AudioCtx();
      }
    } catch (e) {
      this.context = null;
    }

    // Bind user gesture unlock
    if (typeof window !== 'undefined') {
      window.addEventListener('pointerdown', () => this.unlock(), {
        once: true,
      });
      window.addEventListener('keydown', () => this.unlock(), { once: true });
    }
  }

  private async fetchArrayBuffer(url: string) {
    const resp = await fetch(url);
    return await resp.arrayBuffer();
  }

  async preload(sounds: SoundMap) {
    const entries = Object.entries(sounds);
    for (const [name, url] of entries) {
      try {
        if (this.context) {
          const buf = await this.context.decodeAudioData(
            await this.fetchArrayBuffer(url)
          );
          this.buffers.set(name, buf);
        } else {
          const a = new Audio(url);
          a.preload = 'auto';
          this.buffers.set(name, a);
        }
      } catch (e) {
        // fallback to HTMLAudio
        try {
          const a = new Audio(url);
          a.preload = 'auto';
          this.buffers.set(name, a);
        } catch {
          console.warn('Failed to preload sound', name, url);
        }
      }
    }
  }

  unlock() {
    if (this.unlocked) return;
    this.unlocked = true;
    if (this.context && this.context.state === 'suspended') {
      this.context.resume().catch(() => {});
    }
  }

  setEnabled(v: boolean) {
    this.enabled = v;
  }

  setVolume(v: number) {
    this.volume = Math.max(0, Math.min(1, v));
  }

  play(name: string) {
    if (!this.enabled) return;
    const now = Date.now();
    const last = this.lastPlayed.get(name) || 0;
    if (now - last < this.minIntervalMs) return;
    this.lastPlayed.set(name, now);

    const val = this.buffers.get(name);
    if (!val) return;

    if (this.context && val instanceof AudioBuffer) {
      const src = this.context.createBufferSource();
      src.buffer = val;
      const gain = this.context.createGain();
      gain.gain.value = this.volume;
      src.connect(gain).connect(this.context.destination);
      src.start(0);
    } else if (val instanceof HTMLAudioElement) {
      const a = val.cloneNode(true) as HTMLAudioElement;
      a.volume = this.volume;
      a.play().catch(() => {});
    } else {
      // Fallback: synthesize a short tone using WebAudio oscillator if available
      if (this.context) {
        try {
          const osc = this.context.createOscillator();
          const gain = this.context.createGain();
          osc.type = 'sine';
          osc.frequency.value = name === 'notify' ? 880 : 660;
          gain.gain.value = this.volume * 0.15;
          osc.connect(gain).connect(this.context.destination);
          osc.start();
          osc.stop(this.context.currentTime + 0.12);
        } catch (e) {
          // ignore
        }
      }
    }
  }
}

const player = new SoundPlayer();
export default player;
