#!/bin/bash
# النشر: ينشغل من فرع pub ومحفوظ فيه كل شي. لا تشغله إلا إذا صاحب الموقع قال "انشر".
#   tools/publish.sh "عنوان التعديل"        ينشر
#   tools/publish.sh --dry "عنوان"           يجهز ويوريك شنو بيتغير وما يرفع شي
#   tools/publish.sh --new "عنوان"           ينشر ويضيف الملفات اليديدة اللي بالبناء ومو بالموقع (شوفها بـ --dry أول)
set -e
DRY=; NEW=; while :; do case "$1" in --dry) DRY=1;; --new) NEW=1;; *) break;; esac; shift; done
T="$1"; [ -n "$T" ] || { echo "اكتب عنوان"; exit 1; }
cd "$(cd "$(dirname "$0")/.." && pwd)"; R=repos/adat-academy/adat-academy.github.io
[ "$(git branch --show-current)" = pub ] && [ -z "$(git status --porcelain)" ] || { echo "لازم تكون بفرع pub وكل شي محفوظ"; exit 1; }
python3 tools/checks/kalam.py || { echo "في كلام ممنوع، صلحه قبل النشر"; exit 1; }
git fetch -q origin "+refs/heads/*:refs/remotes/origin/*"
git merge-base --is-ancestor origin/source pub || { echo "فرع source على GitHub فيه شي مو عندك، ادمجه أول"; exit 1; }
python3 build.py | tail -1; bash tools/checks/himaya.sh || { echo "اختبارات الحماية ما نجحت، ما ننشر"; exit 1; }; python3 tools/checks/daken.py || { echo "في كلام ما ينقرا بالليل أو النهار، ما ننشر"; exit 1; }; D=$(mktemp -d); cp -r dist/. "$D"
W=$(mktemp -d); git worktree add -q --detach "$W" origin/main; trap 'git worktree remove --force "$W"' EXIT
(cd "$W"; git ls-files | while read -r f; do if [ -f "$D/$f" ]; then cp "$D/$f" "$f"; fi; done; git add -u; git diff --cached --stat | tail -15)
echo "ملفات بالبناء ومو بالموقع (إذا تحتاجها ضيفها بإيدك):"; (cd "$D"; find . -type f | sed 's#^\./##') | while read -r f; do git -C "$W" ls-files --error-unmatch "$f" >/dev/null 2>&1 || { echo "  $f"; [ -n "$NEW" ] && { mkdir -p "$W/$(dirname "$f")"; cp "$D/$f" "$W/$f"; git -C "$W" add "$f"; }; true; }; done
[ -n "$DRY" ] && { echo "تجربة بس، ما انرفع شي"; exit 0; }
git -C "$W" commit -qm "$T"; C=$(git -C "$W" rev-parse HEAD)
git push -q origin pub:source; git push -q -f origin "$C:refs/heads/publish"
N=$(gh api $R/pulls -f title="$T" -f head=publish -f base=main -f body="$T" --jq .number); sleep 5
gh api -X PUT $R/pulls/$N/merge --jq '"PR '$N' merged: \(.merged)"'; sleep 90; git fetch -q origin
git diff --quiet origin/main "$C" && echo "الموقع نفس اللي بنيناه"
gh api $R/commits/$(git rev-parse origin/main)/check-runs --jq '.check_runs[]|"\(.name) \(.conclusion)"'
