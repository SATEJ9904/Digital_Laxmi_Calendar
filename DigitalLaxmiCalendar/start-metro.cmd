@echo off
rem Always run Metro from this file's own location, cased exactly as written
rem here (uppercase D:). This sidesteps the Windows drive-letter-casing bug
rem where node_modules resolve inconsistently if the launching terminal's cwd
rem was typed/opened with a lowercase drive letter - see metro.config.js.
cd /d "D:\calender App\DigitalLaxmiCalendar"
call npx react-native start --reset-cache %*
