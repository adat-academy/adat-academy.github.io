#!/bin/bash
# اختبارات الحماية، تنعاد قبل كل نشرة (publish.sh يشغلها بروحه). ما تلمس السيرفر الحقيقي.
R="$(cd "$(dirname "$0")/../.." && pwd)"; H=/tmp/himaya; F=0
mkdir -p $H; cp "$R"/tools/checks/himaya/*.mjs "$R"/tools/checks/himaya/*.py $H/
[ -d $H/node_modules/@electric-sql ] || (cd $H; npm init -y >/dev/null; npm i --silent @electric-sql/pglite@0.6.4 >/dev/null) || exit 1
node $H/qaida.mjs "$R" || F=1
node $H/nuskha.mjs "$R" || F=1
python3 $H/safahat.py "$R" || F=1
[ $F = 0 ] && echo "الحماية  تمام" || echo "الحماية  فيها مشكلة، لا تنشر"; exit $F
