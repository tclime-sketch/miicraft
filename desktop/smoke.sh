#!/usr/bin/env bash
set -euo pipefail
app=$(realpath "${1:-target/release/miicraft}")
dir=$(mktemp -d)
trap 'rm -rf -- "$dir"' EXIT
# Canonical default male MiiC. This test never contacts the rendering service.
printf '%s' 'AwEAAAAAAAAAAAAAgP9wmQAAAAAAAAAAAABNAGkAaQAAAAAAAAAAAAAAAAAAAEBAAAAhAQJoRBgmNEYUgRIXaA0AACkAUkhQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAMNnAAAAAAAAAAAAAAAA' | base64 -d > "$dir/input.miic"
env -u DISPLAY -u WAYLAND_DISPLAY "$app" --export "$dir/input.miic" --miic "$dir/output.miic"
cmp "$dir/input.miic" "$dir/output.miic"
echo 'Custom-scheme MiiC round trip passed.'
