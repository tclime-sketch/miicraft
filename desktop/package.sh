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
cp -r public/{index.html,export.html,miicraft.svg,assets,dist,cube_map.png} "$appdir/usr/share/miicraft/"
cp desktop/{install-desktop.sh,miicraft.xml,miicraft.desktop,miicraft.thumbnailer} "$appdir/usr/share/miicraft/"
install -Dm644 desktop/miicraft.xml "$appdir/usr/share/mime/packages/miicraft.xml"
install -Dm644 desktop/miicraft.thumbnailer "$appdir/usr/share/thumbnailers/miicraft.thumbnailer"
find "$appdir/usr/share/miicraft" -name '*.map' -delete
ln -s usr/bin/miicraft "$appdir/AppRun"
install -Dm644 desktop/miicraft.desktop "$appdir/usr/share/applications/miicraft.desktop"
ln -s usr/share/applications/miicraft.desktop "$appdir/miicraft.desktop"
icons=usr/share/icons/hicolor
install -Dm644 public/miicraft.svg "$appdir/$icons/scalable/apps/miicraft.svg"
for size in 32 48 64 128 256 512; do
  icon="$icons/${size}x${size}/apps/miicraft.png"
  mkdir -p "$appdir/$(dirname "$icon")"
  rsvg-convert -w "$size" -h "$size" public/miicraft.svg -o "$appdir/$icon"
done
ln -s "$icons/512x512/apps/miicraft.png" "$appdir/miicraft.png"
cp "$appdir/miicraft.png" public/miicraft.png
cp public/miicraft.png "$appdir/usr/share/miicraft/miicraft.png"
export ARCH="$(uname -m)"
"${APPIMAGETOOL:-appimagetool}" "$appdir" "${MIICRAFT_OUTPUT:-release/MiiCraft-$ARCH.AppImage}"
