@echo off
:: =====================================================
:: Project Planner — Backend Starter
:: يفعّل البيئة الافتراضية ثم يشغّل الـ Server
:: =====================================================
cd /d "%~dp0"

echo [1/2] Activating virtual environment...
call venv\Scripts\activate.bat

echo [2/2] Starting Django + Daphne ASGI server...
echo       WebSocket support: ENABLED
echo       URL: http://127.0.0.1:8000
echo       Swagger: http://127.0.0.1:8000/api/docs/
echo.
python manage.py runserver
