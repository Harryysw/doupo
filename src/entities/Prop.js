import { Entity } from './Entity.js';
import { globalEvents } from '../core/EventBus.js';

/**
 * 场景物件与可破坏道具类 (木箱、采药点、传送阵/场景门、坚硬岩石)
 */
export class Prop extends Entity {
  constructor(x, y, options = {}) {
    super(x, y, options.radius || 18);
    this.propType = options.propType || 'crate'; // crate | herb | portal | obstacle
    this.name = options.name || '物件';
    this.itemId = options.itemId || null;
    this.isSolid = options.isSolid !== false; // 是否具备物理阻挡
    this.isGathered = false;

    // 属性配置
    if (this.propType === 'crate') {
      this.hp = 25;
      this.color = '#8b5a2b';
      this.dropItem = options.dropItem || 'coin';
    } else if (this.propType === 'herb') {
      this.hp = 1;
      this.isSolid = false;
      this.color = '#2ed573';
      this.interactRadius = 65;
    } else if (this.propType === 'portal') {
      this.isSolid = false;
      this.color = '#70a1ff';
      this.targetZone = options.targetZone || 0;
      this.interactRadius = 80;
    } else if (this.propType === 'obstacle') {
      this.hp = 999999;
      this.isSolid = true;
      this.color = '#4b6584';
      this.width = options.width || 40;
      this.height = options.height || 40;
    }
  }

  takeDamage(amount) {
    if (this.propType !== 'crate' || this.isDead) return;

    this.hp -= amount;
    this.hitFlashTimer = 0.08;

    if (this.hp <= 0) {
      this.isDead = true;
      // 触发碎裂特效并掉落道具
      globalEvents.emit('spawnEffect', {
        type: 'blast',
        x: this.x,
        y: this.y,
        radius: 40,
        color: '#8b5a2b'
      });
      globalEvents.emit('propDestroyed', this);
    }
  }

  draw(ctx) {
    if (this.isDead) return;
    ctx.save();

    if (this.propType === 'crate') {
      // 绘制木箱
      ctx.fillStyle = this.hitFlashTimer > 0 ? '#ffffff' : this.color;
      ctx.fillRect(this.x - this.radius, this.y - this.radius, this.radius * 2, this.radius * 2);
      ctx.strokeStyle = '#5c3a21';
      ctx.lineWidth = 2;
      ctx.strokeRect(this.x - this.radius, this.y - this.radius, this.radius * 2, this.radius * 2);
      // 木箱交叉斜杠
      ctx.beginPath();
      ctx.moveTo(this.x - this.radius, this.y - this.radius);
      ctx.lineTo(this.x + this.radius, this.y + this.radius);
      ctx.moveTo(this.x + this.radius, this.y - this.radius);
      ctx.lineTo(this.x - this.radius, this.y + this.radius);
      ctx.stroke();
    } else if (this.propType === 'herb') {
      // 绘制采药草丛
      ctx.fillStyle = this.color;
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.font = '14px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('🌿', this.x, this.y + 5);
      // 名字
      ctx.fillStyle = '#a4b0be';
      ctx.font = 'bold 11px sans-serif';
      ctx.fillText(this.name, this.x, this.y - this.radius - 4);
    } else if (this.propType === 'portal') {
      // 绘制场景传送阵
      ctx.strokeStyle = '#70a1ff';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.radius + 6, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = 'rgba(112, 161, 255, 0.25)';
      ctx.fill();
      ctx.font = 'bold 12px sans-serif';
      ctx.fillStyle = '#70a1ff';
      ctx.textAlign = 'center';
      ctx.fillText(this.name, this.x, this.y + 4);
    } else if (this.propType === 'obstacle') {
      // 绘制不可穿透的实心阻挡物 (墙体/青石)
      ctx.fillStyle = this.color;
      ctx.fillRect(this.x - this.width / 2, this.y - this.height / 2, this.width, this.height);
      ctx.strokeStyle = '#2f3542';
      ctx.lineWidth = 2;
      ctx.strokeRect(this.x - this.width / 2, this.y - this.height / 2, this.width, this.height);
    }

    ctx.restore();
  }
}
