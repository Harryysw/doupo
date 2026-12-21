/**
 * 游戏内核引擎
 * 管理游戏主循环、时间步长(dt)、全局卡肉顿挫(Hitstop)与暂停调度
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

    // 生命周期回调
    this.updateCallback = null;
    this.renderCallback = null;

    this._setupResize();
  }

  _setupResize() {
    window.addEventListener('resize', () => {
      this.width = this.canvas.width = window.innerWidth;
      this.height = this.canvas.height = window.innerHeight;
    });
  }

  setUpdateCallback(fn) {
    this.updateCallback = fn;
  }

  setRenderCallback(fn) {
    this.renderCallback = fn;
  }

  triggerHitstop(frames = 6) {
    this.hitstopFrames = Math.max(this.hitstopFrames, frames);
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

    let dt = (time - this.lastTime) / 1000;
    if (dt > 0.1) dt = 0.1; // 防止切标签后台穿模
    this.lastTime = time;

    // 1. 卡肉顿挫逻辑：若处于顿挫中，实体更新跳过，但继续渲染保持视觉响应
    if (this.hitstopFrames > 0) {
      this.hitstopFrames--;
    } else if (!this.isPaused && this.updateCallback) {
      this.updateCallback(dt);
    }

    // 2. 渲染流程
    if (this.renderCallback) {
      this.ctx.clearRect(0, 0, this.width, this.height);
      this.renderCallback(this.ctx, dt);
    }

    requestAnimationFrame((t) => this._loop(t));
  }
}
