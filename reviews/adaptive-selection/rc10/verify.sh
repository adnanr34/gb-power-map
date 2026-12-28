#!/bin/bash
set -eu
cd "$(dirname "$0")"
for pair in 'rc9-base 7185c9c276e627924de778600c3b8e0f452ca3ce49cb1dbb078cac47b66dc03e' 'combined 2db18765e3de05368f1ea0d20b6f7757386db16975ce4eacf4f8fec28b8e2097';do
 read -r v expected <<< "$pair"
 echo "$expected  ../../$v/index.html"|sha256sum -c -
 git -C ../../$v diff --exit-code HEAD
 (cd ../../$v && sha256sum --quiet -c ../evidence/reviews/adaptive-selection/rc10/$v.sha256)
done
cmp ../../combined/index.html ../../rc10-verify/index.html
git -C ../../combined diff --exit-code HEAD^ HEAD -- src/parts/perf.js src/tests lm
