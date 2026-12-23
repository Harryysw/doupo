/**
 * 2.5D 俯视角玄幻人物与物件精绘渲染器 (SpriteRenderer)
 * 替代原本的单色圆点，绘制带投影、飘逸衣摆、肩饰、发髻/马尾与专属兵刃（如玄重尺）的层次感角色模型
 */
export function drawCharacterModel(ctx, {
  x,
  y,
  radius = 18,
  facingAngle = 0,
  robeColor = '#1e272e',
  trimColor = '#ffa502',
  hairColor = '#14161c',
  skinColor = '#f5d0b5',
  isMoving = false,
  isFemale = false,
  isSpirit = false,
  isBoss = false,
  weapon = null, // 'ruler_carry' | 'ruler_wield' | 'water_orb' | 'poison' | null
  auraColor = null,
  alpha = 1
}) {
  ctx.save();
  ctx.globalAlpha = alpha;
  const t = performance.now() / 1000;
  const bob = isMoving ? Math.sin(t * 14) * 2.4 : Math.sin(t * 3.2) * 1.1;
  const floatOffset = isSpirit ? Math.sin(t * 2.8) * 4.5 : 0;

  ctx.translate(x, y + bob + floatOffset);

  // 1. 脚底立体接触阴影
  ctx.save();
  ctx.fillStyle = isSpirit ? 'rgba(112, 161, 255, 0.28)' : 'rgba(0, 0, 0, 0.45)';
  ctx.beginPath();
  ctx.ellipse(0, radius * 0.72 - bob - floatOffset, radius * 0.95, radius * 0.48, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // 2. 专属斗气/灵力光环
  if (auraColor) {
    const pulse = 0.55 + 0.35 * Math.sin(t * 5);
    ctx.strokeStyle = auraColor;
    ctx.globalAlpha = alpha * pulse;
    ctx.lineWidth = isBoss ? 3 : 2;
    ctx.beginPath();
    ctx.arc(0, 0, radius + 6 + pulse * 3, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = alpha;
  }

  // 3. 背负玄重尺（在身体后方斜背）
  if (weapon === 'ruler_carry') {
    ctx.save();
    ctx.rotate(-0.65);
    ctx.fillStyle = '#181a20';
    ctx.strokeStyle = '#636e72';
    ctx.lineWidth = 1.6;
    ctx.fillRect(-5, -radius * 1.55, 10, radius * 2.6);
    ctx.strokeRect(-5, -radius * 1.55, 10, radius * 2.6);
    // 尺身古朴赤金暗纹
    ctx.strokeStyle = 'rgba(255, 165, 2, 0.65)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, -radius * 1.35);
    ctx.lineTo(0, radius * 0.75);
    ctx.stroke();
    // 尺柄绷带
    ctx.fillStyle = '#8b5a2b';
    ctx.fillRect(-3.5, -radius * 1.95, 7, radius * 0.45);
    ctx.restore();
  }

  // 4. 飘逸古风长袍/裙摆底座
  ctx.fillStyle = robeColor;
  ctx.beginPath();
  if (isFemale) {
    ctx.ellipse(0, 3, radius * 0.96, radius * 0.88, 0, 0, Math.PI * 2);
  } else {
    ctx.ellipse(0, 2, radius * 0.92, radius * 0.82, 0, 0, Math.PI * 2);
  }
  ctx.fill();
  ctx.strokeStyle = trimColor;
  ctx.lineWidth = isBoss ? 2.6 : 1.8;
  ctx.stroke();

  // 交领金边与腰带装饰
  ctx.save();
  ctx.rotate(facingAngle);
  ctx.strokeStyle = trimColor;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-radius * 0.45, -radius * 0.35);
  ctx.lineTo(radius * 0.55, 0);
  ctx.lineTo(-radius * 0.45, radius * 0.35);
  ctx.stroke();

  // 双肩护甲/披帛
  ctx.fillStyle = trimColor;
  ctx.globalAlpha = alpha * 0.38;
  ctx.beginPath();
  ctx.arc(0, -radius * 0.62, radius * 0.32, 0, Math.PI * 2);
  ctx.arc(0, radius * 0.62, radius * 0.32, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = alpha;

  // 持握玄重尺（朝向攻击方向挥持，尺锋流转橙金斗气）
  if (weapon === 'ruler_wield') {
    ctx.save();
    ctx.translate(radius * 0.65, radius * 0.55);
    ctx.rotate(0.28);
    ctx.fillStyle = '#15171d';
    ctx.strokeStyle = '#ffa502';
    ctx.lineWidth = 1.8;
    ctx.fillRect(-4, -radius * 0.3, radius * 2.1, 10);
    ctx.strokeRect(-4, -radius * 0.3, radius * 2.1, 10);
    // 尺身火纹
    ctx.fillStyle = 'rgba(255, 165, 2, 0.7)';
    ctx.fillRect(4, -radius * 0.3 + 3.5, radius * 1.55, 3);
    ctx.restore();
  }
  ctx.restore();

  // 5. 人物头部与面部朝向
  const headR = radius * 0.54;
  const fx = Math.cos(facingAngle) * 2.2;
  const fy = Math.sin(facingAngle) * 2.2;

  ctx.fillStyle = skinColor;
  ctx.beginPath();
  ctx.arc(fx, fy - 4, headR, 0, Math.PI * 2);
  ctx.fill();

  // 头发与古风发冠/高马尾
  ctx.fillStyle = hairColor;
  ctx.beginPath();
  ctx.arc(fx - Math.cos(facingAngle) * 1.6, fy - 5.2, headR * 1.04, 0, Math.PI * 2);
  ctx.fill();

  // 前额露出面部弧
  ctx.fillStyle = skinColor;
  ctx.beginPath();
  ctx.arc(fx + Math.cos(facingAngle) * 2.8, fy - 3.6 + Math.sin(facingAngle) * 2.2, headR * 0.72, 0, Math.PI * 2);
  ctx.fill();

  // 飘动高马尾 / 束发玉冠
  const tailX = -Math.cos(facingAngle) * (headR + 3);
  const tailY = -5 - Math.sin(facingAngle) * (headR + 2);
  ctx.fillStyle = hairColor;
  ctx.beginPath();
  ctx.ellipse(tailX, tailY, headR * 0.55, headR * 0.34, facingAngle + Math.sin(t * 7) * 0.16, 0, Math.PI * 2);
  ctx.fill();

  // 束发金/玉冠点缀
  ctx.fillStyle = trimColor;
  ctx.beginPath();
  ctx.arc(fx * 0.4, -headR - 2.5, 3.2, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

/**
 * 绘制特殊场景物件建模（测验魔石碑 / 偏房木门 / 炼药鼎 / 试炼木桩 / 赤尾狼）
 */
export function drawSpecialEntityModel(ctx, kind, { x, y, radius = 18, facingAngle = 0, color = '#ffa502' }) {
  ctx.save();
  ctx.translate(x, y);
  const t = performance.now() / 1000;

  if (kind === 'stele') {
    // 漆黑测验魔石碑
    ctx.fillStyle = 'rgba(0,0,0,0.48)';
    ctx.beginPath();
    ctx.ellipse(0, radius * 0.8, radius * 1.1, radius * 0.5, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#1b1d24';
    ctx.strokeStyle = '#f1c40f';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.roundRect(-radius * 0.72, -radius * 1.35, radius * 1.44, radius * 2.1, 4);
    ctx.fill();
    ctx.stroke();

    // 碑面流转金色铭文
    const glow = 0.5 + 0.5 * Math.sin(t * 3.5);
    ctx.fillStyle = `rgba(241, 196, 15, ${0.45 + glow * 0.45})`;
    ctx.fillRect(-3, -radius * 0.95, 6, radius * 1.25);
    ctx.fillRect(-9, -radius * 0.45, 18, 3);
  } else if (kind === 'bath_door') {
    // 水雾缭绕的偏房木门
    ctx.fillStyle = '#4a2b1d';
    ctx.strokeStyle = '#e17055';
    ctx.lineWidth = 2;
    ctx.fillRect(-radius * 0.95, -radius * 1.1, radius * 1.9, radius * 1.9);
    ctx.strokeRect(-radius * 0.95, -radius * 1.1, radius * 1.9, radius * 1.9);
    // 暖黄窗纸微光
    ctx.fillStyle = 'rgba(255, 200, 120, 0.55)';
    ctx.fillRect(-radius * 0.6, -radius * 0.8, radius * 1.2, radius * 0.65);
    // 升腾水雾
    for (let i = 0; i < 3; i++) {
      const sy = -radius - ((t * 18 + i * 11) % 24);
      const sx = Math.sin(t * 2 + i * 2) * 8;
      ctx.fillStyle = 'rgba(255, 240, 235, 0.28)';
      ctx.beginPath();
      ctx.arc(sx, sy, 6 + i * 1.5, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (kind === 'cauldron') {
    // 药老青铜药鼎
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.beginPath();
    ctx.ellipse(0, radius * 0.65, radius * 1.05, radius * 0.48, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#3b2e26';
    ctx.strokeStyle = '#ffa502';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.95, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // 鼎心幽焰
    const fg = 0.6 + 0.4 * Math.sin(t * 8);
    ctx.fillStyle = `rgba(255, 127, 80, ${fg})`;
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.45, 0, Math.PI * 2);
    ctx.fill();
  } else if (kind === 'dummy') {
    // 演武试炼木桩
    ctx.fillStyle = 'rgba(0,0,0,0.42)';
    ctx.beginPath();
    ctx.ellipse(0, radius * 0.7, radius * 0.95, radius * 0.45, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#8b5a2b';
    ctx.strokeStyle = '#d4a373';
    ctx.lineWidth = 2;
    ctx.fillRect(-radius * 1.05, -4, radius * 2.1, 8);
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.72, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // 靶心红圈
    ctx.strokeStyle = '#ff4757';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.36, 0, Math.PI * 2);
    ctx.stroke();
  } else if (kind === 'wolf') {
    // 后山赤尾狼兽形模型
    ctx.rotate(facingAngle);
    ctx.fillStyle = 'rgba(0,0,0,0.38)';
    ctx.beginPath();
    ctx.ellipse(0, 4, radius * 1.15, radius * 0.65, 0, 0, Math.PI * 2);
    ctx.fill();
    // 狼躯
    ctx.fillStyle = '#5c3b34';
    ctx.strokeStyle = '#ff6b6b';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(0, 0, radius * 1.05, radius * 0.62, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // 燃红赤尾
    ctx.fillStyle = '#ff4757';
    ctx.beginPath();
    ctx.ellipse(-radius * 1.15, Math.sin(t * 10) * 3, radius * 0.52, radius * 0.22, 0, 0, Math.PI * 2);
    ctx.fill();
    // 尖耳与赤眼
    ctx.fillStyle = '#ffd32a';
    ctx.beginPath();
    ctx.arc(radius * 0.68, -4, 2.2, 0, Math.PI * 2);
    ctx.arc(radius * 0.68, 4, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}
