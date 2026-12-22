import { Engine } from './core/Engine.js';
import { Camera } from './core/Camera.js';
import { Input } from './core/Input.js';
import { MapManager } from './core/MapManager.js';
import { StoryManager } from './core/StoryManager.js';
import { globalEvents } from './core/EventBus.js';

import { Player } from './entities/Player.js';
import { CombatSystem } from './systems/CombatSystem.js';
import { SkillSystem } from './systems/SkillSystem.js';
import { VFXSystem } from './systems/VFXSystem.js';
import { DialogueSystem } from './systems/DialogueSystem.js';
import { AlchemySystem } from './systems/AlchemySystem.js';
import { InventorySystem } from './systems/InventorySystem.js';
import { SceneManager } from './systems/SceneManager.js';

import { HUD } from './ui/HUD.js';
import { DamageTextManager } from './ui/DamageText.js';
import { WorldMap } from './ui/WorldMap.js';

/**
 * 游戏入口引导程序 (Main Bootstrap)
 */
function initGame() {
  const canvas = document.getElementById('game-canvas');
  const engine = new Engine(canvas);
  const camera = new Camera(engine.width, engine.height);
  const input = new Input(canvas);
  input.setCamera(camera);

  // 窗口缩放时同步摄像机视口，防止鼠标瞄准偏移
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
  skillSystem.setContext(player, enemies);

  const dialogueSystem = new DialogueSystem();
  const alchemySystem = new AlchemySystem();

  // 场景按需加载与探索调度引擎
  const sceneManager = new SceneManager(dialogueSystem, alchemySystem, mapManager, inventorySystem, storyManager);
  sceneManager.setContext(player, enemies, npcs, props);

  // 乌坦全景生动地理大地图
  const worldMap = new WorldMap(sceneManager, storyManager);
  sceneManager.setWorldMap(worldMap);

  const hud = new HUD();
  const damageTexts = new DamageTextManager();

  // 同步初始化玩家初始状态到 HUD
  globalEvents.emit('playerHpChanged', { hp: player.hp, maxHp: player.maxHp });
  globalEvents.emit('douqiTitleChanged', player.douqiTitle);
  globalEvents.emit('playerDouqiChanged', { douqi: player.douqi, maxDouqi: player.maxDouqi });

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

  globalEvents.on('resetInput', () => {
    input.reset();
  });

  globalEvents.on('sceneChanged', () => {
    combatSystem.clearProjectiles();
    skillSystem.clearEffects();
    vfxSystem.clear();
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
    // 暂停态下仍驱动对话打字机与炼药小游戏
    dialogueSystem.update(dt);
    alchemySystem.update(dt);

    camera.apply(ctx);

    mapManager.draw(ctx);

    for (const prop of props) {
      prop.draw(ctx);
    }

    for (const npc of npcs) {
      npc.draw(ctx);
    }

    skillSystem.draw(ctx);
    vfxSystem.draw(ctx);
    combatSystem.draw(ctx);

    for (const enemy of enemies) {
      enemy.draw(ctx);
    }

    player.draw(ctx);
    damageTexts.draw(ctx);

    camera.restore(ctx);
  });

  // 5. 启动初始场景与游戏引擎循环
  sceneManager.start();
  engine.start();
}

window.addEventListener('DOMContentLoaded', () => {
  initGame();
});
