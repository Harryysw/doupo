import { audioManager } from './core/AudioManager.js';
import { Engine } from './core/Engine.js';
import { Camera } from './core/Camera.js';
import { Input } from './core/Input.js';
import { MapManager } from './core/MapManager.js';
import { StoryManager } from './core/StoryManager.js';
import { SettingsManager } from './core/SettingsManager.js';
import { SaveManager } from './core/SaveManager.js';
import { globalEvents } from './core/EventBus.js';

import { Player } from './entities/Player.js';
import { CombatSystem } from './systems/CombatSystem.js';
import { SkillSystem } from './systems/SkillSystem.js';
import { VFXSystem } from './systems/VFXSystem.js';
import { DialogueSystem } from './systems/DialogueSystem.js';
import { AlchemySystem } from './systems/AlchemySystem.js';
import { CultivationSystem } from './systems/CultivationSystem.js';
import { InventorySystem } from './systems/InventorySystem.js';
import { SceneManager } from './systems/SceneManager.js';

import { HUD } from './ui/HUD.js';
import { DamageTextManager } from './ui/DamageText.js';
import { WorldMap } from './ui/WorldMap.js';
import { GameMenu } from './ui/GameMenu.js';

/**
 * 游戏入口引导程序 (Main Bootstrap)
 */
function initGame() {
  const canvas = document.getElementById('game-canvas');
  const engine = new Engine(canvas);
  const camera = new Camera(engine.width, engine.height);

  // 0. 初始化系统设置与本地存档管理器
  const settingsManager = new SettingsManager();
  const saveManager = new SaveManager();

  const input = new Input(canvas, settingsManager);
  input.setCamera(camera);

  engine.setResizeCallback((w, h) => {
    camera.resize(w, h);
  });

  // 1. 初始化核心世界状态与玩法系统
  const storyManager = new StoryManager();
  const mapManager = new MapManager();
  const inventorySystem = new InventorySystem();
  const vfxSystem = new VFXSystem();

  const player = new Player(0, 0);
  const enemies = [];
  const npcs = [];
  const props = [];

  const combatSystem = new CombatSystem();
  combatSystem.setContext(player, enemies, props, mapManager);

  const skillSystem = new SkillSystem();
  skillSystem.setContext(player, enemies, combatSystem);

  const dialogueSystem = new DialogueSystem(settingsManager);
  const alchemySystem = new AlchemySystem();
  const cultivationSystem = new CultivationSystem();

  const sceneManager = new SceneManager(dialogueSystem, alchemySystem, mapManager, inventorySystem, storyManager);
  sceneManager.setContext(player, enemies, npcs, props);
  sceneManager.setSaveManager(saveManager);

  const worldMap = new WorldMap(sceneManager, storyManager, settingsManager);
  sceneManager.setWorldMap(worldMap);

  const gameMenu = new GameMenu({
    player,
    storyManager,
    inventorySystem,
    sceneManager,
    alchemySystem,
    settingsManager,
    saveManager,
    worldMap
  });
  sceneManager.setGameMenu(gameMenu);
  worldMap.setGameMenu(gameMenu);

  const hud = new HUD(settingsManager);
  const damageTexts = new DamageTextManager();

  globalEvents.emit('playerHpChanged', { hp: player.hp, maxHp: player.maxHp });
  globalEvents.emit('douqiTitleChanged', player.douqiTitle);
  globalEvents.emit('soulTierChanged', player.soulTier);
  globalEvents.emit('playerDouqiChanged', { douqi: player.douqi, maxDouqi: player.maxDouqi });
  globalEvents.emit('playerSoulChanged', { soul: player.soul, maxSoul: player.maxSoul });

  // 2. 桥接全局底层事件
  globalEvents.on('triggerHitstop', (frames) => {
    engine.triggerHitstop(frames);
  });

  globalEvents.on('triggerSlowMo', ({ duration = 0.14, scale = 0.28 } = {}) => {
    engine.triggerSlowMo(duration, scale);
  });

  globalEvents.on('triggerScreenShake', (intensity) => {
    if (settingsManager.screenShakeEnabled) {
      camera.shake(intensity);
    }
  });

  globalEvents.on('cameraFocus', ({ x, y }) => {
    camera.setFocus(x, y);
  });

  globalEvents.on('cameraClearFocus', () => {
    camera.clearFocus();
  });

  globalEvents.on('cameraSnap', ({ x, y }) => {
    camera.snapTo(x, y);
  });

  globalEvents.on('pauseGame', () => {
    engine.pause();
  });

  globalEvents.on('resumeGame', () => {
    engine.resume();
  });

  globalEvents.on('resetInput', () => {
    input.reset();
  });

  audioManager.init();
  let sceneFadeAlpha = 0.65;

  globalEvents.on('sceneChanged', () => {
    combatSystem.clearProjectiles();
    skillSystem.clearEffects();
    vfxSystem.clear();
    camera.clearFocus();
    sceneFadeAlpha = 1.0;
  });

  globalEvents.on('questObjectiveChanged', (text) => {
    const el = document.getElementById('quest-objective');
    if (el) el.innerText = text;
  });

  // 3. 注册每帧逻辑更新 (Update)
  engine.setUpdateCallback((dt) => {
    camera.follow(player);
    camera.update(dt);

    player.update(dt, input);
    mapManager.resolveEntityCollision(player, props);

    for (const enemy of enemies) {
      enemy.update(dt, player, enemies);
      mapManager.resolveEntityCollision(enemy, props);
    }

    combatSystem.update(dt);
    skillSystem.update(dt, input);
    vfxSystem.update(dt);
    inventorySystem.update(dt, input, player);
    damageTexts.update(dt);
    hud.update(dt);
    sceneManager.update(dt, input);

    input.endFrame();
  });

  // 4. 注册每帧渲染流程 (Render)
  engine.setRenderCallback((ctx, dt) => {
    // 暂停态下仍驱动对话打字机、过场镜头平移/震屏与炼药小游戏
    if (engine.isPaused) {
      camera.follow(player);
      camera.update(dt);
    }
    dialogueSystem.update(dt);
    alchemySystem.update(dt);
    cultivationSystem.update(dt);

    camera.apply(ctx);

    mapManager.draw(ctx);

    // 地面层技能阵法/预警先于人物绘制
    skillSystem.draw(ctx);

    // 2.5D 全局 Y 轴深度排序（画家算法：走到NPC、石碑、柱子或敌人身后会被自然遮挡）
    const renderables = [];
    for (const prop of props) {
      renderables.push({ sortY: prop.y + (prop.height ? prop.height * 0.45 : (prop.radius || 0)), draw: () => prop.draw(ctx) });
    }
    for (const npc of npcs) {
      renderables.push({ sortY: npc.y + 12, draw: () => npc.draw(ctx) });
    }
    for (const enemy of enemies) {
      if (!enemy.isDead) renderables.push({ sortY: enemy.y + 12, draw: () => enemy.draw(ctx) });
    }
    renderables.push({ sortY: player.y + 12, draw: () => player.draw(ctx) });
    renderables.sort((a, b) => a.sortY - b.sortY);
    for (const item of renderables) {
      item.draw();
    }

    vfxSystem.draw(ctx);
    combatSystem.draw(ctx);
    damageTexts.draw(ctx);

    camera.restore(ctx);

    // 切场景 0.28s 柔和墨韵淡入过渡
    if (sceneFadeAlpha > 0) {
      sceneFadeAlpha = Math.max(0, sceneFadeAlpha - dt * 3.6);
      ctx.save();
      ctx.fillStyle = `rgba(10, 12, 18, ${sceneFadeAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.restore();
    }
  });

  // 5. 启动初始场景与游戏引擎循环
  sceneManager.start();
  engine.start();
}

window.addEventListener('DOMContentLoaded', () => {
  initGame();
});
