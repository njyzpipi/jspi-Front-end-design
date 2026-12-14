@echo off
setlocal
title ORBIT Launcher
cd /d "%~dp0"
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0scripts\start-orbit.ps1"
exit /b %errorlevel%
