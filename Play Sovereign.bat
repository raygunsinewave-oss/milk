@echo off
REM SOVEREIGN launcher for Windows - opens the game in an app-style browser window.
set "DIR=%~dp0"
set "URL=file:///%DIR:\=/%index.html"
set "URL=%URL: =%%20%"
set "EDGE1=%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe"
set "EDGE2=%ProgramFiles%\Microsoft\Edge\Application\msedge.exe"
set "CHROME1=%ProgramFiles%\Google\Chrome\Application\chrome.exe"
set "CHROME2=%LocalAppData%\Google\Chrome\Application\chrome.exe"
if exist "%CHROME1%" ( start "" "%CHROME1%" --app="%URL%" --start-maximized --autoplay-policy=no-user-gesture-required & goto :eof )
if exist "%CHROME2%" ( start "" "%CHROME2%" --app="%URL%" --start-maximized --autoplay-policy=no-user-gesture-required & goto :eof )
if exist "%EDGE1%" ( start "" "%EDGE1%" --app="%URL%" --start-maximized --autoplay-policy=no-user-gesture-required & goto :eof )
if exist "%EDGE2%" ( start "" "%EDGE2%" --app="%URL%" --start-maximized --autoplay-policy=no-user-gesture-required & goto :eof )
start "" "%DIR%index.html"
