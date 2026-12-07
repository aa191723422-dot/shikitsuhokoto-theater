#!/usr/bin/env bash
set -e
cd "$(dirname "$0")"
if command -v node >/dev/null 2>&1; then
  exec node serve.cjs
elif command -v python3 >/dev/null 2>&1; then
  echo "未检测到 Node.js，使用 Python3 启动 http://127.0.0.1:4173/"
  (sleep 1 && (open "http://127.0.0.1:4173/" 2>/dev/null || xdg-open "http://127.0.0.1:4173/" 2>/dev/null || true)) &
  exec python3 -m http.server 4173 --bind 127.0.0.1
else
  echo "请先安装 Node.js 或 Python 3 后再运行本脚本。"
  exit 1
fi
