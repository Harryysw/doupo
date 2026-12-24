/**
 * 2.5D 斜俯视（3/4 视角）直立人形骨骼动作渲染器 (SpriteRenderer)
 * 彻底告别“圆形色块/小圆点”，绘制完整头身比（头/发髻马尾/交领长袍/腰带/双臂/双腿战靴/兵刃）
 * 并实时驱动：站立呼吸、迈步疾跑、三段连招挥砍、长按蓄力高举、右键横尺格挡/弹反、闪避前扑残影、盘膝打坐结印等动作！
 */


// =========================================================================
// 高精度透明底国风玄幻全身立绘精灵管理器 (支持主角三态切换与全动态2.5D特效)
// =========================================================================
const SPRITE_META = {
  xiaoyan:                      { src: '/assets/sprites/xiaoyan.png',                      naturalDir: 1,  baseHeight: 76, frames: 1 },
  xiaoyan_front:                { src: '/assets/sprites/xiaoyan_front.png',                naturalDir: 0,  baseHeight: 76, frames: 1 },
  xiaoyan_back:                 { src: '/assets/sprites/xiaoyan_back.png',                 naturalDir: 0,  baseHeight: 76, frames: 1 },
  xiaoyan_run:                  { src: '/assets/sprites/xiaoyan_run.png',                  naturalDir: 1,  baseHeight: 76, frames: 1 },
  xiaoyan_walk_side_sheet:      { src: '/assets/sprites/xiaoyan_walk_side_sheet.png',      naturalDir: 1,  baseHeight: 76, frames: 4 },
  xiaoyan_walk_down_sheet:      { src: '/assets/sprites/xiaoyan_walk_down_sheet.png',      naturalDir: 0,  baseHeight: 76, frames: 4 },
  xiaoyan_walk_up_sheet:        { src: '/assets/sprites/xiaoyan_walk_up_sheet.png',        naturalDir: 0,  baseHeight: 76, frames: 4 },
  xiaoyan_attack:               { src: '/assets/sprites/xiaoyan_attack.png',               naturalDir: 1,  baseHeight: 78, frames: 1 },
  xiaoyan_meditate:             { src: '/assets/sprites/xiaoyan_meditate.png',             naturalDir: 1,  baseHeight: 68, frames: 1 },
  xiaoyan_bare:                 { src: '/assets/sprites/xiaoyan_bare.png',                 naturalDir: 1,  baseHeight: 76, frames: 1 },
  xiaoyan_bare_front:           { src: '/assets/sprites/xiaoyan_bare_front.png',           naturalDir: 0,  baseHeight: 76, frames: 1 },
  xiaoyan_bare_back:            { src: '/assets/sprites/xiaoyan_bare_back.png',            naturalDir: 0,  baseHeight: 76, frames: 1 },
  xiaoyan_bare_run:             { src: '/assets/sprites/xiaoyan_bare_run.png',             naturalDir: 1,  baseHeight: 76, frames: 1 },
  xiaoyan_bare_walk_side_sheet: { src: '/assets/sprites/xiaoyan_bare_walk_side_sheet.png', naturalDir: 1,  baseHeight: 76, frames: 4 },
  xiaoyan_bare_walk_down_sheet: { src: '/assets/sprites/xiaoyan_bare_walk_down_sheet.png', naturalDir: 0,  baseHeight: 76, frames: 4 },
  xiaoyan_bare_walk_up_sheet:   { src: '/assets/sprites/xiaoyan_bare_walk_up_sheet.png',   naturalDir: 0,  baseHeight: 76, frames: 4 },
  xiaoyan_bare_attack:          { src: '/assets/sprites/xiaoyan_bare_attack.png',          naturalDir: 1,  baseHeight: 78, frames: 1 },
  xiaoyan_bare_meditate:        { src: '/assets/sprites/xiaoyan_bare_meditate.png',        naturalDir: 1,  baseHeight: 68, frames: 1 },
  xiaoyan_run_side_sheet:       { src: '/assets/sprites/xiaoyan_run_side_sheet.png',       naturalDir: 1,  baseHeight: 76, frames: 4 },
  xiaoyan_run_down_sheet:       { src: '/assets/sprites/xiaoyan_run_down_sheet.png',       naturalDir: 0,  baseHeight: 76, frames: 4 },
  xiaoyan_run_up_sheet:         { src: '/assets/sprites/xiaoyan_run_up_sheet.png',         naturalDir: 0,  baseHeight: 76, frames: 4 },
  xiaoyan_bare_run_side_sheet:  { src: '/assets/sprites/xiaoyan_bare_run_side_sheet.png',  naturalDir: 1,  baseHeight: 76, frames: 4 },
  xiaoyan_bare_run_down_sheet:  { src: '/assets/sprites/xiaoyan_bare_run_down_sheet.png',  naturalDir: 0,  baseHeight: 76, frames: 4 },
  xiaoyan_bare_run_up_sheet:    { src: '/assets/sprites/xiaoyan_bare_run_up_sheet.png',    naturalDir: 0,  baseHeight: 76, frames: 4 },
  xiaoyan_bare_combo_1_sheet:   { src: '/assets/sprites/xiaoyan_bare_combo_1_sheet.png',   naturalDir: 1,  baseHeight: 80, frames: 4, mode: 'oneshot' },
  xiaoyan_bare_combo_2_sheet:   { src: '/assets/sprites/xiaoyan_bare_combo_2_sheet.png',   naturalDir: 1,  baseHeight: 82, frames: 4, mode: 'oneshot' },
  xiaoyan_bare_combo_3_sheet:   { src: '/assets/sprites/xiaoyan_bare_combo_3_sheet.png',   naturalDir: 1,  baseHeight: 82, frames: 4, mode: 'oneshot' },
  xiaoyan_bare_skill_q_sheet:   { src: '/assets/sprites/xiaoyan_bare_skill_q_sheet.png',   naturalDir: 1,  baseHeight: 82, frames: 4, mode: 'oneshot' },
  xiaoyan_bare_skill_r_sheet:   { src: '/assets/sprites/xiaoyan_bare_skill_r_sheet.png',   naturalDir: 1,  baseHeight: 82, frames: 4, mode: 'oneshot' },
  xiaoyan_ruler_slash_1_sheet:  { src: '/assets/sprites/xiaoyan_ruler_slash_1_sheet.png',  naturalDir: 1,  baseHeight: 84, frames: 4, mode: 'oneshot' },
  xiaoyan_ruler_slash_2_sheet:  { src: '/assets/sprites/xiaoyan_ruler_slash_2_sheet.png',  naturalDir: 1,  baseHeight: 90, frames: 4, mode: 'oneshot' },
  xuner:                   { src: '/assets/sprites/xuner.png',                   naturalDir: 1,  baseHeight: 74, frames: 1 },
  xiaomei:                 { src: '/assets/sprites/xiaomei.png',                 naturalDir: 1,  baseHeight: 73, frames: 1 },
  nalan:                   { src: '/assets/sprites/nalan.png',                   naturalDir: 1,  baseHeight: 75, frames: 1 },
  xiaoyu:                  { src: '/assets/sprites/xiaoyu.png',                  naturalDir: 1,  baseHeight: 77, frames: 1 },
  yafei:                   { src: '/assets/sprites/yafei.png',                   naturalDir: 1,  baseHeight: 77, frames: 1 },
  xiaozhan:                { src: '/assets/sprites/xiaozhan.png',                naturalDir: 1,  baseHeight: 80, frames: 1 },
  geye:                    { src: '/assets/sprites/geye.png',                    naturalDir: 1,  baseHeight: 78, frames: 1 },
  jialieao:                { src: '/assets/sprites/jialieao.png',                naturalDir: 1,  baseHeight: 76, frames: 1 },
  clansman:                { src: '/assets/sprites/clansman.png',                naturalDir: 1,  baseHeight: 75, frames: 1 },
  yaolao:                  { src: '/assets/sprites/yaolao.png',                  naturalDir: 1,  baseHeight: 82, frames: 1 },
  ruolin:                  { src: '/assets/sprites/ruolin.png',                  naturalDir: 1,  baseHeight: 80, frames: 1 },
  xiaoning:                { src: '/assets/sprites/xiaoning.png',                naturalDir: -1, baseHeight: 77, frames: 1 },
  liuxi:                   { src: '/assets/sprites/liuxi.png',                   naturalDir: -1, baseHeight: 77, frames: 1 },
};

const _spriteCache = new Map();

function getLoadedSprite(key) {
  if (!key || !SPRITE_META[key] || typeof Image === 'undefined') return null;
  let entry = _spriteCache.get(key);
  if (!entry) {
    const img = new Image();
    entry = { img, loaded: false, meta: SPRITE_META[key] };
    img.onload = () => { entry.loaded = true; };
    img.src = SPRITE_META[key].src;
    _spriteCache.set(key, entry);
  }
  return entry.loaded && entry.img.naturalWidth > 0 ? entry : null;
}

// 浏览器环境启动时预加载全部角色精灵，避免切场景闪烁
if (typeof window !== 'undefined' && typeof Image !== 'undefined') {
  Object.keys(SPRITE_META).forEach((k) => getLoadedSprite(k));
}

function drawIllustratedSprite(ctx, entry, opts) {
  const {
    x, y, facingAngle = 0, scale = 1.0,
    isMoving = false, isSprinting = false, isSpirit = false, isBoss = false, isHitFlash = false,
    pose = 'idle', poseProgress = 0, comboStep = 0, auraColor = null, alpha = 1, isGhost = false
  } = opts;

  const t = performance.now() / 1000;
  const dir = Math.cos(facingAngle) >= -0.05 ? 1 : -1;
  const s = scale * (isBoss ? 1.12 : 1.0);
  const { img, meta } = entry;
  const drawH = meta.baseHeight * s;
  const frameCount = meta.frames || 1;
  const frameW = img.naturalWidth / frameCount;
  const drawW = drawH * (frameW / Math.max(1, img.naturalHeight));

  const walkSpeed = isSprinting ? 17 : 11.5;
  const walkSin = isMoving ? Math.sin(t * walkSpeed) : 0;
  const walkAbs = isMoving ? Math.abs(Math.cos(t * walkSpeed)) : 0;
  const breath = Math.sin(t * 3.0);
  const floatY = isSpirit ? Math.sin(t * 2.6) * 5 - 7 : (pose === 'meditate' ? Math.sin(t * 2.4) * 3.5 - 3 : 0);

  let offsetX = 0;
  let offsetY = floatY;
  let rot = 0;
  let sx = 1;
  let sy = 1;

  if (pose === 'meditate') {
    sx = 1 + breath * 0.015;
    sy = 1 - breath * 0.015;
  } else if (pose === 'attack') {
    const lunge = Math.sin(poseProgress * Math.PI);
    offsetX = Math.cos(facingAngle) * lunge * (frameCount > 1 ? 8 : 11) * s;
    offsetY += Math.sin(facingAngle) * lunge * 3.5 * s;
    if (frameCount <= 1) {
      const stepTilt = comboStep === 0 ? 0.14 : (comboStep === 1 ? -0.10 : 0.22);
      rot = dir * stepTilt * lunge;
      sx = 1 + lunge * 0.09;
      sy = 1 - lunge * 0.05;
    }
  } else if (pose === 'charge') {
    const p = Math.min(1, poseProgress);
    const tremor = Math.sin(t * 42) * 1.4 * p;
    offsetX = tremor;
    rot = -dir * 0.08 * p;
    sx = 1 + 0.07 * p;
    sy = 1 - 0.07 * p;
  } else if (pose === 'block') {
    rot = -dir * 0.05;
    sx = 1.04;
    sy = 0.96;
  } else if (pose === 'parry') {
    const burst = Math.sin(poseProgress * Math.PI);
    rot = dir * 0.12 * burst;
    sx = 1 + burst * 0.12;
    sy = 1 + burst * 0.06;
  } else if (pose === 'dash') {
    rot = dir * 0.22;
    sx = 1.12;
    sy = 0.92;
  } else if (pose === 'windup') {
    rot = -dir * 0.12 * Math.min(1, poseProgress);
    sx = 1.05;
    sy = 0.94;
  } else if (pose === 'stun') {
    rot = Math.sin(t * 22) * 0.16;
    sy = 0.95;
  } else if (isMoving) {
    if (frameCount > 1) {
      // 真实多帧走路图集：仅保留极轻微自然重心起伏，不做变形拉伸
      offsetY -= walkAbs * (isSprinting ? 2.2 : 1.2) * s;
      rot = meta.naturalDir === 0 ? 0 : (dir * (isSprinting ? 0.04 : 0.015));
    } else {
      offsetY -= walkAbs * (isSprinting ? 4.5 : 2.8) * s;
      rot = dir * (isSprinting ? 0.07 : 0.035);
    }
  } else {
    sx = 1 - breath * 0.015;
    sy = 1 + breath * 0.022;
  }

  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(x, y);

  // 1. 地面接触阴影
  if (!isGhost) {
    ctx.save();
    ctx.fillStyle = isSpirit ? 'rgba(116, 185, 255, 0.28)' : 'rgba(0, 0, 0, 0.44)';
    ctx.beginPath();
    ctx.ellipse(0, 11 * s, 21 * s, 8 * s, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // 2. 打坐修炼地面灵阵 / 蓄力与反击光环
  if (pose === 'meditate' && !isGhost) {
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 195, 18, 0.55)';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.ellipse(0, 10 * s, 28 * s, 11 * s, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255, 107, 107, 0.45)';
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.ellipse(0, 10 * s, 34 * s, 13.5 * s, 0, t * 1.4, t * 1.4 + Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  } else if (auraColor && !isGhost) {
    ctx.save();
    const p = 0.65 + 0.35 * Math.sin(t * 7);
    ctx.strokeStyle = auraColor;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.ellipse(0, 10 * s, (25 + p * 4) * s, (9.5 + p * 1.8) * s, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // 3. 角色精灵本体（脚底锚定于 y + 12*s）
  ctx.save();
  ctx.translate(offsetX, 12 * s + offsetY);
  ctx.rotate(rot);
  const flipX = (meta.naturalDir === 0 || dir === meta.naturalDir) ? 1 : -1;
  ctx.scale(flipX * sx, sy);

  if (isGhost && 'filter' in ctx) {
    ctx.filter = 'hue-rotate(175deg) brightness(1.45) saturate(1.8)';
  } else if (isHitFlash && 'filter' in ctx) {
    ctx.filter = 'brightness(2.2) contrast(1.1)';
  } else if (pose === 'windup' && 'filter' in ctx) {
    ctx.filter = 'drop-shadow(0 0 8px rgba(255, 71, 87, 0.85))';
  }

  if (frameCount > 1) {
    let frameIdx = 0;
    if (meta.mode === 'oneshot') {
      if (pose === 'charge') {
        frameIdx = 0;
      } else {
        const clamped = Math.max(0, Math.min(0.999, poseProgress));
        frameIdx = Math.min(frameCount - 1, Math.floor(clamped * frameCount));
      }
    } else {
      const fps = isSprinting ? 13.0 : 10.0;
      frameIdx = Math.floor(t * fps) % frameCount;
    }
    const srcX = Math.floor(frameIdx * frameW);
    ctx.drawImage(img, srcX, 0, frameW, img.naturalHeight, -drawW * 0.5, -drawH, drawW, drawH);
  } else {
    ctx.drawImage(img, -drawW * 0.5, -drawH, drawW, drawH);
  }
  if ('filter' in ctx) ctx.filter = 'none';
  ctx.restore();

  // 4. 攻击刃风由 VFXSystem 统一渲染月牙渐细刀光，不再在人物外画等宽圆弧

  // 5. 格挡/弹反柔光斗气护罩（柔和半透明径向光晕，告别生硬线条）
  if ((pose === 'block' || pose === 'parry') && !isGhost) {
    ctx.save();
    ctx.translate(0, -drawH * 0.42);
    const isParry = pose === 'parry';
    const shieldR = (isParry ? 42 : 34) * s;
    const sg = ctx.createRadialGradient(0, 0, shieldR * 0.2, 0, 0, shieldR);
    sg.addColorStop(0, 'rgba(255, 255, 255, 0)');
    sg.addColorStop(0.68, isParry ? 'rgba(255, 211, 42, 0.24)' : 'rgba(0, 229, 255, 0.16)');
    sg.addColorStop(1, 'rgba(0, 229, 255, 0)');
    ctx.fillStyle = sg;
    ctx.beginPath();
    ctx.arc(0, 0, shieldR, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // 6. 眩晕头顶旋转星光
  if (pose === 'stun' && !isGhost) {
    ctx.save();
    ctx.fillStyle = '#ffd32a';
    for (let i = 0; i < 3; i++) {
      const a = t * 6 + i * (Math.PI * 2 / 3);
      ctx.beginPath();
      ctx.arc(Math.cos(a) * 14 * s, -drawH + 2 + Math.sin(a) * 4 * s, 2.6 * s, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  ctx.restore();
}

export function drawCharacterModel(ctx, opts) {
  // 优先使用高精度透明底国风全身角色精灵（主角支持待机/挥尺攻击/盘膝打坐三态切换）
  if (opts.spriteKey) {
    let resolvedKey = opts.spriteKey;
    let fallbackKey = opts.spriteKey;
    if (resolvedKey === 'xiaoyan') {
      const hasRuler = Boolean(opts.hasHeavyRuler || opts.weapon === 'ruler_carry' || opts.weapon === 'ruler_wield');
      const isWieldingRuler = opts.weapon === 'ruler_wield';
      const prefix = hasRuler ? 'xiaoyan' : 'xiaoyan_bare';
      fallbackKey = prefix;
      const ang = opts.facingAngle || 0;
      const sinA = Math.sin(ang);
      if (opts.pose === 'meditate') {
        resolvedKey = `${prefix}_meditate`;
      } else if (opts.pose === 'attack' || opts.pose === 'charge' || opts.pose === 'parry') {
        const style = opts.attackStyle || 'combo_1';
        if (style === 'skill_q') {
          resolvedKey = 'xiaoyan_bare_skill_q_sheet';
        } else if (style === 'skill_r') {
          resolvedKey = 'xiaoyan_bare_skill_r_sheet';
        } else if (isWieldingRuler) {
          resolvedKey = (style === 'heavy' || style === 'parry' || opts.comboStep === 2)
            ? 'xiaoyan_ruler_slash_2_sheet'
            : 'xiaoyan_ruler_slash_1_sheet';
        } else {
          if (style === 'skill_e' || style === 'heavy' || style === 'parry' || opts.comboStep === 2) {
            resolvedKey = 'xiaoyan_bare_combo_3_sheet';
          } else if (style === 'combo_2' || opts.comboStep === 1) {
            resolvedKey = 'xiaoyan_bare_combo_2_sheet';
          } else {
            resolvedKey = 'xiaoyan_bare_combo_1_sheet';
          }
        }
      } else if (opts.pose === 'dash') {
        resolvedKey = `${prefix}_run`;
      } else if (opts.isMoving) {
        if (sinA < -0.58) resolvedKey = `${prefix}_run_up_sheet`;
        else if (sinA > 0.58) resolvedKey = `${prefix}_run_down_sheet`;
        else resolvedKey = `${prefix}_run_side_sheet`;
      } else if (sinA < -0.58) {
        resolvedKey = `${prefix}_back`;
      } else if (sinA > 0.58) {
        resolvedKey = `${prefix}_front`;
      } else {
        resolvedKey = prefix;
      }
    }
    const entry = getLoadedSprite(resolvedKey) || getLoadedSprite(fallbackKey);
    if (entry) {
      drawIllustratedSprite(ctx, entry, opts);
      return;
    }
  }

  const {
    x,
    y,
    facingAngle = 0,
    robeColor = '#1c202a',
    robeDark = '#12151c',
    trimColor = '#ffa502',
    sashColor = '#d35400',
    hairColor = '#12141a',
    skinColor = '#f6d2b6',
    scale = 1.0,
    isMoving = false,
    isSprinting = false,
    isFemale = false,
    isSpirit = false,
    isBoss = false,
    isHitFlash = false,
    weapon = null,          // 'ruler_carry' | 'ruler_wield' | 'fists_wood' | 'poison_censer' | 'water_ribbon' | null
    pose = 'idle',          // 'idle' | 'walk' | 'sprint' | 'attack' | 'charge' | 'block' | 'parry' | 'dash' | 'meditate' | 'windup' | 'stun'
    poseProgress = 0,       // 0..1 动作进度（连招挥砍/蓄力/前摇）
    comboStep = 0,          // 0, 1, 2
    auraColor = null,
    alpha = 1
  } = opts;

  ctx.save();
  ctx.globalAlpha = alpha;
  const t = performance.now() / 1000;
  const dir = Math.cos(facingAngle) >= -0.05 ? 1 : -1;
  const s = scale * (isBoss ? 1.18 : 1.0);

  // 动作驱动参数
  const walkSpeed = isSprinting ? 17 : 11;
  const walkCycle = isMoving ? Math.sin(t * walkSpeed) : 0;
  const walkCos = isMoving ? Math.cos(t * walkSpeed) : 0;
  const breath = Math.sin(t * 3.0) * 1.1;
  const floatY = isSpirit ? Math.sin(t * 2.8) * 5 - 6 : 0;
  const stepBob = isMoving ? Math.abs(walkCos) * (isSprinting ? -3.2 : -1.8) : 0;

  // 身体前倾/后仰角
  let bodyTilt = 0;
  if (pose === 'sprint' || isSprinting) bodyTilt = 0.16;
  else if (pose === 'dash') bodyTilt = 0.34;
  else if (pose === 'charge') bodyTilt = -0.12 * Math.min(1, poseProgress);
  else if (pose === 'attack') bodyTilt = 0.22 * Math.sin(poseProgress * Math.PI);
  else if (pose === 'block') bodyTilt = -0.06;
  else if (pose === 'parry') bodyTilt = 0.14;
  else if (pose === 'windup') bodyTilt = -0.18 * poseProgress;
  else if (pose === 'stun') bodyTilt = -0.22;

  ctx.translate(x, y);

  // 1. 地面接触阴影（锚定在双脚底部 y+8 处）
  ctx.save();
  ctx.fillStyle = isSpirit ? 'rgba(112, 161, 255, 0.28)' : 'rgba(0, 0, 0, 0.48)';
  ctx.beginPath();
  ctx.ellipse(0, 10 * s, 16 * s, 6.5 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // 2. 脚下斗气/灵力法阵光环
  if (auraColor) {
    const pulse = 0.55 + 0.35 * Math.sin(t * 5.2);
    ctx.save();
    ctx.strokeStyle = auraColor;
    ctx.globalAlpha = alpha * pulse;
    ctx.lineWidth = isBoss ? 2.8 : 2;
    ctx.beginPath();
    ctx.ellipse(0, 9 * s, (20 + pulse * 4) * s, (8 + pulse * 1.8) * s, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // 角色主体坐标系（左右镜像翻转以面向 dir）
  ctx.save();
  ctx.translate(0, stepBob + floatY);
  ctx.scale(dir * s, s);
  ctx.rotate(bodyTilt);

  const cRobe = isHitFlash ? '#ffffff' : robeColor;
  const cDark = isHitFlash ? '#f1f2f6' : robeDark;
  const cTrim = isHitFlash ? '#ffffff' : trimColor;
  const cSkin = isHitFlash ? '#ffffff' : skinColor;
  const cHair = isHitFlash ? '#dfe6e9' : hairColor;

  // 3. 背负玄重尺（位于躯干后方斜背，尺身宽厚带火纹）
  if (weapon === 'ruler_carry') {
    ctx.save();
    ctx.translate(-3, -18 + breath * 0.4);
    ctx.rotate(-0.52);
    // 尺柄
    ctx.fillStyle = '#7c4d2b';
    ctx.fillRect(-3.2, -26, 6.4, 11);
    ctx.fillStyle = '#c49a6c';
    ctx.fillRect(-4.5, -16, 9, 3);
    // 漆黑玄铁重尺身
    ctx.fillStyle = '#171a21';
    ctx.strokeStyle = '#636e72';
    ctx.lineWidth = 1.4;
    ctx.fillRect(-6, -13, 12, 34);
    ctx.strokeRect(-6, -13, 12, 34);
    // 尺面古纹
    ctx.strokeStyle = 'rgba(255, 165, 2, 0.72)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(0, -9);
    ctx.lineTo(0, 17);
    ctx.stroke();
    ctx.restore();
  }

  // 4. 飘逸长发/高马尾后摆（位于身体后层）
  const hairWave = Math.sin(t * (isMoving ? 11 : 3.5)) * (isMoving ? 4.5 : 1.8);
  ctx.fillStyle = cHair;
  if (isFemale) {
    // 女子长发/高马尾垂落
    ctx.beginPath();
    ctx.moveTo(-5, -34 + breath);
    ctx.quadraticCurveTo(-15 - hairWave * 0.5, -20, -12 - hairWave, -5);
    ctx.quadraticCurveTo(-5, -8, -1, -24);
    ctx.closePath();
    ctx.fill();
  } else {
    // 少年高马尾/老者银发后飘
    ctx.beginPath();
    ctx.moveTo(-4, -36 + breath);
    ctx.quadraticCurveTo(-14 - hairWave * 0.6, -34 + hairWave * 0.3, -17 - hairWave, -22 + hairWave * 0.4);
    ctx.quadraticCurveTo(-9, -24, -2, -31 + breath);
    ctx.closePath();
    ctx.fill();
  }

  // 5. 后手（左臂）
  const armAngles = _computeArmAngles(pose, poseProgress, comboStep, walkCycle, weapon === 'ruler_wield');
  _drawArm(ctx, {
    sx: -6,
    sy: -20 + breath,
    angle: armAngles.back,
    sleeveColor: cDark,
    trimColor: cTrim,
    skinColor: cSkin,
    fistGlow: weapon === 'fists_wood' ? '#2ed573' : null
  });

  // 6. 下半身：灵魂尾 / 盘膝打坐 / 迈步双腿与长袍下摆
  if (isSpirit) {
    // 药老灵魂体飘逸虚影尾
    const tailGrad = ctx.createLinearGradient(0, -10, 0, 10);
    tailGrad.addColorStop(0, cRobe);
    tailGrad.addColorStop(1, 'rgba(112, 161, 255, 0)');
    ctx.fillStyle = tailGrad;
    ctx.beginPath();
    ctx.moveTo(-9, -10);
    ctx.lineTo(9, -10);
    ctx.quadraticCurveTo(6 + hairWave * 0.4, 2, -2 + hairWave * 0.6, 12);
    ctx.quadraticCurveTo(-8, 3, -9, -10);
    ctx.closePath();
    ctx.fill();
  } else if (pose === 'meditate') {
    // 盘膝打坐双腿
    ctx.fillStyle = cDark;
    ctx.beginPath();
    ctx.ellipse(-7, 4, 8, 4.2, 0.25, 0, Math.PI * 2);
    ctx.ellipse(7, 4, 8, 4.2, -0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = cTrim;
    ctx.lineWidth = 1.2;
    ctx.stroke();
  } else {
    // 直立双腿与战靴（随迈步前后摆动）
    const stride = isMoving ? walkCycle * (isSprinting ? 7.5 : 5.2) : (pose === 'attack' ? 5.5 : 0);
    const liftL = isMoving ? Math.max(0, -walkCos) * 2.6 : 0;
    const liftR = isMoving ? Math.max(0, walkCos) * 2.6 : 0;

    // 后腿
    _drawLeg(ctx, -3.5 - stride * 0.8, -6, -4 - stride, 8 - liftL, isFemale ? '#f3d2b8' : '#181a20', '#2d2420');
    // 前腿
    _drawLeg(ctx, 3.5 + stride * 0.8, -6, 4.5 + stride, 8 - liftR, isFemale ? '#f3d2b8' : '#181a20', '#2d2420');

    // 飘逸前/后袍摆（或女子罗裙）
    const hemFlare = isMoving ? Math.abs(walkCycle) * 3.2 : 0;
    ctx.fillStyle = cRobe;
    ctx.beginPath();
    if (isFemale) {
      ctx.moveTo(-7, -10);
      ctx.lineTo(7, -10);
      ctx.lineTo(11 + hemFlare, 5);
      ctx.quadraticCurveTo(0, 8, -11 - hemFlare, 5);
    } else {
      ctx.moveTo(-7, -10);
      ctx.lineTo(7, -10);
      ctx.lineTo(9 + hemFlare, 4);
      ctx.lineTo(2, 1);
      ctx.lineTo(-2, 1);
      ctx.lineTo(-9 - hemFlare, 4);
    }
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = cTrim;
    ctx.lineWidth = 1.1;
    ctx.stroke();
  }

  // 7. 躯干上衣（古风交领劲装 / 锦袍）
  const torsoY = pose === 'meditate' ? -6 : -10;
  ctx.fillStyle = cRobe;
  ctx.beginPath();
  ctx.moveTo(-8.5, torsoY - 13 + breath);
  ctx.lineTo(8.5, torsoY - 13 + breath);
  ctx.lineTo(7, torsoY + 1);
  ctx.lineTo(-7, torsoY + 1);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = cTrim;
  ctx.lineWidth = 1.3;
  ctx.stroke();

  // 交领金边 V 领纹
  ctx.strokeStyle = cTrim;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(-5, torsoY - 13 + breath);
  ctx.lineTo(2.5, torsoY - 3 + breath * 0.5);
  ctx.moveTo(5, torsoY - 13 + breath);
  ctx.lineTo(-1, torsoY - 6 + breath * 0.5);
  ctx.stroke();

  // 束腰宽带与玉扣
  ctx.fillStyle = isHitFlash ? '#ffffff' : sashColor;
  ctx.fillRect(-7.2, torsoY - 2, 14.4, 3.6);
  ctx.fillStyle = '#ffd32a';
  ctx.fillRect(-2, torsoY - 2.3, 4.4, 4.2);

  // 8. 头部、五官与发冠
  const headY = (pose === 'meditate' ? -25 : -29) + breath;
  // 颈部
  ctx.fillStyle = cSkin;
  ctx.fillRect(-2.5, headY + 5, 5, 4);

  // 脸廓
  ctx.fillStyle = cSkin;
  ctx.beginPath();
  ctx.ellipse(0.5, headY, 7.2, 7.8, 0, 0, Math.PI * 2);
  ctx.fill();

  // 眉眼（面向右侧，随镜像自动朝向主角方向）
  if (!isHitFlash) {
    if (pose === 'meditate') {
      // 打坐闭目线条
      ctx.strokeStyle = '#2d2420';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(0.8, headY + 0.5); ctx.lineTo(3.4, headY + 0.5);
      ctx.moveTo(4.6, headY + 0.5); ctx.lineTo(6.6, headY + 0.5);
      ctx.stroke();
    } else {
      ctx.fillStyle = '#1b1d24';
      ctx.beginPath();
      ctx.arc(2.4, headY + 0.2, 1.3, 0, Math.PI * 2);
      ctx.arc(5.8, headY + 0.2, 1.2, 0, Math.PI * 2);
      ctx.fill();
      // 剑眉
      ctx.strokeStyle = cHair;
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(1.2, headY - 2.2); ctx.lineTo(3.5, headY - 1.8);
      ctx.moveTo(4.6, headY - 1.8); ctx.lineTo(6.6, headY - 2.3);
      ctx.stroke();
    }
  }

  // 药老银须
  if (isSpirit && !isFemale) {
    ctx.fillStyle = '#f1f2f6';
    ctx.beginPath();
    ctx.moveTo(0, headY + 5);
    ctx.lineTo(5, headY + 5);
    ctx.lineTo(2.5, headY + 13);
    ctx.closePath();
    ctx.fill();
  }

  // 头发顶盖与刘海
  ctx.fillStyle = cHair;
  ctx.beginPath();
  ctx.arc(0, headY - 1.8, 7.8, Math.PI * 0.92, Math.PI * 2.08);
  ctx.lineTo(6.2, headY - 2.2);
  ctx.lineTo(3.5, headY - 4.4);
  ctx.lineTo(0.5, headY - 1.8);
  ctx.lineTo(-3.5, headY - 4.2);
  ctx.lineTo(-7.2, headY + 1.5);
  ctx.closePath();
  ctx.fill();

  // 束发发髻与金玉发冠/发钗
  ctx.fillStyle = cHair;
  ctx.beginPath();
  ctx.arc(-1.5, headY - 9.5, isFemale ? 4.2 : 3.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = cTrim;
  ctx.fillRect(-4.2, headY - 9.2, 5.8, 2.2);
  if (isFemale) {
    // 女子发钗横簪
    ctx.strokeStyle = cTrim;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-8, headY - 9);
    ctx.lineTo(5, headY - 10.5);
    ctx.stroke();
  }

  // 9. 前手（右臂）与持握兵刃（玄重尺 / 毒炉 / 水绫）
  const frontShoulderY = (pose === 'meditate' ? -17 : -20) + breath;
  const handPos = _drawArm(ctx, {
    sx: 6,
    sy: frontShoulderY,
    angle: armAngles.front,
    sleeveColor: cRobe,
    trimColor: cTrim,
    skinColor: cSkin,
    fistGlow: weapon === 'fists_wood' ? '#2ed573' : (pose === 'charge' ? '#ffa502' : null)
  });

  // 若琳水蓝飘绫
  if (weapon === 'water_ribbon') {
    ctx.save();
    ctx.strokeStyle = 'rgba(0, 210, 255, 0.78)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-14, -18 + Math.sin(t * 4) * 3);
    ctx.bezierCurveTo(-22, -32, 20, -34, 16, -14 + Math.cos(t * 4) * 3);
    ctx.stroke();
    ctx.restore();
  }

  // 柳席掌心紫毒药雾
  if (weapon === 'poison_censer') {
    ctx.save();
    ctx.fillStyle = 'rgba(197, 108, 240, 0.65)';
    ctx.beginPath();
    ctx.arc(handPos.hx + 3, handPos.hy - 2, 4.5 + Math.sin(t * 8) * 1.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // 持握玄重尺：真正握在手中，随普攻三连/蓄力高举/右键横架动作大幅挥舞！
  if (weapon === 'ruler_wield') {
    ctx.save();
    ctx.translate(handPos.hx, handPos.hy);
    let rulerRot = armAngles.front - 0.85;
    if (pose === 'block') rulerRot = -1.45;           // 横尺竖架护于身前
    else if (pose === 'parry') rulerRot = -0.35;      // 弹反震开
    else if (pose === 'charge') rulerRot = -2.35 - 0.25 * poseProgress; // 高举过顶蓄力崩山劈
    else if (pose === 'attack') {
      if (comboStep === 0) rulerRot = -1.6 + poseProgress * 2.5;
      else if (comboStep === 1) rulerRot = 1.2 - poseProgress * 2.5;
      else rulerRot = -2.2 + poseProgress * 3.1;
    }
    ctx.rotate(rulerRot);

    // 尺柄
    ctx.fillStyle = '#7c4d2b';
    ctx.fillRect(-8, -2.8, 10, 5.6);
    ctx.fillStyle = '#ffa502';
    ctx.fillRect(1, -5, 3.2, 10);
    // 漆黑宽阔玄铁巨尺
    ctx.fillStyle = '#151820';
    ctx.strokeStyle = pose === 'charge' || pose === 'parry' ? '#ffd32a' : '#ffa502';
    ctx.lineWidth = 1.5;
    ctx.fillRect(4, -5.5, 34, 11);
    ctx.strokeRect(4, -5.5, 34, 11);
    // 尺身赤金火纹
    ctx.fillStyle = pose === 'charge' ? '#ffd32a' : 'rgba(255, 165, 2, 0.8)';
    ctx.fillRect(8, -1.6, 26, 3.2);
    ctx.restore();
  }

  ctx.restore(); // end body transform
  ctx.restore();
}

function _computeArmAngles(pose, progress, comboStep, walkCycle, wieldingRuler) {
  if (pose === 'meditate') {
    return { back: 0.75, front: 2.35 }; // 双手合于腹前结印
  }
  if (pose === 'block') {
    return { back: -0.35, front: -0.65 }; // 举臂横架护体
  }
  if (pose === 'parry') {
    return { back: -1.1, front: -0.2 }; // 震臂弹开
  }
  if (pose === 'charge') {
    const lift = -1.55 - 0.55 * Math.min(1, progress);
    return { back: lift + 0.2, front: lift }; // 双手高举蓄力
  }
  if (pose === 'attack') {
    if (comboStep === 0) {
      const a = -1.1 + progress * 2.1;
      return { back: 0.6, front: a };
    }
    if (comboStep === 1) {
      const a = 1.0 - progress * 2.0;
      return { back: -0.9 + progress * 1.4, front: a };
    }
    const a = -1.7 + progress * 2.6;
    return { back: a * 0.7, front: a };
  }
  if (pose === 'windup') {
    return { back: -0.6 * progress, front: -1.35 * progress };
  }
  if (pose === 'dash') {
    return { back: 2.3, front: 1.9 }; // 疾冲双臂后掠
  }
  if (pose === 'stun') {
    return { back: -0.9, front: -1.1 };
  }
  // 默认站立/行走自然摆臂
  const swing = walkCycle * 0.55;
  return {
    back: 1.35 - swing,
    front: wieldingRuler ? 0.55 + swing * 0.5 : 1.15 + swing
  };
}

function _drawArm(ctx, { sx, sy, angle, sleeveColor, trimColor, skinColor, fistGlow }) {
  const len = 12;
  const hx = sx + Math.cos(angle) * len;
  const hy = sy + Math.sin(angle) * len;

  ctx.save();
  ctx.strokeStyle = sleeveColor;
  ctx.lineWidth = 5.2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(sx, sy);
  ctx.lineTo(hx, hy);
  ctx.stroke();

  // 袖口金边
  ctx.strokeStyle = trimColor;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(hx - Math.cos(angle) * 2.5, hy - Math.sin(angle) * 2.5, 2.6, 0, Math.PI * 2);
  ctx.stroke();

  // 手掌/拳头
  ctx.fillStyle = skinColor;
  ctx.beginPath();
  ctx.arc(hx, hy, 2.8, 0, Math.PI * 2);
  ctx.fill();

  if (fistGlow) {
    ctx.strokeStyle = fistGlow;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(hx, hy, 4.8, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
  return { hx, hy };
}

function _drawLeg(ctx, hx, hy, fx, fy, legColor, bootColor) {
  ctx.save();
  ctx.strokeStyle = legColor;
  ctx.lineWidth = 4.4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(hx, hy);
  ctx.lineTo(fx, fy - 2);
  ctx.stroke();

  // 战靴
  ctx.fillStyle = bootColor;
  ctx.beginPath();
  ctx.ellipse(fx + 1.5, fy, 4.2, 2.4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/**
 * 绘制特殊场景物件与野兽建模（测验魔石碑 / 偏房木门 / 炼药鼎 / 试炼木桩 / 赤尾狼）
 */
export function drawSpecialEntityModel(ctx, kind, { x, y, radius = 18, facingAngle = 0 }) {
  ctx.save();
  ctx.translate(x, y);
  const t = performance.now() / 1000;

  if (kind === 'stele') {
    ctx.fillStyle = 'rgba(0,0,0,0.48)';
    ctx.beginPath();
    ctx.ellipse(0, 14, 22, 8, 0, 0, Math.PI * 2);
    ctx.fill();

    // 石碑底座
    ctx.fillStyle = '#3b3530';
    ctx.fillRect(-18, 4, 36, 10);
    // 漆黑魔石碑身
    ctx.fillStyle = '#181a22';
    ctx.strokeStyle = '#f1c40f';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.roundRect(-14, -36, 28, 42, 4);
    ctx.fill();
    ctx.stroke();

    // 碑面流转金色古铭文
    const glow = 0.5 + 0.5 * Math.sin(t * 3.5);
    ctx.fillStyle = `rgba(241, 196, 15, ${0.45 + glow * 0.48})`;
    ctx.fillRect(-2.5, -28, 5, 24);
    ctx.fillRect(-8, -19, 16, 3);
    ctx.fillRect(-6, -11, 12, 2.5);
  } else if (kind === 'bath_door') {
    ctx.fillStyle = 'rgba(0,0,0,0.42)';
    ctx.fillRect(-22, 8, 44, 8);
    // 木门门框
    ctx.fillStyle = '#4e2b1d';
    ctx.strokeStyle = '#e17055';
    ctx.lineWidth = 2;
    ctx.fillRect(-20, -30, 40, 40);
    ctx.strokeRect(-20, -30, 40, 40);
    // 暖黄窗格与门环
    ctx.fillStyle = 'rgba(255, 206, 130, 0.62)';
    ctx.fillRect(-14, -24, 28, 14);
    ctx.strokeStyle = '#4e2b1d';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, -24); ctx.lineTo(0, -10);
    ctx.moveTo(-14, -17); ctx.lineTo(14, -17);
    ctx.stroke();
    // 升腾水雾
    for (let i = 0; i < 3; i++) {
      const sy = -28 - ((t * 18 + i * 11) % 24);
      const sx = Math.sin(t * 2 + i * 2) * 10;
      ctx.fillStyle = 'rgba(255, 240, 235, 0.3)';
      ctx.beginPath();
      ctx.arc(sx, sy, 6 + i * 1.5, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (kind === 'cauldron') {
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.beginPath();
    ctx.ellipse(0, 12, 20, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    // 三足青铜药鼎
    ctx.fillStyle = '#2f241d';
    ctx.fillRect(-13, 4, 5, 9);
    ctx.fillRect(8, 4, 5, 9);
    ctx.fillStyle = '#433328';
    ctx.strokeStyle = '#ffa502';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, -4, 17, 13, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // 鼎口跃动火苗
    const fg = 0.6 + 0.4 * Math.sin(t * 8);
    ctx.fillStyle = `rgba(255, 127, 80, ${fg})`;
    ctx.beginPath();
    ctx.ellipse(0, -14, 9, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (kind === 'dummy') {
    ctx.fillStyle = 'rgba(0,0,0,0.42)';
    ctx.beginPath();
    ctx.ellipse(0, 12, 16, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    // 立柱与双横臂木桩
    ctx.fillStyle = '#7c4d2b';
    ctx.strokeStyle = '#d4a373';
    ctx.lineWidth = 1.8;
    ctx.fillRect(-6, -26, 12, 38);
    ctx.strokeRect(-6, -26, 12, 38);
    ctx.fillRect(-20, -16, 40, 7);
    ctx.strokeRect(-20, -16, 40, 7);
    // 桩头与红靶心
    ctx.beginPath();
    ctx.arc(0, -30, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#ff4757';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, -12, 4.5, 0, Math.PI * 2);
    ctx.stroke();
  } else if (kind === 'wolf') {
    const dir = Math.cos(facingAngle) >= 0 ? 1 : -1;
    const run = Math.sin(t * 13) * 4;
    ctx.scale(dir, 1);
    ctx.fillStyle = 'rgba(0,0,0,0.4)';
    ctx.beginPath();
    ctx.ellipse(0, 10, 18, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    // 四足
    ctx.strokeStyle = '#4a2c26';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(-8, 2); ctx.lineTo(-10 - run, 10);
    ctx.moveTo(8, 2); ctx.lineTo(10 + run, 10);
    ctx.stroke();
    // 燃红赤尾
    ctx.fillStyle = '#ff4757';
    ctx.beginPath();
    ctx.moveTo(-14, -4);
    ctx.quadraticCurveTo(-24, -12 + Math.sin(t * 10) * 3, -26, -2);
    ctx.quadraticCurveTo(-18, 2, -14, -1);
    ctx.fill();
    // 狼身与狼头
    ctx.fillStyle = '#5c3b34';
    ctx.strokeStyle = '#ff6b6b';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.ellipse(0, -3, 15, 8.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(13, -9, 7.5, 6, 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // 尖耳与赤金眼
    ctx.beginPath();
    ctx.moveTo(9, -13); ctx.lineTo(11, -20); ctx.lineTo(14, -14);
    ctx.fill();
    ctx.fillStyle = '#ffd32a';
    ctx.beginPath();
    ctx.arc(16, -10, 1.8, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}
