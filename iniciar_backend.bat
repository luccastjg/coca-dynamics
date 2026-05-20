@echo off
chcp 65001 > nul
title Coca Sorteador - Back-end
cd /d "%~dp0"
echo ===================================================
echo      COCA SORTEADOR - SERVIDOR BACK-END (3001)
echo ===================================================
echo.
node server/index.js
pause
