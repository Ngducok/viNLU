@echo off
chcp 65001 >nul
title ViNLU API - dong cua so nay de tat API
cd /d "%~dp0"
if not defined PORT set PORT=8000

set "PY="
python -c "import sys; sys.exit(sys.version_info < (3, 10))" >nul 2>&1 && set "PY=python"
if not defined PY py -3 -c "import sys; sys.exit(sys.version_info < (3, 10))" >nul 2>&1 && set "PY=py -3"
if not defined PY (
  echo Khong tim thay Python 3.10 tro len. Cai tu https://www.python.org/downloads/ roi chay lai.
  goto fail
)

if not exist ".venv\Scripts\python.exe" (
  echo Lan dau chay: dang tao moi truong .venv va tai thu vien, can Internet...
  %PY% -m venv .venv || goto fail
)

".venv\Scripts\python.exe" -m pip install -q --disable-pip-version-check -r requirements.txt || goto fail

".venv\Scripts\python.exe" -c "import socket, sys; sys.exit(socket.socket().connect_ex(('127.0.0.1', int(sys.argv[1]))) == 0)" %PORT%
if errorlevel 1 (
  echo Cong %PORT% dang bi chuong trinh khac dung, co the API da mo o mot cua so khac.
  echo Dong chuong trinh do roi chay lai, hoac dat bien PORT sang so khac, vi du 8001.
  goto fail
)

echo.
echo API dang chay tai http://127.0.0.1:%PORT%  ^(trang thu: /docs^)
echo Dong cua so nay hoac bam Ctrl+C de tat.
echo.
if not defined NO_BROWSER start "" powershell -NoProfile -WindowStyle Hidden -Command "for ($i = 0; $i -lt 60; $i++) { try { Invoke-RestMethod http://127.0.0.1:%PORT%/health | Out-Null; Start-Process http://127.0.0.1:%PORT%/docs; break } catch { Start-Sleep -Milliseconds 500 } }"

".venv\Scripts\python.exe" app.py || goto fail
exit /b 0

:fail
echo.
echo Co loi, xem thong bao o tren.
pause
exit /b 1
