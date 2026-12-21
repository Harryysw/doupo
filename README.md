# 《斗破苍穹：破茧》- 俯视角动作RPG游戏

> “三十年河东，三十年河西，莫欺少年穷！”

基于天蚕土豆原著《斗破苍穹》改编的 2D 俯视角动作角色扮演游戏（Top-Down Action RPG）。  
本项目以精简且具备强沉浸感的方式还原萧炎从“斗之力三段”废柴少年，到收服陨落心炎、决战云岚之巅的逆袭成长史。

---

## 📁 游戏项目架构与规范

为了保证项目的长期可维护性与团队协作标准，项目实行**代码、策划案、剧本文档、美术资产分层管理**：

```text
├── docs/                        # 【游戏设计与策划文档库】
│   ├── 01_outline/              # 主线大纲与立项书
│   │   ├── project_charter.md   # 游戏立项愿景、定位与边界
│   │   └── story_outline.md     # 乌坦城至决战云山全六章剧情大纲
│   ├── 02_design/               # 系统与数值策划
│   │   ├── combat_system.md     # 战斗判定、卡肉(Hitstop)、霸体与物理规则
│   │   ├── skills_table.md      # 斗技成长池与参数表
│   │   └── alchemy_system.md    # 药老传道与交互控火炼药机制
│   └── 03_levels/               # 关卡详细策划案
│       └── stage_01_wutan.md    # 第一关：乌坦城风云（四幕全流程）
│
├── assets/                      # 【美术、特效与音频资源库】
│   └── README.md                # 资产导入规范、命名与风格指引
│
├── src/                         # 【客户端游戏源码】
│   ├── core/                    # 内核引擎（循环、摄像机、输入、事件总线）
│   ├── data/                    # 策划配置驱动表 (skills, enemies, stages)
│   ├── entities/                # 实体系统（Player, Enemy, Boss, NPC）
│   ├── systems/                 # 玩法系统（Combat, Skill, Dialogue, Alchemy, Wave）
│   └── ui/                      # HUD、跳字浮层、模态弹窗
│
├── index.html                   # 视口入口
└── package.json                 # 开发构建与依赖配置 (Vite)
```

---

## 🚀 启动与测试指南

### 环境要求
* Node.js (推荐 v18+)
* 现代浏览器 (Chrome / Edge / Firefox)

### 本地启动
```bash
# 1. 安装开发依赖 (首次运行)
npm install

# 2. 启动本地热重载服务器
npm run dev

# 3. 访问浏览器
http://localhost:5173
```

### 生产环境打包
```bash
npm run build
```
产物将输出至 `dist/` 目录，可直接交付用于 Electron PC 端包装或 Capacitor 移动端封装。
