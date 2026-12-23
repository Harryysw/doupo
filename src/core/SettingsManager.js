import { globalEvents } from './EventBus.js';

const SETTINGS_STORAGE_KEY = 'doupo_settings_v1';

export const DEFAULT_KEYBINDS = {
  up: 'KeyW',
  down: 'KeyS',
  left: 'KeyA',
  right: 'KeyD',
  interact: 'KeyF',
  sprint: 'ShiftLeft',
  dash: 'Space',
  meditate: 'KeyG',
  toggleRuler: 'KeyX',
  skillQ: 'KeyQ',
  skillE: 'KeyE',
  skillR: 'KeyR',
  potion: 'Digit1',
  map: 'KeyM',
  menu: 'Tab'
};

export const KEYBIND_LABELS = {
  up: '向上移动',
  down: '向下移动',
  left: '向左移动',
  right: '向右移动',
  interact: '交互 / 采药 / 对话',
  sprint: '按住奔跑疾行',
  dash: '身法闪避',
  meditate: '安全区打坐吐纳',
  toggleRuler: '背负 / 持握玄重尺',
  skillQ: '斗技：吸掌',
  skillE: '斗技：八极崩',
  skillR: '斗技：吹火掌',
  potion: '快捷服用回春散',
  map: '打开乌坦城舆图',
  menu: '打开综合菜单'
};

/**
 * 系统设置与自定义键位管理器
 * 负责自定义键位持久化、震屏开关、对话打字机速度以及键位实时同步
 */
export class SettingsManager {
  constructor() {
    this.keybinds = { ...DEFAULT_KEYBINDS };
    this.screenShakeEnabled = true;
    this.typewriterSpeed = 52; // 30 慢 | 52 中 | 95 快 | 9999 瞬显

    this.load();
  }

  load() {
    try {
      const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (parsed.keybinds) {
        this.keybinds = { ...DEFAULT_KEYBINDS, ...parsed.keybinds };
      }
      if (typeof parsed.screenShakeEnabled === 'boolean') {
        this.screenShakeEnabled = parsed.screenShakeEnabled;
      }
      if (typeof parsed.typewriterSpeed === 'number') {
        this.typewriterSpeed = parsed.typewriterSpeed;
      }
    } catch (err) {
      console.warn('读取系统设置失败，使用默认配置:', err);
    }
  }

  save() {
    try {
      localStorage.setItem(
        SETTINGS_STORAGE_KEY,
        JSON.stringify({
          keybinds: this.keybinds,
          screenShakeEnabled: this.screenShakeEnabled,
          typewriterSpeed: this.typewriterSpeed
        })
      );
    } catch (err) {
      console.warn('保存系统设置失败:', err);
    }
    globalEvents.emit('settingsChanged', this);
  }

  getBind(action) {
    return this.keybinds[action] || DEFAULT_KEYBINDS[action];
  }

  setBind(action, code) {
    if (!DEFAULT_KEYBINDS[action]) return;
    const prevCode = this.keybinds[action];
    for (const [k, v] of Object.entries(this.keybinds)) {
      if (k !== action && v === code) {
        this.keybinds[k] = prevCode;
      }
    }
    this.keybinds[action] = code;
    this.save();
  }

  resetKeybinds() {
    this.keybinds = { ...DEFAULT_KEYBINDS };
    this.save();
  }

  setScreenShake(enabled) {
    this.screenShakeEnabled = !!enabled;
    this.save();
  }

  setTypewriterSpeed(speed) {
    this.typewriterSpeed = speed;
    this.save();
  }

  formatKeyCode(code) {
    if (!code) return '-';
    if (code === 'Space') return '空格';
    if (code === 'ShiftLeft' || code === 'ShiftRight') return 'Shift';
    if (code === 'Tab') return 'Tab';
    if (code === 'Escape') return 'Esc';
    if (code === 'Enter') return 'Enter';
    if (code.startsWith('Key')) return code.slice(3);
    if (code.startsWith('Digit')) return code.slice(5);
    if (code.startsWith('Arrow')) return code.replace('Arrow', '');
    return code;
  }
}
