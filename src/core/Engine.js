/**
 * 游戏内核引擎
 * 管理游戏主循环、时间步长(dt)、全局卡肉顿挫(Hitstop)、关键时刻时间膨胀慢动作(SlowMo)与窗口自适应
 */
export class Engine {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.width = canvas.width = window.innerWidth;
    this.height = canvas.height = window.innerHeight;

    this.isRunning = false;
    this.isPaused = false;
    this.lastTime = 0;

    // 卡肉顿挫 (Hitstop) 帧计数
    this.hitstopFrames = 0;

    // 关键破招/弹反/暗劲满层引爆的时间膨胀慢动作
    this.slowMoTimer = 0;
    this.slowMoScale = 1.0;

    // 生命周期回调
    this.updateCallback = null;
    this.renderCallback = null;
    this.resizeCallback = null;

    this._setupResize();
  }

  _setupResize() {
    window.addEventListener('resize', () => {
      this.width = this.canvas.width = window.innerWidth;
      this.height = this.canvas.height = window.innerHeight;
      if (this.resizeCallback) {
        this.resizeCallback(this.width, this.height);
      }
    });
  }

  setUpdateCallback(fn) {
    this.updateCallback = fn;
  }

  setRenderCallback(fn) {
    this.renderCallback = fn;
  }

  setResizeCallback(fn) {
    this.resizeCallback = fn;
  }

  triggerHitstop(frames = 6) {
    this.hitstopFrames = Math.max(this.hitstopFrames, frames);
  }

  triggerSlowMo(duration = 0.14, scale = 0.28) {
    this.slowMoTimer = Math.max(this.slowMoTimer, duration);
    this.slowMoScale = Math.min(this.slowMoScale, scale);
  }

  pause() {
    this.isPaused = true;
  }

  resume() {
    this.isPaused = false;
  }

  start() {
    if (this.isRunning) return;
    this.isRunning = true;
    this.lastTime = performance.now();
    requestAnimationFrame((t) => this._loop(t));
  }

  _loop(time) {
    if (!this.isRunning) return;

    let rawDt = (time - this.lastTime) / 1000;
    if (rawDt > 0.05) rawDt = 0.05;
    this.lastTime = time;

    let simDt = rawDt;
    if (this.slowMoTimer > 0) {
      this.slowMoTimer = Math.max(0, this.slowMoTimer - rawDt);
      simDt = rawDt * this.slowMoScale;
      if (this.slowMoTimer <= 0) {
        this.slowMoScale = 1.0;
      }
    }

    // 1. 卡肉顿挫逻辑：若处于顿挫中，实体更新跳过，但继续渲染保持视觉响应
    if (this.hitstopFrames > 0) {
      this.hitstopFrames--;
    } else if (!this.isPaused && this.updateCallback) {
      this.updateCallback(simDt);
    }

    // 2. 渲染流程
    if (this.renderCallback) {
      this.ctx.clearRect(0, 0, this.width, this.height);
      this.renderCallback(this.ctx, rawDt);
    }

    requestAnimationFrame((t) => this._loop(t));
  }
}
