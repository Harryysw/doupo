# 《斗破苍穹：破茧》乌坦城篇源码基线审计报告（T0）

> **审计基准**：仓库 `PikaHarry/doupo` · 基准提交 `c78eaa5`（`main`） · 工作分支 `feature/wutan-stability`  
> **审计日期**：2026-12-24  
> **审计性质**：只读源码基线审计（本阶段未修改任何源码、配置文件或原有策划文档）  
> **构建状态**：`npm run build` 通过（Vite 6.4.6，50 modules，1.03s）

---

## 1. 基线构建与脚本现状

### 1.1 `package.json` 脚本与依赖

| 项目 | 当前值 | 审计结论 |
|---|---|---|
| `scripts.dev` | `vite` | 正常 |
| `scripts.build` | `vite build` | 正常 |
| `scripts.preview` | `vite preview` | 正常 |
| `scripts.test` / `lint` / `typecheck` | **缺失** | **P0**：无自动化测试入口，需在 T1 引入 Vitest（`test` / `test:watch`） |
| `devDependencies` | `vite: ^6.0.0` | 轻量原生 ESM 架构，无多余重型框架 |

### 1.2 `npm run build` 实测结果

```text
> doupo-game@0.1.0 build
> vite build

vite v6.4.6 building for production...
✓ 50 modules transformed.
dist/index.html                  18.86 kB │ gzip:   5.42 kB
dist/assets/index-DFC_Q_Ar.css   38.48 kB │ gzip:   8.11 kB
dist/assets/index-ymBS9kNI.js   315.86 kB │ gzip: 100.70 kB
✓ built in 1.03s
```

---

## 2. 当前代码架构图

```mermaid
flowchart TD
  Main["src/main.js (入口装配与主循环)"] --> Engine["src/core/Engine.js (dt循环/暂停/卡肉/慢动作)"]
  Main --> Bus["src/core/EventBus.js (globalEvents · 56个事件)"]
  Main --> Story["src/core/StoryManager.js (phase 0..8 / flags / 解锁)"]
  Main --> Save["src/core/SaveManager.js (localStorage doupo_saves_v1)"]
  Main --> Map["src/core/MapManager.js (边界/障碍/碰撞/底图)"]
  Main --> Audio["src/core/AudioManager.js (WebAudio合成音效)"]

  Main --> SceneMgr["src/systems/SceneManager.js (1311+行核心编排)"]
  SceneMgr --> Registry["src/data/scenes/* (9大场景生成器)"]
  SceneMgr --> Combat["src/systems/CombatSystem.js (普攻/投射物/毒雾)"]
  SceneMgr --> Skill["src/systems/SkillSystem.js (Q吸掌/E八极崩/R吹火掌)"]
  SceneMgr --> Alchemy["src/systems/AlchemySystem.js (控火萃取小游戏)"]
  SceneMgr --> Cult["src/systems/CultivationSystem.js (灵台参悟小游戏)"]
  SceneMgr --> Inv["src/systems/InventorySystem.js (纳戒/金币/卷轴/丹药)"]
  SceneMgr --> Dial["src/systems/DialogueSystem.js (过场/分支选项)"]

  SceneMgr --> Player["src/entities/Player.js (境界/斗气/闪避/弹反/玄重尺)"]
  SceneMgr --> Enemy["src/entities/Enemy.js (普通/精英AI/暗劲/灼烧)"]
  SceneMgr --> Boss["src/entities/Boss.js (霸体/破韧/二阶段/若琳水幕)"]
  SceneMgr --> NPC["src/entities/NPC.js"]
  SceneMgr --> Prop["src/entities/Prop.js"]

  Main --> UI["src/ui/* (HUD / GameMenu / WorldMap / DamageText)"]
  Config["src/data/*.config.js (skills/enemies/realms/items/recipes/quests/characters)"] --> SceneMgr
  Config --> Player
  Config --> Skill
  Config --> UI
```

---

## 3. 第一章剧情状态转移图（源码真实运行态）

```mermaid
stateDiagram-v2
  [*] --> P0: "PHASE_0_PROLOGUE (魔石碑测验)"
  P0 --> P1: "交互 test_stone_prologue [SceneManager:1115]"
  P1: "PHASE_1_DIVORCE (迎客正堂退婚)"
  P1 --> P2: "onCompleteAction: completeDivorce [SceneManager:608]"
  P2: "PHASE_2_POST_DIVORCE (后山独坐 · 药老苏醒拜师)"
  P2 --> P3: "onCompleteAction: meetYaoLaoInMountain [SceneManager:595]"
  P3: "PHASE_3_MOUNTAIN_TRAINED (借100金币 -> 坊市买三味药材 -> 回溶洞)"
  P3 --> P4: "onCompleteAction: yaoLaoRefinesLiquid (需 bought_liquid_herbs) [SceneManager:1355]"
  P4: "PHASE_4_ALCHEMY_SUCCESS (灵液淬体冲七段 · 拍卖场寄拍)"
  P4 --> P5: "onCompleteAction: completeAuctionTrade [SceneManager:620]"
  P5: "PHASE_5_MARKET_TRADED (成人礼演武台 · 1v1 击败萧宁)"
  P5 --> P6: "xiao_arena 全敌阵亡 -> _onSceneEventCompleted [SceneManager:1370]"
  P6: "PHASE_6_ARENA_VICTORY (九段炼聚气散 -> 一星斗者/焚诀/玄重尺 -> 凝血散商战 -> 夜袭柳席)"
  P6 --> P7: "jialie_dungeon 击败柳席 -> 凌影震慑加列毕 [SceneManager:1378]"
  P7: "PHASE_7_DUNGEON_CLEARED (迦南学院招生 · 若琳水幕考校)"
  P7 --> P8: "canaan_exam 破2次水幕或降至50%血 [SceneManager:1391]"
  P8: "PHASE_8_ACADEMY_GRADUATED (第一章通关 · 出城历练)"
  P8 --> [*]
```

> 注：代码中 `SceneManager._checkMountainTrialProgress()`（第 1289 行）仍保留旧版“杀赤尾狼 + 采 3 株草”推进至 `PHASE_3` 的历史分支，但当前 `xiaoMountain.js` 已不再刷新狼群和采药点，改为入场直接触发药老苏醒过场，该分支已成为**死代码**。

---

## 4. 主线任务 / Phase / Scene / Flag 对照表

| Phase | StoryManager 常量 | `quests.config.js` 任务 | 实际目标场景 (`getCurrentQuestTargetScene`) | 关键 Flags | 实际奖励与解锁 | 原著/改编标注建议 |
|---|---|---|---|---|---|---|
| 0 | `PHASE_0_PROLOGUE` | `mq_0` 魔石测验 | `xiao_plaza` | `plaza_intro_done`, `xiaomei_prologue_done` | 解锁 `xiao_hall` | `CANON` |
| 1 | `PHASE_1_DIVORCE` | `mq_1` 迎客正堂血书休婚 | `xiao_hall` | — | 获得 `divorce_scroll`，解锁 `xiao_mountain` | `CANON` |
| 2 | `PHASE_2_POST_DIVORCE` | `mq_2` 萧家后山拜师 | `xiao_mountain` | — | 解锁 `xiao_cave`、`wutan_street` | `CANON` |
| 3 | `PHASE_3_MOUNTAIN_TRAINED` | `mq_3` 瀑布溶洞首炼筑基灵液 *(文案未同步借钱买药)* | 动态：`xiao_mountain` → `wutan_street` → `xiao_cave` | `borrowed_from_xuner`, `bought_liquid_herbs`, `bought_iron_plate` | 消耗三味灵材，获 `foundation_liquid×2`、境界升至 `qi_5`、+80修为，解锁 `wutan_auction` | `CANON`（借钱买药炼液）+ `ADAPTATION`（黑铁片提前可购） |
| 4 | `PHASE_4_ALCHEMY_SUCCESS` | `mq_4` 乌坦坊市与米特尔拍卖 | `wutan_auction` | `street_intro_done`, `has_vip_card`, `xiaoyu_bath_done` | +300金币、`potion_hp×2`、`soul_dew×1`、`mittel_vip_card`，解锁 `xiao_arena` | `CANON`（米特尔拍卖）+ `ADAPTATION`（雅妃直接交割/萧玉浴房时机） |
| 5 | `PHASE_5_MARKET_TRADED` | `mq_5` 成人大比 *(文案混入聚气散与焚诀，实际在 Phase 6)* | `xiao_arena` | `arena_intro_done` | `foundation_liquid×1`、境界升至 `qi_8`、+120修为，解锁 `jialie_dungeon` | `CANON`（成人礼胜萧宁） |
| 6 | `PHASE_6_ARENA_VICTORY` | `mq_6` 凝血散商战与暗夜斩柳席 | `jialie_dungeon` | `qi_pill_refined`, `douzhe_breakthrough_done`, `fenjue_chosen`, `ningxue_delivered`, `dungeon_intro_done` | 突破 `douzhe_1` 获《焚诀》、玄重尺、八极崩参悟、斗气凡火；交付凝血散 +120 金币；斩柳席解锁 `canaan_exam` | `CANON`（聚气散/焚诀/商战/斩柳席/凌影）+ `ADAPTATION`（玄重尺随焚诀提前获赠；若未先破斗者也可直接打柳席） |
| 7 | `PHASE_7_DUNGEON_CLEARED` | `mq_7` 迦南招生与若琳考校 | `canaan_exam` | `canaan_intro_done`, `xiaoyu_gift_received` | 获 `canaan_token`，通关结算弹出 | `ADAPTATION`（原著若琳考校为切磋获假条，游戏化为章节终局 Boss 战） |
| 8 | `PHASE_8_ACADEMY_GRADUATED` | *(无对应条目，全部显示已完成)* | `xiao_plaza` | — | 第一章结算 | `ORIGINAL`（章节结算态） |

---

## 5. 九大场景入口、出口、NPC 与解锁核对

| 场景 ID | 场景名称 | 解锁条件 (`StoryManager`) | 入口门禁 | 出口与门禁 | 敌人 / Boss | 潜在问题 |
|---|---|---|---|---|---|---|
| `xiao_plaza` | 萧家广场 | 始终开放 | 初始/南街北返/舆图 | `door_to_hall`(P1), `door_to_mountain_direct`(P2), `door_to_wutan_gate`(P3), `door_to_arena_direct`(P5), `door_to_estate_map`(P2) | 无 | 正常（`xiaoyu_bathhouse_door` 已修正为 P4~P7） |
| `xiao_hall` | 迎客正堂 | `>= P1` | 广场北门/舆图 | 广场返回门 | 无 | 正常 |
| `xiao_mountain` | 萧家后山 | `>= P2` | 广场西北径/溶洞北返/舆图 | `door_back_plaza`(舆图), `door_to_cave`(P3) | `dummy`（木桩） | `StoryManager` 仍残留 `mountainWolvesTotal=2`、`mountainHerbsTotal=3` 废弃计数器 |
| `xiao_cave` | 瀑布溶洞 | `>= P3` | 后山南瀑布/舆图 | `door_back_mountain`, `door_to_wutan`(P4, 舆图) | 无 | 正常（已校验 `bought_liquid_herbs`） |
| `wutan_street` | 乌坦坊市 | `>= P3` | 萧家南大门/拍卖场/舆图 | `door_back_xiao_estate`, `door_to_auction`(P4), `door_to_jialie`(P6), `door_to_canaan_exam`(P7), `door_to_city_map` | 无 | `door_to_jialie` 仅锁 `P6`，未硬锁 `douzhe_1` 或 `ningxue_delivered`，玩家可跳过突破直接斩柳席 |
| `wutan_auction` | 米特尔拍卖行 | `>= P4` | 坊市东门/舆图 | 坊市返回门 | 无 | 正常 |
| `xiao_arena` | 萧家演武台 | `>= P5` | 广场东门/舆图 | `door_to_map` | `xiaoning`（精英） | 战斗胜利强制升至 `qi_8` |
| `jialie_dungeon` | 加列别院（柳席卧房） | `>= P6` | 坊市西暗巷/舆图 | `door_back_to_map` | `liuxi`（精英） | 旧配置 `jialienu` Boss 已不再在场景中刷新，但 `enemies.config.js` 与 `docs/` 仍保留加列怒描述 |
| `canaan_exam` | 迦南学院招生点 | `>= P7` | 坊市南门/舆图 | `door_back_map` | `ruolin`（Boss） | `ruolin` 50% 血或破 2 次水幕即判定通过；未强制校验 `douzhe_1` |

---

## 6. SaveManager 存档审计

文件：`src/core/SaveManager.js`

- **存储键与版本冲突**：`SAVES_STORAGE_KEY = 'doupo_saves_v1'`，但快照内写死 `version: 2`。无 `SAVE_SCHEMA_VERSION` 常量，无 `migrateSave(snapshot)`，无 `validateSave(snapshot)`。
- **保存字段（完整）**：`sceneId`, `sceneName`, `player`（坐标、`realmId`、`douqiTitle`、`bonusMaxHp`、`bonusMaxSoul`、`hp`、`douqi`、`soul`、`cultivationExp`、`liquidBuffTimer`、`meridianInjury`、`gongfa`、`hasHeavyRuler`、`heavyRulerMode`、`bonds`、`unlockedSkills`、`skillProficiency`）、`story`（`phase`、`questObjective`、`flags`、`gatheredHerbs`、`brokenProps`、`visitedScenes`、`mountainWolvesDefeated`）、`inventory`（`coins`、`potions`、`herbs`、`items`）。
- **已发现风险**：
  1. **静默写入失败**：`_writeAll()` 捕获 `localStorage.setItem` 异常后仅 `console.warn`，`saveToSlot()` 仍返回 `true` 并派发 `saveUpdated`，导致玩家误以为存档成功。
  2. **无 Schema 校验与回滚**：`loadFromSlot()` 直接访问 `snap.story.phase`、`snap.player.x`、`snap.inventory.coins`；若快照缺字段、`realmId` 非法或 `sceneId` 不在 `SceneRegistry` 中，会导致读档中途抛异常、进入半恢复状态。
  3. **读档未同步 UI 全部状态**：`loadFromSlot()` 恢复了 `gongfa`、`hasHeavyRuler`、`heavyRulerMode`、`bonds`、`skillProficiency`，但未派发 `gongfaChanged`、`rulerChanged`、`bondChanged` 等同步事件（虽然后续打开菜单会重读，但 HUD 上玄重尺姿态指示可能不同步）。

---

## 7. 战斗系统数值结算路径审计

涉及：`CombatSystem.js`、`SkillSystem.js`、`Player.js`、`Enemy.js`、`Boss.js`、`skills.config.js`、`enemies.config.js`

### 7.1 实际结算链路（分散在 4 个文件）

- **普攻三连**（`CombatSystem._handlePlayerAttack`）：`stepConfig.damage(18/22/36) * player.getEffectiveAttackMult()` → 灵魂暴击 `×1.35`（随机 `Math.random()`，不可注入测试源）→ 吹火掌大成灼烧增伤 `×1.25` → 虚弱易伤 `×1.5` → 柳席先手背刺 `×2.0` → 传入 `enemy.takeDamage()` → 若为 `Boss` 再叠水幕减伤 `×0.4`（非重击）或破韧易伤 `×1.4`。
- **吸掌 Q**（`SkillSystem._castVacuumPalm`）：基础伤 `18 * mult * (weakened ? 1.5 : 1)`，削韧 `12`，斗气消耗 `22`（熟练度 ≥1 降为 `18`），拉扯非 Boss 或已破韧 Boss，施加 `vacuumPullTimer = 2.2s` 与 `1` 层暗劲印记。
- **八极崩 E**（`SkillSystem._castOctaneBlast`）：斗气 `55`，初段 `65 * mult * (1 + marks * 0.18) * (weakened ? 1.5 : 1)`，初段削韧 `55 + poiseBonus(0/10/20) + marks * 14`；随后挂载 `darkForce` buff（延迟 `0.85s`，`ticks = min(8, baseDarkTicks(3/5/8) + marks)`，每段 `16 * mult * (tier>=3 ? 1.35 : 1)`，每段削韧 `6`）。
- **吹火掌 R**（`SkillSystem._castFlameBlast`）：斗气 `38`，基础 `42 * mult * dmgScale(1/1.25) * (weakened ? 1.5 : 1)`，若目标处于吸掌 `vacuumPullTimer > 0` 则触发【吸吐对冲】`×1.45`、额外 `+35` 削韧、叠 `2` 层暗劲；附加 3s（熟练度≥1 为 4.5s）灼烧 DoT（每秒 `10 * mult`）。

### 7.2 发现的战斗数值与事件缺陷

1. **八极崩暗劲对若琳水幕误吃 60% 减伤**（`Enemy.js:353`）：`_updateBuffs()` 结算 `darkForce` 时调用 `this.takeDamage(b.tickDamage || 16, false, '#ffffff', b.poiseDamage || 6)`，省略了第 5 参数 `isHeavy`（默认 `false`），导致若琳未破幕时八极崩的 8 重暗劲被当作轻击减免 60%。
2. **三项音效/特效事件仅有监听、从未派发**：全仓静态扫描发现 `darkForceDetonate`、`playerBlock`、`playerDash` 三个事件在监听器中注册，但源码中**零处 `emit`**，导致暗劲引爆、格挡与闪避音效静默缺失。
3. **易伤倍率无上限叠乘**：`CombatSystem` 中的 `weakenedTimer (×1.5)`、`SoulCrit (×1.35)`、`burnMastery (×1.25)` 与 `Boss.takeDamage()` 的 `isPoiseBroken (×1.4)` 全部独立叠乘，分散在 `CombatSystem`、`SkillSystem`、`Boss` 三处，缺乏统一的 `DamageCalculator` 纯函数模块。
4. **文档数值严重滞后**：`docs/02_design/skills_table.md` / `docs/03_levels/stage_01_wutan.md` 仍写八极崩 `80 + 24×8 = 272`、加列怒霸体 `180`，与现行 `skills.config.js`（`65 + 16×8`）及 `enemies.config.js`（`maxPoise: 200`）不符。

---

## 8. 已实现 / 部分实现 / 未实现清单

| 状态 | 模块与功能 |
|---|---|
| **已实现** | 9 场景加载与双层地理舆图、完整主线 Phase 0~8 流程、借钱→买药→溶洞炼液闭环、斗之气三段→一星斗者 8 级境界、普攻三连/蓄力/闪避/格挡弹反、Q/E/R 四阶熟练度与灵台参悟、吸吐对冲/毒雾引燃/若琳水幕/柳席背刺、人物精灵动画与无玄重尺前期形态 |
| **部分实现** | `quests.config.js`（文案与 Phase 3/5/6 及萧玉支线脱节）；`SaveManager`（能存取但无校验/迁移/失败反馈）；`AlchemySystem`（硬编码“筑基灵液”提示、无取消出口、无失焦保护、用 `setTimeout`）；`MapManager._pushOutRect`（中心重叠硬推 +X）；事件总线（3 个孤儿监听事件） |
| **未实现** | 自动化测试体系（Vitest + `npm run test`）；独立纯函数 `DamageCalculator`；存档 Schema v3 迁移器与损坏保护；文档/README 与源码 9 场景现状同步；原著/改编内容分层标注 |

---

## 9. 问题列表（按严重级别排序）

### P0（阻断级 / 数据安全 / 工程基线）

| ID | 文件与函数 | 证据 | 影响 | 修复建议 |
|---|---|---|---|---|
| **P0-1** | `src/data/quests.config.js` (`MainQuestSteps`, `evaluateSideQuests`) | `mq_2`/`mq_3` 未同步借钱买药；`mq_5` 将聚气散与焚诀混入成人礼阶段；`sq_xiaoyu` 检查不存在的 `talked_xiaoyu` 导致支线永远无法完成 | 任务面板提示与实际主线脱节，萧玉支线永久卡死 0% | T1 统一 `MainQuestSteps` 字段规范并对齐 `StoryPhase`；将 `sq_xiaoyu` 改为检测 `xiaoyu_bath_done` / `xiaoyu_gift_received` |
| **P0-2** | `src/core/SaveManager.js` (`saveToSlot`, `loadFromSlot`, `_writeAll`) | key 为 `v1`、snapshot 为 `version: 2`；`_writeAll` 吞掉异常仍返回 `true`；`loadFromSlot` 无 schema 校验与迁移 | 存档损坏时崩溃或半恢复，存储满时误报保存成功 | T2 升级 `SAVE_SCHEMA_VERSION = 3`，补 `migrateSave`、`validateSave`、事务化写入与失败提示 |
| **P0-3** | `package.json` | 仅有 `dev`/`build`/`preview`，无测试脚本 | 任何剧情、存档、战斗改动无法回归验证 | T1 引入 `vitest`，新增 `npm run test` 与 `npm run test:watch` |
| **P0-4** | `README.md`、`docs/01_outline/story_outline.md`、`docs/03_levels/stage_01_wutan.md` | 文档仍描述“四幕/五区域/开场退婚/溶洞直冲七段/加列怒关底” | 策划文档与真实代码严重分裂，极易引发后续返工 | T1/T6 按实际 9 场景重写文档并标注 `CANON`/`ADAPTATION`/`ORIGINAL` |

### P1（核心玩法体验 / 状态一致性）

| ID | 文件与函数 | 证据 | 影响 | 修复建议 |
|---|---|---|---|---|
| **P1-1** | `src/entities/Enemy.js` (`_updateBuffs:353`) | `darkForce` 跳伤未传 `isHeavy = true` | 八极崩暗劲打若琳水幕被误判为轻击，伤害直接少 60% | T3 抽离 `DamageCalculator.js` 并为暗劲传 `isHeavy: true` |
| **P1-2** | `src/systems/AlchemySystem.js` (`_bindEvents`, `_triggerExplode`, `_finishSuccess`) | 缺少 `window.blur` 清理、缺少取消关闭入口、提示硬编码“筑基灵液”、依赖裸 `setTimeout` | 切窗卡死升温、炼凝血散时提示“筑基灵液大成”、无法中途退出 | T4 补 `blur` 监听、ESC 取消并恢复暂停、按配方名动态显示产物、改用 dt 计时器 |
| **P1-3** | `src/systems/SceneManager.js` (`_checkMountainTrialProgress:1289`) & `StoryManager.js` | 保留未使用的 `mountainWolvesTotal`/`mountainHerbsTotal` 死代码；`wutan_street` 的 `door_to_jialie` 允许未突破斗者、未炼凝血散直接夜袭柳席 | 存在绕过《焚诀》/凝血散商战直接推进至 Phase 7 的跳关路径 | T1 清理死代码；明确加列别院前置提示与是否允许跳过商战（确保不软锁） |
| **P1-4** | `src/systems/CombatSystem.js` / `SkillSystem.js` / `Boss.js` | 伤害、暴击、易伤、破韧分散在 3 个文件，暴击直接调用 `Math.random()` | 战斗数值不可单测、易伤叠乘不透明 | T3 抽离 `src/systems/combat/DamageCalculator.js` 并支持可注入 `rng` |
| **P1-5** | `src/core/EventBus.js` 消费方（`AudioManager.js` 等） | `darkForceDetonate`、`playerBlock`、`playerDash` 仅有 `on` 无 `emit` | 暗劲引爆、格挡、闪避缺失对应音效反馈 | T3/T5 补齐事件清单并正确派发这 3 个事件 |

### P2（体验打磨与边界健壮性）

| ID | 文件与函数 | 证据 | 影响 | 修复建议 |
|---|---|---|---|---|
| **P2-1** | `src/core/MapManager.js` (`_pushOutRect:58`) | `dist === 0` 时固定 `entity.x += overlap` | 实体中心恰好重合矩形中心时出现突兀横弹 | T5 改为按最近边最小穿透轴推出，并补碰撞单测 |
| **P2-2** | `src/entities/Player.js` (`gainExp:230`) | `cultivationExp` 上限封顶 `2.5 × expToNext`，无连续突破防抖测试 | 需确认高额修为奖励下多段手动突破体验顺畅 | T4 补多段突破与 `setRealm` 回调单测 |
| **P2-3** | `src/systems/SceneManager.js` (`_startFenJueChoiceCutscene:208`) | 使用 `setTimeout(..., 200)` 延后播放《焚诀》抉择过场 | 在慢动作或连续弹窗下存在时序竞态风险 | T5 改为对话结束队列回调驱动 |

---

## 10. 建议的 T1–T6 实施顺序

1. **T1（剧情闭环 + 测试基线）**：引入 Vitest（`npm run test`），修复 `quests.config.js`（含 `sq_xiaoyu` 死支线与 `mq_2`/`mq_3`/`mq_5` 错位），清理后山试炼死代码，补齐主线阶段转移单测，同步 `README.md`。
2. **T2（存档可靠性与幂等）**：`SaveManager` 升级 Schema v3，实现 `migrateSave`/`validateSave`、失败反馈、HUD 全量同步事件与存档兼容测试套件。
3. **T3（战斗结算统一与数值基线）**：抽离 `src/systems/combat/DamageCalculator.js`，修复八极崩暗劲打若琳水幕减伤 Bug，补发 `darkForceDetonate`/`playerBlock`/`playerDash`，补全伤害/暗劲/Boss 破韧单测。
4. **T4（成长、炼药与物品闭环）**：重构 `AlchemySystem`（配方驱动文案、ESC 取消、`blur` 保护、dt 计时器替代 `setTimeout`），验证筑基灵液/聚气散/凝血散全消耗与产出闭环并补单测。
5. **T5（关卡体验、地图碰撞与新手引导）**：修复 `MapManager._pushOutRect` 最小穿透轴推出，消除 `SceneManager` 过场 `setTimeout` 竞态，优化关键节点指引。
6. **T6（整章验收与文档冻结）**：更新 `story_outline.md`、`stage_01_wutan.md`、`skills_table.md`（标注 `CANON`/`ADAPTATION`/`ORIGINAL`），执行全套 Vitest + `npm run build` 回归，输出 `docs/reports/wutan_release_checklist.md` 并准备合并 `main`。
