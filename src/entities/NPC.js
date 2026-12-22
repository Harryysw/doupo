import { Entity } from './Entity.js';

/**
 * 场景可交互 NPC / 物件 (例如：萧薰儿、测验魔石碑、药鼎)
 * 支持主线目标金色感叹号与脉冲光圈指引，让玩家一眼识别必交互目标
 */
export class NPC extends Entity {
  constructor(x, y, {
    id,
    name,
    avatar,
    avatarBg,
    color = '#2ed573',
    radius = 18,
    promptText = '对话',
    dialogues = [],
    isQuestTarget = false
  }) {
    super(x, y, radius);
    this.id = id;
    this.name = name;
    this.avatar = avatar;
    this.avatarBg = avatarBg;
    this.color = color;
    this.promptText = promptText;
    this.dialogues = dialogues;
    this.isQuestTarget = isQuestTarget;
    this.interactRadius = 82;
    this.isNearby = false;
  }

  update(dt, player) {
    if (!player) return;
    const dist = Math.hypot(player.x - this.x, player.y - this.y);
    this.isNearby = dist <= this.interactRadius;
  }

  draw(ctx) {
    ctx.save();
    const t = performance.now() / 1000;

    // 主线目标脚下金色脉冲光环
    if (this.isQuestTarget) {
      const pulse = 0.5 + 0.5 * Math.sin(t * 4.5);
      ctx.strokeStyle = `rgba(255, 195, 18, ${0.45 + pulse * 0.45})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.radius + 8 + pulse * 6, 0, Math.PI * 2);
      ctx.stroke();
    }

    // NPC 身体 (柔和光环圆形)
    ctx.fillStyle = this.color;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = this.isQuestTarget ? '#ffd32a' : 'rgba(255, 255, 255, 0.45)';
    ctx.lineWidth = this.isQuestTarget ? 2.5 : 2;
    ctx.stroke();

    // 头顶名字标签
    ctx.fillStyle = this.isQuestTarget ? '#ffd32a' : '#f1f2f6';
    ctx.font = 'bold 12px "Microsoft YaHei", sans-serif';
    ctx.textAlign = 'center';
    ctx.shadowColor = 'rgba(0, 0, 0, 0.9)';
    ctx.shadowBlur = 4;
    ctx.fillText(this.name, this.x, this.y - this.radius - 9);

    // 玩家靠近显示 [F] 交互气泡；否则若是主线目标则显示跳动金色 [!]
    if (this.isNearby) {
      ctx.fillStyle = '#2ed573';
      ctx.beginPath();
      ctx.arc(this.x, this.y - this.radius - 26, 8, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#121316';
      ctx.font = 'bold 10px sans-serif';
      ctx.fillText('F', this.x, this.y - this.radius - 22.5);
    } else if (this.isQuestTarget) {
      const bob = Math.sin(t * 5) * 3.5;
      ctx.fillStyle = '#ffa502';
      ctx.beginPath();
      ctx.arc(this.x, this.y - this.radius - 28 + bob, 9, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#121316';
      ctx.font = 'bold 12px sans-serif';
      ctx.fillText('!', this.x, this.y - this.radius - 24 + bob);
    }

    ctx.restore();
  }
}
