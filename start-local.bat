@echo off
rem 切换到本脚本所在目录，这样无论从哪里双击都能找到 server.js。
cd /d "%~dp0"
rem 第一次使用前先在项目目录运行 npm install。
rem Vite 负责开发服务器和热更新。关闭这个窗口可以停止服务。
npm run dev -- --host 127.0.0.1
