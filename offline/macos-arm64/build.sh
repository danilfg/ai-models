#!/bin/bash
set -euo pipefail
[ "$(uname -s)" = Darwin ] && [ "$(uname -m)" = arm64 ] || { echo "Apple Silicon runner required"; exit 1; }
REPO="$(cd "$(dirname "$0")/../.." && pwd)"
WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT
KIT="$WORK/open-webui-offline-macos-arm64"
mkdir -p "$KIT/wheels" "$KIT/support" "$KIT/licenses" "$KIT/sources" "$WORK/buildpython" "$REPO/dist/offline"
cp "$REPO/offline/macos-arm64/"{sources.json,configure.py,install-offline.sh,prepare_models.py,smoke.py,README.md} "$KIT/"
python3 - "$KIT" <<'PY'
import hashlib, json, pathlib, sys, urllib.request
p = pathlib.Path(sys.argv[1])
for k in ('desktop','python','llama'):
    source = json.loads((p/'sources.json').read_text())[k]
    target = p/source['name']
    urllib.request.urlretrieve(source['url'], target)
    if hashlib.file_digest(target.open('rb'), 'sha256').hexdigest() != source['sha256']:
        raise SystemExit(f'Checksum mismatch: {target}')
PY
MOUNT="$WORK/mount"
mkdir "$MOUNT"
hdiutil attach -readonly -nobrowse -mountpoint "$MOUNT" "$KIT/open-webui-arm64.dmg" >/dev/null
APP="$MOUNT/Open WebUI.app"
codesign --verify --deep --strict "$APP"
spctl --assess --type execute --verbose "$APP"
if ! xcrun stapler validate "$APP"; then xcrun stapler validate "$KIT/open-webui-arm64.dmg"; fi
codesign -dv --verbose=4 "$APP" 2>"$KIT/licenses/desktop-signature.txt"
hdiutil detach "$MOUNT" >/dev/null
tar -xzf "$KIT/python.tar.gz" -C "$WORK/buildpython"
PY="$WORK/buildpython/python/bin/python"
"$PY" -m pip --disable-pip-version-check wheel --wheel-dir "$KIT/wheels" "open-webui==0.14.3" "uv==0.9.9"
"$PY" -m pip --disable-pip-version-check install --no-index --find-links "$KIT/wheels" "open-webui==0.14.3" "uv==0.9.9"
"$PY" "$KIT/prepare_models.py" "$KIT"
rm -rf "$KIT/support/minilm/.cache" "$KIT/support/whisper/.cache"
# Keep each wheel's license metadata intact and record exact resolved versions.
"$PY" -m pip list --format=json > "$KIT/licenses/python-packages.json"
curl -fLsS --retry 3 https://raw.githubusercontent.com/open-webui/desktop/v0.1.4/LICENSE -o "$KIT/licenses/desktop-AGPL-3.0.txt"
curl -fLsS --retry 3 https://raw.githubusercontent.com/open-webui/open-webui/v0.14.3/LICENSE -o "$KIT/licenses/open-webui.txt"
curl -fLsS --retry 3 https://raw.githubusercontent.com/ggml-org/llama.cpp/b13598/LICENSE -o "$KIT/licenses/llama.cpp.txt"
curl -fLsS --retry 3 https://www.apache.org/licenses/LICENSE-2.0.txt -o "$KIT/licenses/MiniLM-Apache-2.0.txt"
curl -fLsS --retry 3 https://raw.githubusercontent.com/SYSTRAN/faster-whisper/master/LICENSE -o "$KIT/licenses/faster-whisper-MIT.txt"
# Corresponding upstream source archives for the unmodified distributed components.
curl -fLsS --retry 3 https://github.com/open-webui/desktop/archive/refs/tags/v0.1.4.tar.gz -o "$KIT/sources/desktop-v0.1.4.tar.gz"
curl -fLsS --retry 3 https://github.com/open-webui/open-webui/archive/refs/tags/v0.14.3.tar.gz -o "$KIT/sources/backend-v0.14.3.tar.gz"
curl -fLsS --retry 3 https://github.com/ggml-org/llama.cpp/archive/refs/tags/b13598.tar.gz -o "$KIT/sources/llama.cpp-b13598.tar.gz"
# Extract exact wheel metadata, license paths, and source URLs for the dependency inventory.
"$PY" - "$KIT" <<'PY'
from pathlib import Path
from email.parser import BytesParser
from zipfile import ZipFile
import json, sys
kit=Path(sys.argv[1])
out=[]
for wheel in sorted((kit/'wheels').glob('*.whl')):
    with ZipFile(wheel) as z:
        names=z.namelist()
        meta=next(n for n in names if n.endswith('.dist-info/METADATA'))
        m=BytesParser().parsebytes(z.read(meta))
        licenses=[n for n in names if '.dist-info/' in n and any(x in n.lower() for x in ('license','notice','copying'))]
        out.append({'name':m['Name'],'version':m['Version'],'license':m['License-Expression'] or m['License'],
                    'license_files':licenses,'source_urls':m.get_all('Project-URL',[]),'home_page':m['Home-page'],'wheel':wheel.name})
(kit/'licenses/wheel-inventory.json').write_text(json.dumps(out,indent=2))
PY
# Record every payload checksum; use paths relative to kit.
"$PY" - "$KIT" <<'PYHASH'
from pathlib import Path
import hashlib, sys
root=Path(sys.argv[1])
with (root/'SHA256SUMS').open('w') as manifest:
    for p in sorted(root.rglob('*')):
        if p.is_file() and p.name!='SHA256SUMS':
            with p.open('rb') as f:
                manifest.write(f"{hashlib.file_digest(f,'sha256').hexdigest()}  ./{p.relative_to(root).as_posix()}\n")
PYHASH
# No external network for installation or inference smoke checks; allow loopback only.
PROFILE="$WORK/offline.sb"
cat > "$PROFILE" <<'SB'
(version 1)
(allow default)
(deny network-outbound)
(allow network-outbound (remote ip "localhost:*"))
SB
# Fail closed if the sandbox does not actually stop outbound access.
if sandbox-exec -f "$PROFILE" /usr/bin/curl --noproxy '*' -fLsS --connect-timeout 4 https://1.1.1.1/ >/dev/null 2>&1; then
  echo "Outbound network was not blocked"; exit 1
fi
TESTROOT="$WORK/test-runtime"
TESTCFG="$WORK/test-config"
sandbox-exec -f "$PROFILE" /bin/bash "$KIT/install-offline.sh" --ci "$TESTROOT" "$TESTCFG"
sandbox-exec -f "$PROFILE" "$TESTROOT/python/bin/python" "$KIT/smoke.py" "$TESTROOT" "$TESTCFG/Open WebUI/config.json"
# The source is published separately to avoid wasting space in the one user download.
tar -czf "$REPO/dist/offline/open-webui-offline-v0.1.0-upstream-sources.tar.gz" -C "$KIT" sources licenses
rm -rf "$KIT/sources"
"$PY" - "$KIT" <<'PYHASH'
from pathlib import Path
import hashlib, sys
root=Path(sys.argv[1])
with (root/'SHA256SUMS').open('w') as manifest:
    for p in sorted(root.rglob('*')):
        if p.is_file() and p.name!='SHA256SUMS':
            with p.open('rb') as f:
                manifest.write(f"{hashlib.file_digest(f,'sha256').hexdigest()}  ./{p.relative_to(root).as_posix()}\n")
PYHASH
OUT="$REPO/dist/offline/open-webui-offline-v0.1.0-macos-arm64.tar.gz"
tar -czf "$OUT" -C "$WORK" "$(basename "$KIT")"
# GitHub Releases enforces a 2 GiB limit for each asset. Do not silently publish an incomplete kit.
SIZE=$(stat -f %z "$OUT")
if (( SIZE >= 2147483648 )); then echo "Archive exceeds GitHub's per-asset limit: $SIZE bytes"; exit 1; fi
(cd "$REPO/dist/offline" && shasum -a 256 *.tar.gz > SHA256SUMS)
"$PY" - "$REPO/dist/offline" "$TESTROOT" <<'PY'
from pathlib import Path
import json, sys
out=Path(sys.argv[1])
archive=out/'open-webui-offline-v0.1.0-macos-arm64.tar.gz'
root=Path(sys.argv[2])
size=sum(p.stat().st_size for p in root.rglob('*') if p.is_file() and not p.is_symlink())
meta={'platform':'macos-arm64','desktop':'0.1.4','backend':'0.14.3','llama':'b13598','archive_bytes':archive.stat().st_size,'runtime_bytes':size,
      'default_chat_model':False,'original_app_signature_verified':True,'offline_services_smoke_passed':True,'desktop_gui_offline_tested':False}
(out/'offline-macos-arm64.json').write_text(json.dumps(meta,indent=2))
print(json.dumps(meta,indent=2))
PY
