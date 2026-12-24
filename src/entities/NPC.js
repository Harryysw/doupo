import { drawCharacterModel, drawSpecialEntityModel } from '../core/SpriteRenderer.js';
import { Entity } from './Entity.js';

/**
 * 场景可交互 NPC / 物件 (例如：萧薰儿、测验魔石碑、药鼎、地摊)
 * 支持主线目标金色感叹号、脉冲光圈指引，以及随剧情演变的头顶动态风评气泡 (ambientBubble)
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
    isQuestTarget = false,
    ambientBubble = ''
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
    this.ambientBubble = ambientBubble;
    this.interactRadius = 82;
    this.isNearby = false;
    this.showAmbient = false;
  }

  update(dt, player) {
    if (!player) return;
    const dist = Math.hypot(player.x - this.x, player.y - this.y);
    this.isNearby = dist <= this.interactRadius;
    this.showAmbient = !!this.ambientBubble && dist <= 300;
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

    // 2.5D NPC / 场景地标精绘建模
    const idLower = (this.id || '').toLowerCase();
    if (idLower.includes('test_stone')) {
      drawSpecialEntityModel(ctx, 'stele', { x: this.x, y: this.y, radius: this.radius, color: this.color });
    } else if (idLower.includes('bathhouse')) {
      drawSpecialEntityModel(ctx, 'bath_door', { x: this.x, y: this.y, radius: this.radius, color: this.color });
    } else if (idLower.includes('cauldron') || idLower.includes('alchemy')) {
      drawSpecialEntityModel(ctx, 'cauldron', { x: this.x, y: this.y, radius: this.radius, color: this.color });
    } else {
      const isSpirit = idLower.includes('yaolao') || (this.name || '').includes('药老');
      const isFemale = /xuner|xiaoyu|xiaomei|yafei|ruolin|nalan/.test(idLower) || /薰儿|萧玉|萧媚|雅妃|若琳|纳兰/.test(this.name || '');
      let nRobe = isSpirit ? '#dfe6e9' : this.color;
      let nDark = isSpirit ? '#b2bec3' : '#1e272e';
      let nTrim = this.isQuestTarget ? '#ffd32a' : (isSpirit ? '#74b9ff' : '#f5f6fa');
      let nWeapon = null;
      let spriteKey = null;
      if (isSpirit) { spriteKey = 'yaolao'; }
      else if (idLower.includes('xuner') || (this.name || '').includes('薰儿')) { nRobe = '#8c7ae6'; nDark = '#5f4bb6'; nTrim = '#f5cd79'; spriteKey = 'xuner'; }
      else if (idLower.includes('xiaoyu') || (this.name || '').includes('萧玉')) { nRobe = '#e17055'; nDark = '#b34730'; nTrim = '#ffeaa7'; spriteKey = 'xiaoyu'; }
      else if (idLower.includes('yafei') || (this.name || '').includes('雅妃')) { nRobe = '#c0392b'; nDark = '#781f17'; nTrim = '#f1c40f'; spriteKey = 'yafei'; }
      else if (idLower.includes('ruolin') || (this.name || '').includes('若琳')) { nRobe = '#1b6ca8'; nDark = '#12466e'; nTrim = '#81ecec'; nWeapon = 'water_ribbon'; spriteKey = 'ruolin'; }
      else if (idLower.includes('xiaoning') || (this.name || '').includes('萧宁')) { nRobe = '#3c2468'; nDark = '#261645'; nTrim = '#d1d8e0'; nWeapon = 'fists_wood'; spriteKey = 'xiaoning'; }
      else if (idLower.includes('liuxi') || (this.name || '').includes('柳席')) { nRobe = '#3a1b4a'; nDark = '#251030'; nTrim = '#c56cf0'; nWeapon = 'poison_censer'; spriteKey = 'liuxi'; }
      else if (idLower.includes('nalan') || (this.name || '').includes('纳兰')) { spriteKey = 'nalan'; }
      else if (idLower.includes('xiaomei') || (this.name || '').includes('萧媚')) { spriteKey = 'xiaomei'; }
      else if (idLower.includes('xiaozhan') || (this.name || '').includes('萧战')) { spriteKey = 'xiaozhan'; }
      else if (idLower.includes('geye') || (this.name || '').includes('葛叶')) { spriteKey = 'geye'; }
      else if (idLower.includes('jialieao') || (this.name || '').includes('加列奥')) { spriteKey = 'jialieao'; }
      else { spriteKey = 'clansman'; }
      this._hasSprite = Boolean(spriteKey);

      drawCharacterModel(ctx, {
        spriteKey,
        x: this.x,
        y: this.y,
        facingAngle: Math.PI / 2,
        robeColor: nRobe,
        robeDark: nDark,
        trimColor: nTrim,
        hairColor: isSpirit ? '#f1f2f6' : '#181a22',
        isFemale,
        isSpirit,
        weapon: nWeapon,
        alpha: isSpirit ? 0.9 : 1
      });
    }

    // 头顶名字标签
    ctx.fillStyle = this.isQuestTarget ? '#ffd32a' : '#f1f2f6';
    ctx.font = 'bold 12px "Microsoft YaHei", sans-serif';
    ctx.textAlign = 'center';
    ctx.shadowColor = 'rgba(0, 0, 0, 0.9)';
    ctx.shadowBlur = 4;
    const labelOffset = this._hasSprite ? 72 : (this.radius + 28);
    ctx.fillText(this.name, this.x, this.y - labelOffset);

    // 动态风评议论气泡（路过自动浮现，营造活着的乌坦城）
    if (this.showAmbient && !this.isNearby) {
      ctx.shadowBlur = 0;
      ctx.font = '11px "Microsoft YaHei", sans-serif';
      const text = this.ambientBubble;
      const w = Math.min(220, ctx.measureText(text).width + 18);
      const bx = this.x - w / 2;
      const by = this.y - labelOffset - 36;
      ctx.fillStyle = 'rgba(15, 20, 32, 0.84)';
      ctx.strokeStyle = 'rgba(255, 195, 18, 0.48)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(bx, by, w, 22, 6);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#f1f2f6';
      ctx.fillText(text, this.x, by + 15);
    }

    // 玩家靠近显示 [F] 交互气泡；否则若是主线目标则显示跳动金色 [!]
    if (this.isNearby) {
      ctx.fillStyle = '#2ed573';
      ctx.beginPath();
      ctx.arc(this.x, this.y - labelOffset - 17, 8, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#121316';
      ctx.font = 'bold 10px sans-serif';
      ctx.fillText('F', this.x, this.y - labelOffset - 13.5);
    } else if (this.isQuestTarget) {
      const bob = Math.sin(t * 5) * 3.5;
      ctx.fillStyle = '#ffa502';
      ctx.beginPath();
      ctx.arc(this.x, this.y - labelOffset - 19 + bob, 9, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#121316';
      ctx.font = 'bold 12px sans-serif';
      ctx.fillText('!', this.x, this.y - labelOffset - 15 + bob);
    }

    ctx.restore();
  }
}
