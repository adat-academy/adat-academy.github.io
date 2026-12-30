#!/usr/bin/env python3
"""يدوّر على الكلمات الممنوعة (جدول «كلمات ما نرجع لها» بـ CLAUDE.md) بكلامنا: الموقع، وخطة الإطلاق، ولوحة التصاميم إذا موجودين.
يستثني الأحاديث، وجمل الكتاب والشيوخ المنقولة، والتعليقات بالكود. يطلع 1 إذا لقى شي. python3 tools/checks/kalam.py [--all يوري الاستثناءات]"""
import re, os, sys, glob, html, subprocess
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..')); SOC = os.environ.get('SOCIAL', '/home/claude/social')
A = '\u0621-\u064a\u064b-\u0652\u0670'
word = lambda w: rf'(?<![{A}])(?:و|ف|ب|ل|ك)?{w}(?![{A}])'
# سطور الجدول اللي ما تنقرا كلمة كلمة: المفتاح أول خانة بالجدول مثل ما هي
SPECIAL = {
    'أنت، أي/اي (بمعنى نعم)، اقرأ': [word('أنت'), word('اقرأ'), r'[«"\'`>]\s*[أا]ي[،,]'],
    'صوت لإنك (كذا)': ['صوت لإنك'], 'خلها مو ممتعة، نقلبهم (القوانين)': ['خلها مو ممتعة', word('نقلبهم')],
    'قرار يقفلها / يصعبها عليك باجر': ['قرار يقفلها', 'يصعبها عليك باجر'],
    'هو، هي، وهو، وهي، فهو، فهي (بكلامنا)': [rf'(?<!مثل ما )(?<![{A}])[وف]?ه[وي](?![{A}])'],
}
EXTRA = [('رمضان بدون شهر', rf'(?<!شهر )(?<!شهر\u00a0)(?<!شهر\\u00A0)(?<!شهر\* \*)(?<!شهر_)(?<![{A}])رمضان(?![{A}])', 'شهر رمضان'), ('شرطة طويلة', r"(?<!')—|—(?!')", 'نقطة أو فاصلة')]

def rules():
    md = open(f'{ROOT}/CLAUDE.md', encoding='utf-8').read(); t = md.split('### كلمات ما نرجع لها')[1].split('\n#')[0]; out = []
    for l in t.splitlines():
        c = [x.strip() for x in l.strip().strip('|').split('|')]
        if not l.startswith('|') or len(c) < 2 or c[0] in ('لا تكتب', '') or set(c[0]) <= set('-'): continue
        pats = SPECIAL.get(c[0]) or [word(re.escape(w.strip())) for w in re.split('،', re.sub(r'\(.*?\)', '', c[0])) if w.strip()]
        out += [(re.compile(p), c[0], c[1]) for p in pats]
    assert len(out) > 40, 'الجدول ما انقرا'
    return out + [(re.compile(p), n, b) for n, p, b in EXTRA]

blank = lambda m: re.sub(r'[^\n]', ' ', m.group(0))
def ours(s, f):
    """يمسح اللي مو كلامنا، ويخلي أرقام السطور مثل ما هي"""
    s = html.unescape(s) if f.endswith('.html') else s
    s = re.sub(r'<!--.*?-->|/\*.*?\*/', blank, s, flags=re.S)
    if f.endswith('.py'): s = re.sub(r'(?m)(^|\s)#(?![0-9A-Fa-f]{3,8}\b).*$', blank, s)
    else: s = re.sub(r'(?m)(^|[\s;{},)])//.*$', blank, s)
    s = re.sub(r'/(?:[^/\n\\ ]|\\.| (?=[^/\n]*/[gimu]*[,.)\]]))*[\u0600-\u06ff](?:[^/\n\\]|\\.)*/[gimu]*(?=[,.)\]\s;])', blank, s)      # أنماط تقرا كلام الزاير
    s = re.sub(r'<Saying\b[^>]*?>(?:(?!</Saying>).)*?(?:من شرح|الشيخ|السيد|آية الله)(?:(?!</Saying>).)*</Saying>', blank, s, flags=re.S)  # شروح منقولة
    s = re.sub(r'<Saying\b[^>]*?(?:/>|>)', blank, s, flags=re.S)
    s = re.sub(r'(?:"?\bsharh(?:By)?"?|"?\btext"?|"?\bspeaker"?)\s*:\s*(?:"(?:[^"\\]|\\.)*"|\'(?:[^\'\\]|\\.)*\')', blank, s)               # جمل الكتاب والأحاديث بالملخص
    s = re.sub(r"\['[^'\n]*', '[^'\n]*(?:الإمام|رسول الله|النبي)[^'\n]*', '[^'\n]*'\]", blank, s)                                                   # جدول المصادر
    return re.sub(r"k: 'hadith'[^\n]*?x: '[^']*'|«[إأاعقتمغوبلنحخذصكي][^»\n]*[\u064b-\u0652][^»\n]*»", blank, s)                          # نص حديث مشكّل

def files():
    git = subprocess.run(['git', 'ls-files', 'src', 'build.py'], cwd=ROOT, capture_output=True, text=True).stdout.split()
    yield from (f'{ROOT}/{f}' for f in git if f.endswith(('.jsx', '.js', '.py', '.html')))
    if os.path.isdir(SOC):
        for g in ('data/*.mjs', 'data/*.js', 'reels/*.jsx', 'posts/*.jsx', 'posts/*.js', 'posts/*.mjs', 'posts/*.py', 'engine/ghilaf.py', 'hub/template.html', 'hub/key.mjs', 'canvas/project/*.html'): yield from sorted(glob.glob(f'{SOC}/{g}'))

if __name__ == '__main__':
    R = rules(); n = k = 0
    for f in files():
        k += 1
        for i, l in enumerate(ours(open(f, encoding='utf-8').read(), f).split('\n'), 1):
            for p, bad, good in R:
                for m in p.finditer(l): n += 1; print(f"{os.path.relpath(f, ROOT if f.startswith(ROOT) else SOC)}:{i}  «{m.group(0)}» ← {good}  | …{l[max(0, m.start()-40):m.end()+35].strip()}…")
    print(f'{k} ملف، {len(R)} كلمة، {n} مشكلة'); sys.exit(1 if n else 0)
