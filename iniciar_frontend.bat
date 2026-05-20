@echo off
chcp 65001 > nul
title Coca Sorteador - Front-end
cd /d "%~dp0"
echo ===================================================
echo      COCA SORTEADOR - SERVIDOR FRONT-END (5173)
echo ===================================================
echo.
npm run dev
pause
