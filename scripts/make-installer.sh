#!/usr/bin/env bash
# Tạo trình cài đặt Windows bằng makensis (chạy được trên Linux/macOS, không cần Wine).
set -euo pipefail
cd "$(dirname "$0")/.."
VERSION=$(node -p "require('./package.json').version")
NSIS_HOME=$(dirname "$(find ~/.cache/electron-builder -path '*nsis-3*/linux/makensis' -type f | head -1)")/..
MAKENSIS=$(command -v makensis || echo "$NSIS_HOME/linux/makensis")
export NSISDIR="$NSIS_HOME"
OUT="$PWD/release/PromptMasterAI-CaiDat-$VERSION.exe"
rm -f "$OUT"
(cd build && "$MAKENSIS" -V2 -INPUTCHARSET UTF8 -DVERSION="$VERSION" -DSRCDIR="$PWD/../release/win-unpacked" -DOUTFILE="$OUT" pm-linux-installer.nsi)
ls -la "$OUT"
