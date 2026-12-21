#!/bin/sh
# Build the site, then make audit.html: the same page with a test hook (__W) that lets the scripts reach the app's internals.
cd "$(dirname "$0")/../.." && python3 src/tools/build.py >/dev/null && \
sed "s#buildNight();buildSky();buildWeather();buildUI();#$(cat src/tests/wexp.txt)buildNight();buildSky();buildWeather();buildUI();#" index.html > audit.html && echo built
