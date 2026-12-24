# 《斗破苍穹：破茧》乌坦城篇优化发布验收清单（T6）

> **工作分支**：`feature/wutan-stability`  
> **基准主干**：`main` (`c78eaa5`)  
> **验收日期**：2026-12-24  
> **状态**：**全部 T0–T6 阶段已完成，待产品确认后合并 `main`**

---

## 1. 分阶段交付与提交记录

| 阶段 | 核心交付内容 | 对应文件 | 状态 |
|---|---|---|---|
| **T0** | 只读基线审计、架构图、状态转移图、P0/P1/P2 问题清单 | `docs/reports/wutan_source_audit.md` | ✅ 已完成 |
| **T1** | 引入 Vitest 2 测试基线（`npm run test` / `test:watch`）；标准化 `quests.config.js` 并修复 `sq_xiaoyu` 死支线与 `mq_2`/`mq_3`/`mq_5` 错位；移除 `SceneManager` 后山试炼死代码；同步 `README.md` | `package.json`, `README.md`, `src/data/quests.config.js`, `src/systems/SceneManager.js`, `tests/story.test.js` | ✅ 已完成 |
| **T2** | `SaveManager` 升级 Schema v3，新增 `migrateSave(v1→v2→v3)` 与 `validateSave` 白名单校验、原子写入回滚、损坏保护不覆写原数据、读档全量 HUD 事件同步 | `src/core/SaveManager.js`, `tests/save.test.js` | ✅ 已完成 |
| **T3** | 抽离纯函数 `src/systems/combat/DamageCalculator.js`（支持注入 `rng`）；修复八极崩暗劲打若琳水幕误吃 60% 减伤 Bug；补发 `darkForceDetonate`/`playerBlock`/`playerDash` 音效事件 | `src/systems/combat/DamageCalculator.js`, `src/systems/CombatSystem.js`, `src/systems/SkillSystem.js`, `src/entities/Boss.js`, `src/entities/Enemy.js`, `src/entities/Player.js`, `tests/combat.test.js` | ✅ 已完成 |
| **T4** | `AlchemySystem` 全面改为 `dt` 驱动（移除裸 `setTimeout`）、四阶可解释品质 `evaluateAlchemyQuality`、动态配方名、ESC 取消恢复暂停、`window.blur` 防卡键保护 | `src/systems/AlchemySystem.js`, `src/ui/GameMenu.js`, `tests/alchemy_progression.test.js` | ✅ 已完成 |
| **T5** | 修复 `MapManager._pushOutRect` 中心重合最小穿透轴推出；消除 `SceneManager._startFenJueChoiceCutscene` `setTimeout(200)` 弹窗竞态 | `src/core/MapManager.js`, `src/systems/SceneManager.js`, `tests/map_collision.test.js` | ✅ 已完成 |
| **T6** | 同步 `stage_01_wutan.md`、`skills_table.md` 与 `story_outline.md` 第一章描述并标注 `CANON`/`ADAPTATION`/`ORIGINAL`；输出本验收清单并完成全量回归 | `docs/01_outline/story_outline.md`, `docs/02_design/skills_table.md`, `docs/03_levels/stage_01_wutan.md`, `docs/reports/wutan_release_checklist.md` | ✅ 已完成 |

---

## 2. 自动化测试与构建验收结果

- **测试命令**：`npm run test`（Vitest 2.1.9）
  - `tests/story.test.js`：6/6 通过（阶段单调性、借钱→买药→炼液闭环、9 场景解锁、主线 schema、`sq_xiaoyu` 支线、9×9 场景矩阵）
  - `tests/save.test.js`：5/5 通过（v3 存取往返、v1→v3 迁移、非法字段拦截且不破坏运行态、损坏 JSON 容错、写入失败回滚）
  - `tests/combat.test.js`：6/6 通过（确定性暴击/易伤计算、吸吐对冲与暗劲印记、若琳水幕减伤与重击穿透、8 重暗劲破盾与事件派发、Boss 破韧 1.4x 与恢复、死亡幂等）
  - `tests/alchemy_progression.test.js`：4/4 通过（四阶品质评定、`dt` 驱动成丹与配方名、炸炉重炼与 ESC 取消恢复、斗之气三段→一星斗者聚气散门禁）
  - `tests/map_collision.test.js`：4/4 通过（边界限位、中心重叠最小穿透轴推出、木箱实体碰撞、投射物撞墙）
  - **合计**：**5 个测试文件，25 项用例全部通过（100%）**
- **生产构建**：`npm run build`（Vite 6.4.6）通过，零报错、零语法警告。

---

## 3. 验收标准核对

- [x] 主线无软锁（Phase 0 ~ 8 唯一可追踪，借钱 → 买药 → 溶洞炼液严格闭环）
- [x] 无阻断级战斗 Bug（八极崩暗劲破水幕已修复，死亡幂等与破韧恢复已验证）
- [x] 无关键存档丢失或半恢复风险（Schema v3 迁移 + 校验 + 写入失败回滚）
- [x] 无重复领取关键奖励（主线/支线/萧媚/薰儿/萧玉均具备幂等保护）
- [x] `npm run build` 通过
- [x] `npm run test` 自动化测试全部通过
- [x] 文档（README / 关卡案 / 斗技表 / 剧情大纲）与实际版本一致且完成 `CANON` / `ADAPTATION` / `ORIGINAL` 标注
- [ ] 待产品人工试玩抽检并确认合并 `feature/wutan-stability` ➔ `main`
