/**
 * 实体基类
 * 包含坐标、二维物理速度、加速度、摩擦力阻尼与受击闪白
 */
export class Entity {
  constructor(x, y, radius = 16) {
    this.x = x;
    this.y = y;
    this.vx = 0;
    this.vy = 0;
    this.radius = radius;
    this.friction = 0.001; // 地面阻尼系数
    this.isDead = false;

    // 受击闪白与硬直
    this.hitFlashTimer = 0;
    this.stunTimer = 0;
    this.color = '#ffffff';
  }

  updatePhysics(dt) {
    // 摩擦力衰减
    this.vx *= Math.pow(this.friction, dt);
    this.vy *= Math.pow(this.friction, dt);

    this.x += this.vx * dt;
    this.y += this.vy * dt;

    // 计时器递减
    if (this.hitFlashTimer > 0) this.hitFlashTimer -= dt;
    if (this.stunTimer > 0) this.stunTimer -= dt;
  }

  applyImpulse(fx, fy) {
    this.vx += fx;
    this.vy += fy;
  }

  isStunned() {
    return this.stunTimer > 0;
  }
}
