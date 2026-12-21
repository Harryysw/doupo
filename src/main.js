import { Engine } from './core/Engine.js';
import { Camera } from './core/Camera.js';
import { Input } from './core/Input.js';
import { MapManager } from './core/MapManager.js';
import { globalEvents } from './core/EventBus.js';

import { Player } from './entities/Player.js';
import { CombatSystem } from './systems/CombatSystem.js';
import { SkillSystem } from './systems/SkillSystem.js';
import { DialogueSystem } from './systems/DialogueSystem.js';
import { AlchemySystem } from './systems/AlchemySystem.js';
import { InventorySystem } from './systems/InventorySystem.js';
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
  const mapManager = new MapManager();
  const inventorySystem = new InventorySystem();

  const player = new Player(0, 0);
  const enemies = [];
  const npcs = [];
  const props = [];

  const combatSystem = new CombatSystem();
  combatSystem.setContext(player, enemies, props);

  const skillSystem = new SkillSystem();
  skillSystem.setContext(player, enemies);

  const dialogueSystem = new DialogueSystem();
  const alchemySystem = new AlchemySystem();

  const waveManager = new WaveManager(dialogueSystem, alchemySystem, mapManager, inventorySystem);
  waveManager.setContext(player, enemies, npcs, props);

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
    mapManager.resolveEntityCollision(player); // 玩家碰撞地图墙体阻挡

    for (const enemy of enemies) {
      enemy.update(dt, player);
      mapManager.resolveEntityCollision(enemy); // 敌人碰撞阻挡
    }

    combatSystem.update(dt);
    skillSystem.update(dt, input);
    inventorySystem.update(dt, input, player);
    damageTexts.update(dt);
    hud.update(dt);
    waveManager.update(dt, input);

    input.endFrame();
  });

  // 4. 注册每帧渲染流程 (Render)
  engine.setRenderCallback((ctx, dt) => {
    // 炼药小游戏逻辑独立更新
    alchemySystem.update(dt);

    // 应用摄像机世界矩阵变换
    camera.apply(ctx);

    // 绘制地图地形、地板与实体阻挡物
    mapManager.draw(ctx);

    // 绘制场景道具 (草药点、木箱、传送阵)
    for (const prop of props) {
      prop.draw(ctx);
    }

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

// 启动入口
window.addEventListener('DOMContentLoaded', () => {
  initGame();
});
