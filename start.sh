#!/usr/bin/env sh
set -eu
PORT="${1:-8765}"
cd "$(dirname "$0")"
printf 'CMNT Local: http://127.0.0.1:%s\n' "$PORT"
printf 'Press Ctrl+C to stop.\n'
python3 -m http.server "$PORT" --bind 127.0.0.1
