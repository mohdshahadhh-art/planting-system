@echo off
echo Starting FloraPulse Plant Care Reminder Application...
cd /d "%~dp0"
call npm run dev -- --host --port 5173
pause
