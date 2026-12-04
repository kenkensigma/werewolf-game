@echo off
echo ========================================================
echo   STARTING WEREWOLF GAME + CLOUDFLARE PUBLIC TUNNEL
echo ========================================================
echo.

cd /d "%~dp0backend"
echo [1/2] Memulai Backend Server di http://localhost:3000 ...
start "Werewolf Backend Server" cmd /k "node src/index.js"

timeout /t 2 /nobreak >nul

echo [2/2] Memulai Cloudflare Tunnel ...
echo Link public trycloudflare akan muncul di bawah ini:
echo ========================================================
"C:\Program Files (x86)\cloudflared\cloudflared.exe" tunnel --url http://localhost:3000
pause
