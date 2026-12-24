# 《斗破苍穹：破茧》- 俯视角动作 RPG 游戏

> “三十年河东，三十年河西，莫欺少年穷！”

基于天蚕土豆原著《斗破苍穹》改编的 2D 俯视角动作角色扮演游戏（Top-Down Action RPG）。  
当前版本已完成 **第一章：乌坦城篇（完整垂直切片）**——涵盖 **9 大可探索场景**、**9 个主线阶段（Phase 0 ~ 8）**、从“斗之气三段”到“一星斗者”的完整成长与动作战斗闭环。

## 📁 项目架构与规范

项目实行**源码、策划文档、审计报告与自动化测试分层管理**：

```text
├── docs/                           # 【策划与工程报告】
│   ├── 01_outline/                 # 立项书与六章主线大纲
│   ├── 02_design/                  # 战斗、斗技、炼药系统设计文档
│   ├── 03_levels/                  # 第一章乌坦城篇关卡设计案（含原著/改编标注）
│   └── reports/                    # T0 源码审计报告与发布验收清单
│
├── public/assets/                  # 【美术精灵表与立绘资源】
├── src/                            # 【客户端游戏源码（原生 ESM + Vite + Canvas）】
│   ├── core/                       # 引擎、相机、输入、地图碰撞、事件总线、存档、剧情状态机
│   ├── data/                       # 静态配置（skills, enemies, realms, items, recipes, quests）
│   │   └── scenes/                 # 乌坦城篇 9 大场景生成器（SceneRegistry）
│   ├── entities/                   # Player / Enemy / Boss / NPC / Prop
│   ├── systems/                    # SceneManager / Combat / Skill / Alchemy / Cultivation / Inventory / Dialogue / VFX
│   └── ui/                         # HUD / GameMenu / WorldMap / DamageText
│
├── tests/                          # 【Vitest 单元测试套件】
├── index.html                      # 视口入口
└── package.json                    # Vite 构建与 Vitest 测试脚本
```

## 🚀 启动、测试与构建

### 环境要求
- Node.js (推荐 v18+)
- 现代浏览器 (Chrome / Edge / Firefox)

### 常用命令
```bash
# 1. 安装开发依赖
npm install

# 2. 启动本地热重载开发服务器 (http://localhost:5173)
npm run dev

# 3. 运行 Vitest 自动化单元测试
npm run test

# 4. 监听模式运行测试
npm run test:watch

# 5. 生产环境打包 (输出至 dist/)
npm run build
```
