@echo off
:: Altera a codificação do prompt para UTF-8 para exibir acentos corretamente
chcp 65001 > nul
title Coca Sorteador - Inicializador Completo

:: Navega até a pasta onde o arquivo .bat está localizado
cd /d "%~dp0"

echo ===================================================
echo      COCA SORTEADOR - INICIANDO APLICATIVO
echo ===================================================
echo.

echo [1/3] Iniciando o Servidor Back-end (Porta 3001)...
start "Coca Sorteador - Back-end" "%~dp0iniciar_backend.bat"

:: Aguarda 2 segundos para dar tempo do backend iniciar
timeout /t 2 /nobreak >nul

echo [2/3] Iniciando o Servidor Front-end (Porta 5173)...
start "Coca Sorteador - Front-end" "%~dp0iniciar_frontend.bat"

:: Aguarda 2 segundos para dar tempo do frontend subir
timeout /t 2 /nobreak >nul

echo [3/3] Abrindo o painel no seu navegador...
start http://localhost:5173

echo.
echo ===================================================
echo      APLICATIVO INICIADO COM SUCESSO!
echo ===================================================
echo.
echo Você pode fechar esta janela principal. 
echo Mantenha as outras duas janelas abertas para o app funcionar!
echo.
pause
