import { Narration } from './narration.js';
import { cues } from './voice-cues.js';
// Tactile papercraft foley (PaperSound) + gentle wooden marimba/felt piano BGM + iPad Safari Japanese TTS.
import { japaneseVoice, spokenLine } from './speech.js';
import { PaperSound, FLAP_PRESETS } from '../lib/paper-sound.js';
import { scheduleHarpPluck, scheduleWarmBell } from '../lib/paper-music.js';

const PENTATONIC = [60, 62, 64, 67, 69, 72, 74, 76, 79, 81, 84]; // C major pentatonic
const CHIME_SCALE = [60, 62, 64, 65, 67, 69, 71, 72, 74]; // C4..D5 for 1..9 skip-counting

export class KukuAudio {
  constructor() {
    this.paper = new PaperSound({ flap: FLAP_PRESETS.warm });
    this.ctx = null;
    this.master = null;
    this.bgmGain = null;
    this.bgmOn = true;
    this.voiceOn = true;
    this.unlocked = false;
    this._bgmTimer = null;
    this._bgmStep = 0;
    this._nightMode = false;
    this._jaVoice = null;
    this.voices = [];
    try { this.preferredVoice = localStorage.getItem('kuku_ja_voice'); } catch {}
    this.speaking = false;
    this.narration = null;
    this.sequence = 0;
    this._speakTimer = null;

    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      const pick = () => {
        const voices = window.speechSynthesis.getVoices() || [];
        this.voices = voices.filter(v => /^ja(?:[-_]|$)/i.test(v.lang));
        this._jaVoice = japaneseVoice(this.voices, this.preferredVoice);
        this.onVoicesChanged?.();
      };
      pick();
      window.speechSynthesis.onvoiceschanged = pick;
    }
  }

  /** MUST be called inside a user gesture (e.g. tapping 'ひらく >') for iPad Safari! */
  unlock() {
    this.paper.unlock();
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) {
        this.ctx = new AC();
        this.narration = new Narration(this.ctx, cues);
        this.master = this.ctx.createGain();
        this.master.gain.value = 0.72;
        this.master.connect(this.ctx.destination);
        this.bgmGain = this.ctx.createGain();
        this.bgmGain.gain.value = this.bgmOn ? 0.34 : 0.0001;
        this.bgmGain.connect(this.master);
      }
    }
    if (this.ctx && ['suspended', 'interrupted'].includes(this.ctx.state)) {
      this.ctx.resume().catch(() => {});
    }
    // Warm up iPad Safari speechSynthesis inside user gesture
    if (!this.unlocked && 'speechSynthesis' in window) {
      try {
        const u = new SpeechSynthesisUtterance('');
        u.lang = 'ja-JP';
        u.volume = 0;
        window.speechSynthesis.speak(u);
      } catch {
        // ignore
      }
    }
    if (!this.unlocked) this.preload('hello');
    this.unlocked = true;
    if (this.bgmOn && !this._bgmTimer) this.startBgm();
  }

  setNightMode(isNight) {
    this._nightMode = !!isNight;
  }

  selectVoice(uri) {
    this.preferredVoice = uri;
    this._jaVoice = japaneseVoice(this.voices, uri);
    try { localStorage.setItem('kuku_ja_voice', uri); } catch {}
  }

  _mixSpeech(active) {
    this.speaking = active;
    if (!this.bgmGain || !this.ctx) return;
    const level = this.bgmOn ? (active ? .1 : .34) : .0001;
    this.bgmGain.gain.setTargetAtTime(level, this.ctx.currentTime, active ? .04 : .19);
  }

  setBgm(on) {
    this.bgmOn = !!on;
    this._mixSpeech(this.speaking);
    if (this.bgmOn && this.unlocked && !this._bgmTimer) this.startBgm();
    if (!this.bgmOn && this._bgmTimer) {
      clearInterval(this._bgmTimer);
      this._bgmTimer = null;
    }
  }

  setVoice(on) {
    this.voiceOn = !!on;
    if (!this.voiceOn) this.stopSpeech();
  }

  startBgm() {
    if (this._bgmTimer || !this.ctx) return;
    // Gentle music-box & harp storybook pattern (cheerful daytime / dreamy nighttime)
    const dayPattern = [
      64, null, 67, 72, null, 71, 67, null,
      69, null, 72, 76, null, 74, 72, null,
      67, null, 69, 72, null, 67, 64, null,
      62, null, 67, 69, 67, null, null, null,
    ];
    const nightPattern = [
      69, null, 72, null, 76, null, 72, null,
      74, null, 71, null, 67, null, null, null,
      64, null, 69, null, 72, null, 76, null,
      74, null, 72, null, 69, null, null, null,
    ];
    const bassPattern = [48, null, null, null, 55, null, null, null, 53, null, null, null, 55, null, null, null];

    this._bgmTimer = setInterval(() => {
      if (!this.bgmOn || !this.ctx || this.ctx.state !== 'running') return;
      const now = this.ctx.currentTime + 0.04;
      const pat = this._nightMode ? nightPattern : dayPattern;
      const note = pat[this._bgmStep % pat.length];
      const bass = bassPattern[this._bgmStep % bassPattern.length];
      if (note != null) {
        if (this._nightMode) {
          scheduleWarmBell(this.ctx, this.bgmGain, note + 12, now, { vel: 0.14, pan: (Math.random() - 0.5) * 0.3, dur: 2.2 });
        } else {
          scheduleHarpPluck(this.ctx, this.bgmGain, note, now, { vel: 0.22, pan: (Math.random() - 0.5) * 0.25, dur: 1.5 });
        }
      }
      if (bass != null) {
        scheduleHarpPluck(this.ctx, this.bgmGain, bass, now, { vel: 0.13, pan: 0, dur: 2.1 });
      }
      this._bgmStep++;
    }, 340);
  }

  flap(size = 0.65, up = true, pan = 0) {
    this.paper.flap({ size, up, pan, distance: 0 });
  }

  cardSnap() {
    this.paper.flap({ size: 0.28, up: true, pan: 0.15, distance: 0 });
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    scheduleHarpPluck(this.ctx, this.master, 72, now, { vel: 0.24, dur: 0.7 });
    scheduleWarmBell(this.ctx, this.master, 79, now + 0.06, { vel: 0.16, dur: 0.9 });
  }

  countNote(index0) {
    if (!this.ctx) return;
    const midi = CHIME_SCALE[Math.min(CHIME_SCALE.length - 1, Math.max(0, index0))];
    const now = this.ctx.currentTime;
    scheduleHarpPluck(this.ctx, this.master, midi + 12, now, { vel: 0.26, dur: 0.9 });
    this.paper.flap({ size: 0.2, up: true, pan: (index0 - 4) * 0.12 });
  }

  chimeSuccess() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    [72, 76, 79, 84].forEach((m, i) => {
      scheduleWarmBell(this.ctx, this.master, m, now + i * 0.08, { vel: 0.2, pan: (i - 1.5) * 0.2, dur: 1.4 });
    });
  }

  chimeGentleTry() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    scheduleHarpPluck(this.ctx, this.master, 64, now, { vel: 0.2, dur: 0.8 });
    scheduleHarpPluck(this.ctx, this.master, 62, now + 0.14, { vel: 0.18, dur: 0.9 });
  }

  chimeMagic() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    [72, 74, 76, 79, 84].forEach((m, i) => {
      scheduleWarmBell(this.ctx, this.master, m, now + i * 0.065, { vel: 0.15, pan: (i - 2) * 0.22, dur: 1.6 });
    });
  }

  chimeBeat(accent = false) {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    scheduleHarpPluck(this.ctx, this.master, accent ? 76 : 67, now, { vel: accent ? 0.22 : 0.14, dur: 0.45 });
  }

  /** Playful water plop / splash when tapping pond or jumping koi! */
  chimeSplash() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(340, now);
    osc.frequency.exponentialRampToValueAtTime(760, now + 0.12);
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.16, now + 0.015);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
    osc.connect(g);
    g.connect(this.master);
    osc.start(now);
    osc.stop(now + 0.2);
    scheduleWarmBell(this.ctx, this.master, 84, now + 0.05, { vel: 0.1, dur: 0.6 });
  }

  /** Cute double-chirp ribbit when tapping Kero-chan or baby frogs! */
  chimeRibbit() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    [0, 0.12].forEach((off, i) => {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(i === 0 ? 310 : 390, now + off);
      osc.frequency.exponentialRampToValueAtTime(i === 0 ? 520 : 660, now + off + 0.09);
      g.gain.setValueAtTime(0.001, now + off);
      g.gain.linearRampToValueAtTime(0.18, now + off + 0.012);
      g.gain.exponentialRampToValueAtTime(0.001, now + off + 0.11);
      osc.connect(g);
      g.connect(this.master);
      osc.start(now + off);
      osc.stop(now + off + 0.12);
    });
  }

  get useBookVoice() {
    return !this.preferredVoice || this.preferredVoice === 'book';
  }

  preload(track) {
    if (this.useBookVoice && this.voiceOn) this.narration?.load(track);
  }

  stopSpeech() {
    this.sequence++;
    this.narration?.stop();
    if (this.speaking) this._mixSpeech(false);
    clearTimeout(this._speakTimer);
    this.finishSpeech?.();
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      try { window.speechSynthesis.cancel(); } catch {}
    }
  }

  // Always release the caller, including when a new card interrupts a line.
  async speak(text, ...parts) {
    this.stopSpeech();
    if (!this.voiceOn) return;
    const sequence = this.sequence;
    if (this.narration && this.useBookVoice) {
      // Keep the complete sentence for device speech, including spacing.
      const lines = parts.length ? parts : [text];
      if (lines.every(line => cues[line])) {
        for (const line of lines) {
          const status = await this.narration.play(line, () => this._mixSpeech(true));
          if (sequence !== this.sequence) return;
          this._mixSpeech(false);
          if (status === 'missing') return this._deviceSpeech(line === lines[0] ? text : line);
        }
        return;
      }
    }
    return this._deviceSpeech(text);
  }

  _deviceSpeech(text) {
    if (typeof window === 'undefined' || !window.speechSynthesis) return Promise.resolve();
    return new Promise(resolve => {
      let guard;
      const finish = () => {
        if (this.finishSpeech !== finish) return;
        clearTimeout(guard);
        this.finishSpeech = null;
        this._mixSpeech(false);
        resolve();
      };
      this.finishSpeech = finish;
      // Safari can drop an utterance started immediately after cancel().
      this._speakTimer = setTimeout(() => {
        try {
          const { words, rate } = spokenLine(text);
          const u = new SpeechSynthesisUtterance(words);
          u.lang = 'ja-JP';
          if (this._jaVoice) u.voice = this._jaVoice;
          u.rate = rate;
          u.pitch = 1;
          u.onstart = () => {
            if (this.finishSpeech === finish) this._mixSpeech(true);
          };
          u.onend = u.onerror = finish;
          guard = setTimeout(finish, Math.max(3200, words.length * 300));
          window.speechSynthesis.speak(u);
        } catch { finish(); }
      }, 45);
    });
  }
}
