import { Entity } from './Entity.js';

/**
 * 场景可交互 NPC / 物件 (例如：萧薰儿、测验魔石碑、药鼎)
 */
export class NPC extends Entity {
  constructor(x, y, { id, name, avatar, avatarBg, color = '#2ed573', radius = 18, promptText = '对话', dialogues = [] }) {
    super(x, y, radius);
    this.id = id;
    this.name = name;
    this.avatar = avatar;
    this.avatarBg = avatarBg;
    this.color = color;
    this.promptText = promptText;
    this.dialogues = dialogues;
    this.interactRadius = 80;
    this.isNearby = false;
  }

  update(dt, player) {
    if (!player) return;
    const dist = Math.hypot(player.x - this.x, player.y - this.y);
    this.isNearby = dist <= this.interactRadius;
  }

  draw(ctx) {
    ctx.save();

    // NPC 身体 (柔和光环圆形)
    ctx.fillStyle = this.color;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
    ctx.fill();

    // 头顶柔光外圈
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
    ctx.lineWidth = 2;
    ctx.stroke();

    // 头顶名字标签
    ctx.fillStyle = '#f1f2f6';
    ctx.font = 'bold 12px "Microsoft YaHei", sans-serif';
    ctx.textAlign = 'center';
    ctx.shadowColor = 'rgba(0, 0, 0, 0.9)';
    ctx.shadowBlur = 4;
    ctx.fillText(this.name, this.x, this.y - this.radius - 8);

    // 若玩家靠近，头顶浮现交互气泡图标
    if (this.isNearby) {
      ctx.fillStyle = '#2ed573';
      ctx.beginPath();
      ctx.arc(this.x, this.y - this.radius - 24, 7, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#121316';
      ctx.font = 'bold 9px sans-serif';
      ctx.fillText('F', this.x, this.y - this.radius - 21);
    }

    ctx.restore();
  }
}
