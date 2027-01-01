#!/usr/bin/env bash
set -euo pipefail
exe=$(realpath "$1")
resources=$(dirname "$0")
share=${XDG_DATA_HOME:-"$HOME/.local/share"}
install -Dm644 "$resources/miicraft.xml" "$share/mime/packages/miicraft.xml"
icon="$resources/miicraft.svg"
[[ -f $icon ]] || icon="$resources/../public/miicraft.svg"
install -Dm644 "$icon" "$share/icons/hicolor/scalable/apps/miicraft.svg"
mkdir -p "$share/applications" "$share/thumbnailers"
# Desktop Exec has its own quoting rules; a literal percent is written twice.
quoted=${exe//\\/\\\\}
quoted=${quoted//\"/\\\"}
quoted=${quoted//\$/\\\$}
quoted=${quoted//\`/\\\`}
quoted=${quoted//%/%%}
for template in miicraft.desktop miicraft.thumbnailer; do
  if [[ $template == *.desktop ]]; then dest=applications; else dest=thumbnailers; fi
  while IFS= read -r line; do
    case "$line" in
      Exec=miicraft*) printf 'Exec="%s"%s\n' "$quoted" "${line#Exec=miicraft}";;
      TryExec=miicraft) printf 'TryExec=%s\n' "$exe";;
      *) printf '%s\n' "$line";;
    esac
  done < "$resources/$template" > "$share/$dest/$template"
done
update-mime-database "$share/mime"
update-desktop-database "$share/applications"
xdg-mime default miicraft.desktop application/x-miicraft application/x-ffsd
