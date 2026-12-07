@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo ================================================================
echo   正在启动《妖狐淫刀 · 四季津穗琴》全七幕伪 3D 剧场播放器...
echo ================================================================
where node >nul 2>&1
if %errorlevel%==0 (
  node serve.cjs
  goto :eof
)
where python >nul 2>&1
if %errorlevel%==0 (
  echo 未检测到 Node.js，自动切换 Python 内置服务器（http://127.0.0.1:4173）...
  start "" "http://127.0.0.1:4173/"
  python -m http.server 4173 --bind 127.0.0.1
  goto :eof
)
echo [提示] 未检测到 Node.js 或 Python3。
echo 请安装任意一款：
echo   - Node.js (推荐): https://nodejs.org/
echo   - Python 3:       https://www.python.org/
echo 安装后重新双击本文件即可直接播放！
pause
