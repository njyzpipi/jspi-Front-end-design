@echo off
rem 切换到本脚本所在目录，这样无论从哪里双击都能找到 server.js。
cd /d "%~dp0"
rem 启动本地网页服务器。关闭这个窗口可以停止服务。
node server.js
