@echo off
echo ==========================================
echo  Better Video Downloader - Native Host Installer
echo ==========================================
echo.

:: Get Extension ID from user
set /p EXT_ID="Enter your Chrome Extension ID (from chrome://extensions): "

:: Update the manifest with the extension ID
powershell -Command "(Get-Content 'com.betterdownloader.ffmpeg.json') -replace 'EXTENSION_ID_PLACEHOLDER', '%EXT_ID%' | Set-Content 'com.betterdownloader.ffmpeg.json'"

:: Get full path to manifest
set MANIFEST_PATH=%~dp0com.betterdownloader.ffmpeg.json

:: Add to Windows Registry
reg add "HKCU\Software\Google\Chrome\NativeMessagingHosts\com.betterdownloader.ffmpeg" /ve /t REG_SZ /d "%MANIFEST_PATH%" /f

echo.
echo ==========================================
echo  Installation Complete!
echo ==========================================
echo.
echo The native host has been registered.
echo You can now use HLS/m3u8 downloads in the extension.
echo.
pause
