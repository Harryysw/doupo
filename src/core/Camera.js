/**
 * 摄像机系统
 * 支持平滑插值追踪、过场动画焦点平移(Focus)、视口转换与屏幕震动 (Screen Shake)
 */
export class Camera {
  constructor(viewportWidth, viewportHeight) {
    this.x = 0;
    this.y = 0;
    this.targetX = 0;
    this.targetY = 0;
    this.viewportWidth = viewportWidth;
    this.viewportHeight = viewportHeight;
    this.zoom = 1;
    this.lerpSpeed = 8;

    // 过场镜头焦点覆盖
    this.focusPoint = null;

    // 震屏控制
    this.shakeIntensity = 0;
    this.shakeDecay = 0.9;
  }

  resize(w, h) {
    this.viewportWidth = w;
    this.viewportHeight = h;
  }

  follow(target) {
    if (this.focusPoint) {
      this.targetX = this.focusPoint.x;
      this.targetY = this.focusPoint.y;
      return;
    }
    this.targetX = target.x;
    this.targetY = target.y;
  }

  setFocus(x, y) {
    this.focusPoint = { x, y };
    this.targetX = x;
    this.targetY = y;
  }

  clearFocus() {
    this.focusPoint = null;
  }

  snapTo(x, y) {
    this.x = x;
    this.y = y;
    this.targetX = x;
    this.targetY = y;
  }

  shake(intensity) {
    this.shakeIntensity = Math.max(this.shakeIntensity, intensity);
  }

  update(dt) {
    const speed = this.focusPoint ? 5.5 : this.lerpSpeed;
    this.x += (this.targetX - this.x) * Math.min(1, speed * dt);
    this.y += (this.targetY - this.y) * Math.min(1, speed * dt);

    if (this.shakeIntensity > 0) {
      this.shakeIntensity *= Math.pow(this.shakeDecay, dt * 60);
      if (this.shakeIntensity < 0.5) this.shakeIntensity = 0;
    }
  }

  apply(ctx) {
    ctx.save();
    const centerX = this.viewportWidth / 2;
    const centerY = this.viewportHeight / 2;

    let offsetX = 0;
    let offsetY = 0;
    if (this.shakeIntensity > 0) {
      offsetX = (Math.random() - 0.5) * this.shakeIntensity;
      offsetY = (Math.random() - 0.5) * this.shakeIntensity;
    }

    ctx.translate(centerX + offsetX, centerY + offsetY);
    ctx.scale(this.zoom, this.zoom);
    ctx.translate(-this.x, -this.y);
  }

  restore(ctx) {
    ctx.restore();
  }

  screenToWorld(sx, sy) {
    const centerX = this.viewportWidth / 2;
    const centerY = this.viewportHeight / 2;
    return {
      x: (sx - centerX) / this.zoom + this.x,
      y: (sy - centerY) / this.zoom + this.y
    };
  }

  worldToScreen(wx, wy) {
    const centerX = this.viewportWidth / 2;
    const centerY = this.viewportHeight / 2;
    return {
      x: (wx - this.x) * this.zoom + centerX,
      y: (wy - this.y) * this.zoom + centerY
    };
  }
}
