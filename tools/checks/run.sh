#!/bin/bash
# الفحوصات السريعة (حوالي 6 دقايق). شغل setup.sh قبلها.
for t in hc kh rw ms ed2 mu su fin_t qz_t kq j jihazain; do
  timeout 400 python3 /tmp/$t.py > /tmp/o_$t.txt 2>&1; c=$?
  if [ $c -ne 0 ] || grep -q "Traceback\|OVERFLOW\|^ERR" /tmp/o_$t.txt; then echo "$t  فيه مشكلة، شوف /tmp/o_$t.txt"; else echo "$t  تمام"; fi
done
node /tmp/ck.mjs > /tmp/o_ck.txt 2>&1; if [ "$(grep -c '^ok' /tmp/o_ck.txt)" -gt 20 ] && ! grep -q '^BAD' /tmp/o_ck.txt; then echo 'قراءة الوقت  تمام'; else echo 'قراءة الوقت  فيها مشكلة، شوف /tmp/o_ck.txt'; fi
python3 "$(dirname "$0")/kalam.py" > /tmp/o_kalam.txt 2>&1 && echo "الكلام  تمام" || { echo "الكلام  فيه كلمات ممنوعة:"; cat /tmp/o_kalam.txt; }
bash "$(dirname "$0")/himaya.sh"
python3 /tmp/bitaqa.py > /tmp/o_bitaqa.txt 2>&1 && echo "بطاقة الدروس  تمام" || { echo "بطاقة الدروس  فيها مشكلة:"; grep "ERR\|Error" /tmp/o_bitaqa.txt; }
python3 /tmp/sharit.py > /tmp/o_sharit.txt 2>&1 && echo "شريط الخطة  تمام" || { echo "شريط الخطة  فيه مشكلة:"; grep "ERR\|Error" /tmp/o_sharit.txt; }
python3 "$(dirname "$0")/daken.py" | tail -15
