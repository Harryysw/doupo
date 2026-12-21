import { Engine } from './core/Engine.js';
import { Camera } from './core/Camera.js';
import { Input } from './core/Input.js';
import { globalEvents } from './core/EventBus.js';

import { Player } from './entities/Player.js';
import { CombatSystem } from './systems/CombatSystem.js';
import { SkillSystem } from './systems/SkillSystem.js';
import { DialogueSystem } from './systems/DialogueSystem.js';
import { AlchemySystem } from './systems/AlchemySystem.js';
import { WaveManager } from './systems/WaveManager.js';

import { HUD } from './ui/HUD.js';
import { DamageTextManager } from './ui/DamageText.js';

/**
 * 游戏入口引导程序 (Main Bootstrap)
 */
function initGame() {
  const canvas = document.getElementById('game-canvas');
  const engine = new Engine(canvas);
  const camera = new Camera(engine.width, engine.height);
  const input = new Input(canvas);
  input.setCamera(camera);

  // 1. 初始化实体列表与核心系统
  const player = new Player(0, 0);
  const enemies = [];
  const npcs = [];

  const combatSystem = new CombatSystem();
  combatSystem.setContext(player, enemies);

  const skillSystem = new SkillSystem();
  skillSystem.setContext(player, enemies);

  const dialogueSystem = new DialogueSystem();
  const alchemySystem = new AlchemySystem();

  const waveManager = new WaveManager(dialogueSystem, alchemySystem);
  waveManager.setContext(player, enemies, npcs);

  const hud = new HUD();
  const damageTexts = new DamageTextManager();

  // 2. 桥接全局底层事件
  globalEvents.on('triggerHitstop', (frames) => {
    engine.triggerHitstop(frames);
  });

  globalEvents.on('triggerScreenShake', (intensity) => {
    camera.shake(intensity);
  });

  globalEvents.on('pauseGame', () => {
    engine.pause();
  });

  globalEvents.on('resumeGame', () => {
    engine.resume();
  });

  // 3. 注册每帧逻辑更新 (Update)
  engine.setUpdateCallback((dt) => {
    camera.follow(player);
    camera.update(dt);

    player.update(dt, input);

    for (const enemy of enemies) {
      enemy.update(dt, player);
    }

    combatSystem.update(dt);
    skillSystem.update(dt, input);
    damageTexts.update(dt);
    hud.update(dt);
    waveManager.update(dt, input);

    input.endFrame();
  });

  // 4. 注册每帧渲染流程 (Render)
  engine.setRenderCallback((ctx, dt) => {
    // 炼药小游戏逻辑独立更新 (即使游戏物理暂停仍需响应)
    alchemySystem.update(dt);

    // 应用摄像机世界矩阵变换
    camera.apply(ctx);

    // 绘制随场景剧情动态变换的场景地砖
    drawThemedBackground(ctx, waveManager.currentTheme);

    // 绘制可交互 NPC
    for (const npc of npcs) {
      npc.draw(ctx);
    }

    // 绘制技能与战斗特效
    skillSystem.draw(ctx);
    combatSystem.draw(ctx);

    // 绘制敌人实体
    for (const enemy of enemies) {
      enemy.draw(ctx);
    }

    // 绘制主角
    player.draw(ctx);

    // 绘制世界坐标飘字
    damageTexts.draw(ctx);

    // 还原摄像机视口变换
    camera.restore(ctx);
  });

  // 5. 启动关卡剧本与游戏循环
  waveManager.start();
  engine.start();
}

/**
 * 绘制随剧情变换的多风格场景 (后山幽谷、药鼎石洞、萧家演武场、夜市暗巷)
 */
function drawThemedBackground(ctx, theme) {
  const gridSize = 60;
  const range = 1800;

  // 根据当前幕主题定制地砖配色
  let bgColor = '#121316';
  let gridLineColor = '#1e2129';
  let borderColor = 'rgba(255, 159, 26, 0.4)';

  if (theme === 'mountain') {
    bgColor = '#141a15'; // 青苔深绿
    gridLineColor = '#1f2921';
    borderColor = 'rgba(46, 213, 115, 0.4)';
  } else if (theme === 'cave') {
    bgColor = '#11131c'; // 幽秘玄蓝
    gridLineColor = '#1b1f2e';
    borderColor = 'rgba(55, 66, 250, 0.5)';
  } else if (theme === 'arena') {
    bgColor = '#1c1414'; // 演武朱红石台
    gridLineColor = '#2d1f1f';
    borderColor = 'rgba(255, 71, 87, 0.5)';
  } else if (theme === 'nightMarket') {
    bgColor = '#121218'; // 暗夜青石街
    gridLineColor = '#20222f';
    borderColor = 'rgba(255, 165, 2, 0.5)';
  }

  // 地板基底
  ctx.fillStyle = bgColor;
  ctx.fillRect(-range, -range, range * 2, range * 2);

  // 网格线
  ctx.strokeStyle = gridLineColor;
  ctx.lineWidth = 1;

  for (let x = -range; x <= range; x += gridSize) {
    ctx.beginPath();
    ctx.moveTo(x, -range);
    ctx.lineTo(x, range);
    ctx.stroke();
  }

  for (let y = -range; y <= range; y += gridSize) {
    ctx.beginPath();
    ctx.moveTo(-range, y);
    ctx.lineTo(range, y);
    ctx.stroke();
  }

  // 场景边界外框
  ctx.strokeStyle = borderColor;
  ctx.lineWidth = 3;
  ctx.strokeRect(-range, -range, range * 2, range * 2);
}

// 启动入口
window.addEventListener('DOMContentLoaded', () => {
  initGame();
});
