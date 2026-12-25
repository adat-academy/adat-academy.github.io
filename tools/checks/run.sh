#!/bin/bash
# الفحوصات السريعة (حوالي 6 دقايق). شغل setup.sh قبلها.
for t in hc kh rw ms ed2 mu su fin_t qz_t kq j; do
  timeout 250 python3 /tmp/$t.py > /tmp/o_$t.txt 2>&1; c=$?
  if [ $c -ne 0 ] || grep -q "Traceback\|OVERFLOW\|^ERR" /tmp/o_$t.txt; then echo "$t  فيه مشكلة، شوف /tmp/o_$t.txt"; else echo "$t  تمام"; fi
done
node /tmp/ck.mjs | grep -c BAD | sed 's/^/قراءة الوقت، الأخطاء: /'
