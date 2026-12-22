@echo off
chcp 65001 >nul
echo ========================================================
echo     《斗破苍穹：破茧》- 一键更新与启动脚本 (Windows)
echo ========================================================

echo.
echo [1/3] 正在从远端 GitHub 拉取最新游戏代码...
git pull origin main

echo.
echo [2/3] 正在检查并安装最新的 Node.js 依赖包...
call npm install --silent

echo.
echo [3/3] 正在启动 Vite 极速热重载服务器...
echo (启动成功后，浏览器将自动打开游戏视口)
call npm run dev -- --host --open

pause
