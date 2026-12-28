#!/bin/bash
set -eu
cd "$(dirname "$0")"
here="$PWD"
export NODE_OPTIONS="--require=$here/browser.cjs"
# Run in the isolated candidate directory only.
cd ../../combined
sh src/tests/build_audit.sh
export PORT=8789
python3 -m http.server "$PORT" --bind 127.0.0.1 >"$here/http.log" 2>&1 &
pid=$!
trap 'kill "$pid" 2>/dev/null || true' EXIT
sleep 1
kill -0 "$pid"
cmp audit.html <(curl -fsS "http://127.0.0.1:$PORT/audit.html")
for args in "$@";do
 echo "Starting $args"
 log="$here/zoom-${args// /-}.log"
 node src/tests/zoom.js $args >"$log" 2>&1 && echo "Pass $args" || echo "Check $args"
done
