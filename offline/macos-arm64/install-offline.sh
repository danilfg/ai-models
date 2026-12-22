#!/bin/bash
# Companion runtime installer. The official signed app is never altered.
set -euo pipefail
cd "$(dirname "$0")"
KIT="$PWD"
[ "$(uname -s)" = Darwin ] && [ "$(uname -m)" = arm64 ] || { echo "Apple Silicon macOS only."; exit 1; }
if pgrep -f '/Open WebUI.app/Contents/MacOS/' >/dev/null; then
  echo "Quit Open WebUI completely (Cmd+Q), then rerun this installer."; exit 1
fi
echo "Verifying the complete offline kit..."
/usr/bin/shasum -a 256 -c SHA256SUMS > /dev/null
# Keep existing Desktop installations and chat data intact. We write separate fresh data.
BASE="$HOME/Library/Application Support/AI Models Hub/Open WebUI Offline"
ROOT="$BASE/$(date +%Y%m%d-%H%M%S)-$$"
CONFIG_BASE="$HOME/Library/Application Support"
if [[ "${1:-}" != --ci ]]; then
  echo "This installs a separate runtime and fresh local data. Existing files are retained;"
  echo "the current Desktop configuration will be backed up before switching."
  echo "Models are downloaded separately from AI Models Hub. No security settings are changed."
  read -r -p "Continue? [y/N] " answer
  [[ "$answer" == y || "$answer" == Y ]] || exit 0
else
  ROOT="${2:?CI runtime path required}"
  CONFIG_BASE="${3:?CI config path required}"
fi
mkdir -p "$(dirname "$ROOT")"
mkdir -m 700 "$ROOT"
echo "Preparing Python and offline dependencies..."
/usr/bin/tar -xzf "$KIT/python.tar.gz" -C "$ROOT"
PY="$ROOT/python/bin/python"
"$PY" -m pip --disable-pip-version-check install --no-index --find-links "$KIT/wheels" "uv==0.9.9"
UV_OFFLINE=1 "$PY" -m uv pip install --offline --no-index --find-links "$KIT/wheels" --python "$PY" "open-webui==0.14.3"
/usr/bin/ditto "$KIT/support" "$ROOT/support"
mkdir -p "$ROOT/llama.cpp/b13598" "$ROOT/models" "$ROOT/data"
/usr/bin/tar -xzf "$KIT/llama.tar.gz" -C "$ROOT/llama.cpp/b13598"
"$PY" -c 'import open_webui, pydantic_core, uvicorn._subprocess'
# The original Apple-signed application is copied unchanged, only when needed.
if [[ "${1:-}" != --ci ]]; then
  MOUNT="$(mktemp -d)"
  trap 'hdiutil detach "$MOUNT" >/dev/null 2>&1 || true; rmdir "$MOUNT" 2>/dev/null || true' EXIT
  hdiutil attach -readonly -nobrowse -mountpoint "$MOUNT" "$KIT/open-webui-arm64.dmg" >/dev/null
  APP="$MOUNT/Open WebUI.app"
  /usr/bin/codesign --verify --deep --strict "$APP"
  /usr/sbin/spctl --assess --type execute --verbose "$APP"
  # Do not silently replace any other app version (or its signature).
  DEST="/Applications/Open WebUI.app"
  if [[ ! -d "$DEST" ]]; then DEST="$HOME/Applications/Open WebUI.app"; fi
  if [[ -d "$DEST" ]]; then
    /usr/bin/codesign --verify --deep --strict "$DEST"
    upstream=$(/usr/bin/codesign -dv --verbose=4 "$APP" 2>&1 | grep '^CDHash=')
    installed=$(/usr/bin/codesign -dv --verbose=4 "$DEST" 2>&1 | grep '^CDHash=')
    [[ -n "$upstream" && "$installed" == "$upstream" ]] || {
      echo "Another Desktop build is installed. No app or configuration has been changed."
      echo "Install the original DMG included here (v0.1.4), then rerun."; exit 1;
    }
  else
    mkdir -p "$(dirname "$DEST")"
    /usr/bin/ditto "$APP" "$DEST"
    /usr/bin/codesign --verify --deep --strict "$DEST"
  fi
fi
# Electron's product-name and package-name layouts; preserve both old configs if present.
"$PY" "$KIT/configure.py" "$ROOT" "$KIT/sources.json" "$CONFIG_BASE/Open WebUI" "$CONFIG_BASE/open-webui"
echo "Offline runtime installed: $ROOT"
if [[ "${1:-}" != --ci ]]; then
  echo "Open WebUI is ready to start. Download a compatible model from https://danilfg.github.io/ai-models/."
  /usr/bin/open "$DEST"
fi
