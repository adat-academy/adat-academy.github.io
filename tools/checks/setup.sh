#!/bin/bash
# يجهز /tmp للفحوصات: يبني الموقع، يحط الخطوط والأيقونات محلياً، ويشغل سيرفر على 8765
set -e
HERE="$(cd "$(dirname "$0")" && pwd)"; REPO="$(cd "$HERE/../.." && pwd)"
cd "$REPO"; [ -d node_modules ] || npm ci --silent
python3 build.py | tail -1
rm -rf /tmp/site; cp -r dist /tmp/site
for f in "$HERE"/*.py "$HERE"/*.mjs "$HERE"/*.json; do sed "s#@REPO@#$REPO#g" "$f" > "/tmp/$(basename "$f")"; done
mkdir -p /tmp/j /tmp/tr
get() { [ -d "/tmp/$2" ] || (cd "$(mktemp -d)"; npm pack --silent "$1" >/dev/null; tar xzf ./*.tgz; mv package "/tmp/$2"); }
get @fontsource/tajawal@5.3.1 tj; get @fortawesome/fontawesome-free@6.7.2 fa
curl -s -o /dev/null localhost:8765/ || (cd /tmp; setsid nohup python3 -m http.server 8765 >/dev/null 2>&1 &)
sleep 1; curl -s -o /dev/null -w 'server %{http_code}\n' localhost:8765/site/index.html
