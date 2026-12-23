/**
 * 国风玄幻程序化音频引擎 (AudioManager - Web Audio API)
 * 零外部音频资源依赖：自动合成国风五声调式古筝/古琴氛围背景音 + 完整战斗/探索/UI音效
 * 首次用户交互自动解锁 AudioContext，支持 [V] 键静音切换
 */
import { globalEvents } from './EventBus.js';

const PENTATONIC = {
  calm:  [293.66, 329.63, 392.00, 440.00, 523.25, 587.33, 659.25], // D 羽/商调式（萧家/后山静谧）
  duel:  [220.00, 261.63, 293.66, 329.63, 392.00, 440.00, 523.25], // A 羽调式（比武/招生紧迫）
  night: [196.00, 220.00, 261.63, 293.66, 329.63, 392.00],         // 低沉潜行调式（加列别院夜探）
};

class AudioManager {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.bgmGain = null;
    this.sfxGain = null;
    this.muted = false;
    this.unlocked = false;
    this.mood = 'calm';
    this.bgmTimer = null;
    this.stepCooldown = 0;
    this._bound = false;
  }

  init() {
    if (this._bound || typeof window === 'undefined') return;
    this._bound = true;

    const unlock = () => this.unlock();
    window.addEventListener('pointerdown', unlock, { passive: true });
    window.addEventListener('keydown', (e) => {
      this.unlock();
      if (e.code === 'KeyV' && !e.repeat) {
        const activeTag = document.activeElement?.tagName;
        if (activeTag !== 'INPUT' && activeTag !== 'TEXTAREA') {
          this.toggleMute();
        }
      }
    }, { passive: true });

    // 自动监听全局战斗/剧情/场景事件播放对应音效
    globalEvents.on('playSfx', (payload) => {
      if (typeof payload === 'string') this.play(payload);
      else if (payload?.name) this.play(payload.name, payload);
    });

    globalEvents.on('sceneChanged', (sceneId) => {
      const id = typeof sceneId === 'string' ? sceneId : (sceneId?.id || '');
      if (/arena|exam/.test(id)) this.setMood('duel');
      else if (/dungeon|jialie/.test(id)) this.setMood('night');
      else this.setMood('calm');
      this.play('scene_transition');
    });

    globalEvents.on('douqiTitleChanged', () => this.play('breakthrough'));
    globalEvents.on('playerAttack', (data) => this.play('swing', { combo: data?.comboStep || 0, heavy: Boolean(data?.isHeavy) }));
    globalEvents.on('playerDash', () => this.play('dash'));
    globalEvents.on('playerParry', () => this.play('parry'));
    globalEvents.on('playerBlock', () => this.play('block'));
    globalEvents.on('enemyHit', (data) => this.play(data?.heavy ? 'heavy_hit' : 'hit'));
    globalEvents.on('darkForceDetonate', () => this.play('dark_detonate'));
    globalEvents.on('skillCast', (skillKey) => {
      if (skillKey === 'Q') this.play('suction');
      else if (skillKey === 'E') this.play('dark_detonate');
      else if (skillKey === 'R') this.play('fire');
    });
  }

  unlock() {
    if (this.unlocked || typeof window === 'undefined') return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    try {
      this.ctx = new AudioCtx();
      if (this.ctx.state === 'suspended') this.ctx.resume();

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : 0.75;
      this.masterGain.connect(this.ctx.destination);

      this.bgmGain = this.ctx.createGain();
      this.bgmGain.gain.value = 0.22;
      this.bgmGain.connect(this.masterGain);

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = 0.65;
      this.sfxGain.connect(this.masterGain);

      this.unlocked = true;
      this._startBgmLoop();
    } catch {
      // Ignore audio init restrictions
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.muted ? 0 : 0.75, this.ctx.currentTime, 0.04);
    }
    globalEvents.emit('audioMuteChanged', this.muted);
    return this.muted;
  }

  setMood(mood) {
    if (PENTATONIC[mood]) this.mood = mood;
  }

  _startBgmLoop() {
    if (this.bgmTimer) clearInterval(this.bgmTimer);
    let step = 0;
    this.bgmTimer = setInterval(() => {
      if (!this.ctx || this.muted || this.ctx.state !== 'running') return;
      const scale = PENTATONIC[this.mood] || PENTATONIC.calm;
      // 轻柔古筝/古琴五声拨弦（带休止留白，不吵闹）
      if (Math.random() < (this.mood === 'duel' ? 0.82 : 0.62)) {
        const idx = (step + Math.floor(Math.random() * 3)) % scale.length;
        const freq = scale[idx] * (this.mood === 'night' ? 0.5 : 1);
        this._pluckGuzheng(freq, this.mood === 'duel' ? 0.9 : 1.7, 0.14);
        if (step % 4 === 0) {
          this._pluckGuzheng(scale[0] * 0.5, 2.4, 0.10);
        }
      }
      step++;
    }, 950);
  }

  _pluckGuzheng(freq, duration = 1.4, vol = 0.14) {
    if (!this.ctx || !this.bgmGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'triangle';
    osc2.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    osc2.frequency.setValueAtTime(freq * 2, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(vol, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + duration);

    osc.connect(gain);
    osc2.connect(gain);
    gain.connect(this.bgmGain);

    osc.start(now);
    osc2.start(now);
    osc.stop(now + duration + 0.05);
    osc2.stop(now + duration + 0.05);
  }

  _noiseBurst(duration, filterFreq, vol = 0.25, q = 1.2) {
    if (!this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    const bufSize = Math.max(1, Math.floor(this.ctx.sampleRate * duration));
    const buf = this.ctx.createBuffer(1, bufSize, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufSize; i++) data[i] = Math.random() * 2 - 1;

    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(filterFreq, now);
    filter.Q.value = q;

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);
    src.start(now);
  }

  play(name, opts = {}) {
    if (!this.ctx || this.muted || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;

    switch (name) {
      case 'swing': {
        const pitch = opts.heavy ? 180 : 280 + (opts.combo || 0) * 65;
        this._noiseBurst(opts.heavy ? 0.22 : 0.13, pitch, opts.heavy ? 0.34 : 0.22, 1.8);
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(pitch * 1.1, now);
        osc.frequency.exponentialRampToValueAtTime(75, now + 0.14);
        g.gain.setValueAtTime(0.16, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
        osc.connect(g); g.connect(this.sfxGain);
        osc.start(now); osc.stop(now + 0.16);
        break;
      }
      case 'hit':
      case 'heavy_hit': {
        const heavy = name === 'heavy_hit';
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(heavy ? 145 : 190, now);
        osc.frequency.exponentialRampToValueAtTime(38, now + (heavy ? 0.18 : 0.1));
        g.gain.setValueAtTime(heavy ? 0.42 : 0.28, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + (heavy ? 0.19 : 0.11));
        osc.connect(g); g.connect(this.sfxGain);
        osc.start(now); osc.stop(now + 0.2);
        this._noiseBurst(heavy ? 0.1 : 0.06, heavy ? 520 : 880, heavy ? 0.26 : 0.15, 1.0);
        break;
      }
      case 'parry': {
        // 清脆金属弹反“叮——！”
        [1320, 1980, 2640].forEach((freq, i) => {
          const osc = this.ctx.createOscillator();
          const g = this.ctx.createGain();
          osc.type = i === 0 ? 'triangle' : 'sine';
          osc.frequency.setValueAtTime(freq, now);
          osc.frequency.exponentialRampToValueAtTime(freq * 0.96, now + 0.42);
          g.gain.setValueAtTime(0.24 / (i + 1), now);
          g.gain.exponentialRampToValueAtTime(0.001, now + 0.42);
          osc.connect(g); g.connect(this.sfxGain);
          osc.start(now); osc.stop(now + 0.45);
        });
        break;
      }
      case 'block': {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'square';
        osc.frequency.setValueAtTime(220, now);
        osc.frequency.exponentialRampToValueAtTime(90, now + 0.09);
        g.gain.setValueAtTime(0.18, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
        osc.connect(g); g.connect(this.sfxGain);
        osc.start(now); osc.stop(now + 0.11);
        break;
      }
      case 'dark_detonate': {
        // 八极崩暗劲重低音震爆
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(120, now);
        osc.frequency.exponentialRampToValueAtTime(28, now + 0.32);
        g.gain.setValueAtTime(0.38, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.34);
        osc.connect(g); g.connect(this.sfxGain);
        osc.start(now); osc.stop(now + 0.36);
        this._noiseBurst(0.24, 240, 0.35, 0.8);
        break;
      }
      case 'fire': {
        this._noiseBurst(0.36, 420, 0.34, 0.7);
        break;
      }
      case 'suction': {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(140, now);
        osc.frequency.exponentialRampToValueAtTime(480, now + 0.22);
        g.gain.setValueAtTime(0.2, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
        osc.connect(g); g.connect(this.sfxGain);
        osc.start(now); osc.stop(now + 0.25);
        break;
      }
      case 'dash': {
        this._noiseBurst(0.14, 720, 0.2, 1.6);
        break;
      }
      case 'step': {
        if (now - this.stepCooldown < 0.26) return;
        this.stepCooldown = now;
        this._noiseBurst(0.045, 320 + Math.random() * 90, 0.08, 2.2);
        break;
      }
      case 'breakthrough': {
        // 境界突破五声上行琶音
        [293.66, 392.00, 440.00, 587.33, 880.00].forEach((freq, i) => {
          setTimeout(() => this._pluckGuzheng(freq, 1.6, 0.24), i * 85);
        });
        break;
      }
      case 'scene_transition': {
        this._noiseBurst(0.18, 300, 0.1, 1.2);
        break;
      }
      case 'ui': {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(660, now);
        g.gain.setValueAtTime(0.1, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
        osc.connect(g); g.connect(this.sfxGain);
        osc.start(now); osc.stop(now + 0.07);
        break;
      }
    }
  }
}

export const audioManager = new AudioManager();
