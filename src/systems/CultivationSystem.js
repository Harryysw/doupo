import { globalEvents } from '../core/EventBus.js';

/**
 * 灵台参悟 · 经脉行功系统 (CultivationSystem)
 * 参考《鬼谷八荒》功法参悟玩法：
 * 习得斗技卷轴或磨砺斗技时进入独立水墨灵台界面，鼠标牵引灵识吸收同属性【天地灵珠】、
 * 规避暗紫【经脉杂念/心魔】，依次点亮【入门 30% → 贯通 70% → 成势 100%】三处经脉窍穴。
 * 零心魔无伤参悟将触发【顿悟】并额外奖励初始斗技熟练度！
 */
const SKILL_LORE = {
  q: {
    name: '黄阶高级 · 吸掌',
    color: '#00e5ff',
    glow: 'rgba(0, 229, 255, 0.55)',
    tip: '药老：“吸掌重在掌心生涡、牵引天地灵气。顺着青色灵珠行功，莫被杂念扰乱气机！”',
    orbSpeed: 88,
    demonCount: 4
  },
  r: {
    name: '玄阶中级 · 吹火掌',
    color: '#ff9f1a',
    glow: 'rgba(255, 159, 26, 0.58)',
    tip: '药老：“吹火掌乃火属性中阶斗技，烈焰刚猛却易焚脉。收拢赤金火珠，切记避开狂暴浊气！”',
    orbSpeed: 105,
    demonCount: 5
  },
  e: {
    name: '玄阶高级 · 八极崩',
    color: '#ff4757',
    glow: 'rgba(255, 71, 87, 0.62)',
    tip: '药老：“八极崩近乎地阶威力，暗劲藏于骨节！稳住心神吸纳赤红劲珠，碰上心魔极易经脉反噬！”',
    orbSpeed: 118,
    demonCount: 6
  }
};

export class CultivationSystem {
  constructor() {
    const hasDom = typeof document !== 'undefined';
    this.modalEl = hasDom ? document.getElementById('cultivation-modal') : null;
    this.canvas = hasDom ? document.getElementById('cultivation-canvas') : null;
    this.ctx = this.canvas ? this.canvas.getContext('2d') : null;
    this.titleEl = hasDom ? document.getElementById('cultivation-title') : null;
    this.tipEl = hasDom ? document.getElementById('cultivation-tip') : null;
    this.progressFillEl = hasDom ? document.getElementById('cultivation-progress') : null;
    this.statusEl = hasDom ? document.getElementById('cultivation-status') : null;
    this.cancelBtn = hasDom ? document.getElementById('cultivation-cancel-btn') : null;

    this.isActive = false;
    this.isFinished = false;
    this.skillId = 'q';
    this.mode = 'learn'; // 'learn' | 'refine'
    this.onComplete = null;
    this.onCancel = null;

    this.progress = 0;
    this.mistakes = 0;
    this.shockTimer = 0;
    this.time = 0;

    this.w = this.canvas ? this.canvas.width : 680;
    this.h = this.canvas ? this.canvas.height : 380;
    this.cursor = { x: this.w / 2, y: this.h / 2 };
    this.trail = [];
    this.orbs = [];
    this.particles = [];
    this.spawnTimer = 0;

    this._bindEvents();
  }

  _updateCursorFromClient(clientX, clientY) {
    if (!this.isActive || !this.canvas) return;
    const rect = this.canvas.getBoundingClientRect();
    if (!rect || rect.width <= 0 || rect.height <= 0) return;
    const nx = ((clientX - rect.left) / rect.width) * this.w;
    const ny = ((clientY - rect.top) / rect.height) * this.h;
    this.cursor.x = Math.max(0, Math.min(this.w, nx));
    this.cursor.y = Math.max(0, Math.min(this.h, ny));
  }

  _bindEvents() {
    if (typeof window !== 'undefined') {
      const onPointerMove = (e) => {
        if (!this.isActive) return;
        this._updateCursorFromClient(e.clientX, e.clientY);
      };
      window.addEventListener('pointermove', onPointerMove);
      window.addEventListener('mousemove', onPointerMove);
      window.addEventListener('keydown', (e) => {
        if (this.isActive && !this.isFinished && e.code === 'Escape') {
          e.preventDefault();
          this.cancel();
        }
      });
    }
    if (this.canvas) {
      this.canvas.addEventListener('pointermove', (e) => {
        this._updateCursorFromClient(e.clientX, e.clientY);
      });
    }
    if (this.cancelBtn) {
      this.cancelBtn.addEventListener('click', () => this.cancel());
    }

    globalEvents.on('startCultivation', (opts) => {
      if (opts && opts.skillId) {
        this.start(opts);
      }
    });
  }

  start({ skillId = 'q', mode = 'learn', onComplete = null, onCancel = null } = {}) {
    if (!this.modalEl || !this.ctx) {
      // 无 DOM 环境（如单元测试）直接完成回调
      if (onComplete) onComplete({ skillId, flawless: true, bonusMastery: 15 });
      return;
    }

    const lore = SKILL_LORE[skillId] || SKILL_LORE.q;
    this.skillId = skillId;
    this.mode = mode;
    this.onComplete = onComplete;
    this.onCancel = onCancel;
    this.isActive = true;
    this.isFinished = false;
    this.progress = 0;
    this.mistakes = 0;
    this.shockTimer = 0;
    this.time = 0;
    this.orbs = [];
    this.particles = [];
    this.trail = [];
    this.cursor = { x: this.w / 2, y: this.h / 2 };
    this.spawnTimer = 0;

    if (this.titleEl) {
      this.titleEl.innerText = mode === 'refine'
        ? `灵台参悟 · 磨砺【${lore.name}】`
        : `灵台参悟 · 领悟【${lore.name}】`;
    }
    if (this.tipEl) this.tipEl.innerText = lore.tip;
    if (this.progressFillEl) this.progressFillEl.style.width = '0%';
    if (this.statusEl) {
      this.statusEl.innerText = '移动鼠标牵引灵识，吸收发光【天地灵珠】，躲避暗紫【经脉杂念】';
      this.statusEl.style.color = '#f1f2f6';
    }

    // 预生成初始灵珠与心魔
    for (let i = 0; i < 5; i++) this._spawnOrb(false);
    for (let i = 0; i < lore.demonCount; i++) this._spawnOrb(true);

    globalEvents.emit('pauseGame');
    globalEvents.emit('resetInput');
    this.modalEl.classList.remove('hidden');
  }

  cancel() {
    if (!this.isActive || this.isFinished) return;
    this.isActive = false;
    if (this.modalEl) this.modalEl.classList.add('hidden');
    globalEvents.emit('resumeGame');
    if (this.onCancel) this.onCancel();
  }

  _spawnOrb(isDemon) {
    const lore = SKILL_LORE[this.skillId] || SKILL_LORE.q;
    const edge = Math.floor(Math.random() * 4);
    let x = 0;
    let y = 0;
    if (edge === 0) { x = Math.random() * this.w; y = -16; }
    else if (edge === 1) { x = this.w + 16; y = Math.random() * this.h; }
    else if (edge === 2) { x = Math.random() * this.w; y = this.h + 16; }
    else { x = -16; y = Math.random() * this.h; }

    // 朝向画面中心附近漂移
    const targetX = this.w * (0.25 + Math.random() * 0.5);
    const targetY = this.h * (0.25 + Math.random() * 0.5);
    const ang = Math.atan2(targetY - y, targetX - x);
    const speed = (isDemon ? lore.orbSpeed * 0.92 : lore.orbSpeed) * (0.8 + Math.random() * 0.45);

    this.orbs.push({
      x, y,
      vx: Math.cos(ang) * speed,
      vy: Math.sin(ang) * speed,
      r: isDemon ? 15 : 13,
      isDemon,
      pulse: Math.random() * Math.PI * 2
    });
  }

  _spawnBurst(x, y, color, count = 10) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 40 + Math.random() * 110;
      this.particles.push({
        x, y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp,
        r: 2 + Math.random() * 2.5,
        color,
        life: 0.45,
        maxLife: 0.45
      });
    }
  }

  update(dt) {
    if (!this.isActive || !this.ctx) return;
    const stepDt = Math.min(dt, 0.05);
    this.time += stepDt;
    if (this.shockTimer > 0) this.shockTimer = Math.max(0, this.shockTimer - stepDt);

    const lore = SKILL_LORE[this.skillId] || SKILL_LORE.q;

    if (!this.isFinished) {
      // 记录灵识尾迹
      this.trail.unshift({ x: this.cursor.x, y: this.cursor.y });
      if (this.trail.length > 14) this.trail.pop();

      // 持续补充灵珠与杂念
      this.spawnTimer -= stepDt;
      if (this.spawnTimer <= 0) {
        this.spawnTimer = 0.55;
        const qiCount = this.orbs.filter((o) => !o.isDemon).length;
        const demonCount = this.orbs.filter((o) => o.isDemon).length;
        if (qiCount < 6) this._spawnOrb(false);
        if (demonCount < lore.demonCount) this._spawnOrb(true);
      }

      for (let i = this.orbs.length - 1; i >= 0; i--) {
        const o = this.orbs[i];
        o.x += o.vx * stepDt;
        o.y += o.vy * stepDt;
        o.pulse += stepDt * 4.5;

        // 飞出边界回收
        if (o.x < -40 || o.x > this.w + 40 || o.y < -40 || o.y > this.h + 40) {
          this.orbs.splice(i, 1);
          continue;
        }

        // 与灵识光团碰撞判定
        const dist = Math.hypot(o.x - this.cursor.x, o.y - this.cursor.y);
        if (dist <= o.r + 14) {
          if (o.isDemon) {
            this.mistakes += 1;
            this.shockTimer = 0.35;
            this.progress = Math.max(0, this.progress - 9);
            this._spawnBurst(o.x, o.y, '#9b59b6', 14);
            globalEvents.emit('playSfx', 'block');
            if (this.statusEl) {
              this.statusEl.innerText = `⚠️ 触碰经脉杂念！气血震荡，参悟回退（失误 ${this.mistakes} 次）`;
              this.statusEl.style.color = '#ff6b81';
            }
          } else {
            const gain = this.mode === 'refine' ? 14 : 12;
            this.progress = Math.min(100, this.progress + gain);
            this._spawnBurst(o.x, o.y, lore.color, 12);
            globalEvents.emit('playSfx', 'ui');
            const stage = this.progress >= 70 ? '经脉贯通，即将成势！' : (this.progress >= 30 ? '初窥门径，气旋渐稳...' : '灵气入脉，继续引气！');
            if (this.statusEl) {
              this.statusEl.innerText = `✨ 参悟进度 ${Math.round(this.progress)}% — ${stage}`;
              this.statusEl.style.color = '#7bed9f';
            }
          }
          this.orbs.splice(i, 1);
          if (this.progressFillEl) this.progressFillEl.style.width = `${Math.round(this.progress)}%`;

          if (this.progress >= 100) {
            this._complete(lore);
            break;
          }
        }
      }
    }

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx * stepDt;
      p.y += p.vy * stepDt;
      p.life -= stepDt;
      if (p.life <= 0) this.particles.splice(i, 1);
    }

    this._render(lore);
  }

  _complete(lore) {
    this.isFinished = true;
    const flawless = this.mistakes === 0;
    const bonusMastery = flawless ? 15 : 5;
    globalEvents.emit('playSfx', 'breakthrough');
    this._spawnBurst(this.w / 2, this.h / 2, '#ffd32a', 28);

    if (this.statusEl) {
      this.statusEl.innerText = flawless
        ? `🌟 零杂念顿悟！彻底掌握【${lore.name}】（额外奖励熟练度 +${bonusMastery}）`
        : `🔥 参悟大成！已领悟【${lore.name}】（熟练度 +${bonusMastery}）`;
      this.statusEl.style.color = '#ffd32a';
    }

    setTimeout(() => {
      this.isActive = false;
      if (this.modalEl) this.modalEl.classList.add('hidden');
      globalEvents.emit('resumeGame');
      if (this.onComplete) {
        this.onComplete({ skillId: this.skillId, flawless, bonusMastery });
      }
    }, 1050);
  }

  _render(lore) {
    const ctx = this.ctx;
    const w = this.w;
    const h = this.h;
    const cx = w / 2;
    const cy = h / 2;

    // 1. 水墨灵台深空底色
    const bg = ctx.createRadialGradient(cx, cy, 20, cx, cy, w * 0.65);
    bg.addColorStop(0, this.shockTimer > 0 ? '#3a1628' : '#1b2234');
    bg.addColorStop(1, '#090b12');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // 2. 丹田八卦/经脉旋转灵阵
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(this.time * 0.35);
    ctx.strokeStyle = 'rgba(255, 195, 18, 0.16)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(0, 0, 118, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([8, 8]);
    ctx.beginPath();
    ctx.arc(0, 0, 74, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    // 3. 三个经脉窍穴节点（入门 30% / 贯通 70% / 成势 100%）
    const nodes = [
      { x: cx - 150, y: cy + 80, threshold: 30, label: '入门' },
      { x: cx,       y: cy - 115, threshold: 70, label: '贯通' },
      { x: cx + 150, y: cy + 80, threshold: 100, label: '成势' }
    ];
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(nodes[0].x, nodes[0].y);
    ctx.lineTo(nodes[1].x, nodes[1].y);
    ctx.lineTo(nodes[2].x, nodes[2].y);
    ctx.stroke();

    for (const n of nodes) {
      const lit = this.progress >= n.threshold;
      ctx.fillStyle = lit ? lore.color : 'rgba(255, 255, 255, 0.12)';
      ctx.strokeStyle = lit ? '#ffd32a' : 'rgba(255, 255, 255, 0.3)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(n.x, n.y, lit ? 11 : 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = lit ? '#ffd32a' : 'rgba(255, 255, 255, 0.45)';
      ctx.font = 'bold 11px "Microsoft YaHei", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(n.label, n.x, n.y + 24);
    }
    ctx.restore();

    // 4. 绘制天地灵珠 & 经脉杂念心魔
    for (const o of this.orbs) {
      const pr = o.r + Math.sin(o.pulse) * 2;
      ctx.save();
      if (o.isDemon) {
        const g = ctx.createRadialGradient(o.x, o.y, 2, o.x, o.y, pr * 1.45);
        g.addColorStop(0, '#e056fd');
        g.addColorStop(0.55, '#6c2bd9');
        g.addColorStop(1, 'rgba(108, 43, 217, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(o.x, o.y, pr * 1.45, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = 'rgba(255, 71, 87, 0.75)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(o.x, o.y, pr, 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 10px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('魔', o.x, o.y + 3.5);
      } else {
        const g = ctx.createRadialGradient(o.x, o.y, 2, o.x, o.y, pr * 1.6);
        g.addColorStop(0, '#ffffff');
        g.addColorStop(0.45, lore.color);
        g.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(o.x, o.y, pr * 1.6, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // 5. 灵识拖尾与光团
    if (this.trail.length > 1) {
      ctx.save();
      for (let i = 0; i < this.trail.length - 1; i++) {
        const a = (1 - i / this.trail.length) * 0.65;
        ctx.strokeStyle = `rgba(255, 211, 42, ${a.toFixed(3)})`;
        ctx.lineWidth = Math.max(1.5, (1 - i / this.trail.length) * 10);
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(this.trail[i].x, this.trail[i].y);
        ctx.lineTo(this.trail[i + 1].x, this.trail[i + 1].y);
        ctx.stroke();
      }
      ctx.restore();
    }

    ctx.save();
    const cg = ctx.createRadialGradient(this.cursor.x, this.cursor.y, 2, this.cursor.x, this.cursor.y, 18);
    cg.addColorStop(0, '#ffffff');
    cg.addColorStop(0.5, '#ffd32a');
    cg.addColorStop(1, 'rgba(255, 211, 42, 0)');
    ctx.fillStyle = cg;
    ctx.beginPath();
    ctx.arc(this.cursor.x, this.cursor.y, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // 6. 吸收粒子
    for (const p of this.particles) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }
}
