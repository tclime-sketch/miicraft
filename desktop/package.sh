#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
appdir=$(mktemp -d)
trap 'rm -rf -- "$appdir"' EXIT
chmod 755 "$appdir"
bun install --frozen-lockfile
bun desktop/build-editor.ts
cargo build --locked --release
install -Dm755 target/release/miicraft "$appdir/usr/bin/miicraft"
mkdir -p "$appdir/usr/share/miicraft" release
cp -r public/{index.html,miicraft.svg,assets,dist,cube_map.png} "$appdir/usr/share/miicraft/"
find "$appdir/usr/share/miicraft" -name '*.map' -delete
ln -s usr/bin/miicraft "$appdir/AppRun"
install -Dm644 desktop/miicraft.desktop "$appdir/usr/share/applications/miicraft.desktop"
ln -s usr/share/applications/miicraft.desktop "$appdir/miicraft.desktop"
icon="usr/share/icons/hicolor/512x512/apps/miicraft.png"
mkdir -p "$appdir/$(dirname "$icon")"
rsvg-convert -w 512 -h 512 public/miicraft.svg -o "$appdir/$icon"
ln -s "$icon" "$appdir/miicraft.png"
export ARCH="$(uname -m)"
"${APPIMAGETOOL:-appimagetool}" "$appdir" "release/MiiCraft-$ARCH.AppImage"
