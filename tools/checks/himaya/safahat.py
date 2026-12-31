# الصفحات: ملف نسخة فيه كود خبيث أو خربان، روابط متلاعب فيها، وأي سر منسي بالملفات. الموقع من dist، وبدون أي طلب برا الجهاز
import sys, os, re, json, mimetypes, subprocess
from playwright.sync_api import sync_playwright
R = sys.argv[1]; D = R + '/dist/'; B = 'https://adat-academy.github.io/'; bad = []; n = [0]; out = set()
def ok(t, x, more=''):
    n[0] += 1
    if not x: bad.append(t); print('  خطأ:', t, str(more)[:300])
def route(r):
    u = r.request.url
    if u.startswith(B):
        p = u[len(B):].split('?')[0].split('#')[0] or 'index.html'; f = D + p
        if os.path.isfile(f): return r.fulfill(status=200, body=open(f, 'rb').read(), headers={'content-type': (mimetypes.guess_type(f)[0] or 'text/plain') + '; charset=utf-8'})
        return r.fulfill(status=404, body='')
    out.add(re.sub(r'^(https?://[^/]+).*', r'\1', u)); r.abort()
X = '<img src=x onerror="window.__pwn=1"><script>window.__pwn=1</script>'; J = lambda v: json.dumps(v, ensure_ascii=False); P = 'habits-v2:'; T = '2026-12-30'
EVIL = {'my-habits:habits': [{'id': X, 'name': X, 'emoji': X, 'identity': X, 'place': X, 'stack': X, 'time': X, 'twoMin': X, 'reward': X, 'days': [0, 1, 2, 3, 4, 5, 6, 99, X], 'created': X}, {'name': 'أقرا', 'id': '1', 'stops': 5, 'days': None}, None, 7],
    'my-habits:bad': [{'id': '2', 'name': X, 'emoji': X, 'invisible': X, 'unattractive': X, 'difficult': X, 'instead': X, 'partner': X, 'started': X, 'slips': [{'d': T, 'feel': X, 'where': X, 'h': X}, None]}],
    'my-habits:checks': {'1': {T: True, X: True}, X: {T: True}}, 'my-habits:muhasaba': {T: {'good': X, 'less': X, 'fix': X}}, 'my-habits:weekly': {T: {'a': X}}, 'my-habits:program': {'start': T, 'done': {'1': T, X: X}, 'habit': X}, 'my-habits:certName': X,
    'index:firstHabit': X, 'index:goal': X, 'index:system': X, 'index:identityData': {'identity': X, 'outcome': X, 'process': X}, 'first-law:intention': {'action': X, 'time': X, 'location': X}, 'first-law:stacking': {'current': X, 'newAction': X}, 'first-law:habits': [{'id': 1, 'text': X, 'type': X}], 'first-law:invert': {'habit': X, 'cue': X, 'hide': X},
    'second-law:bundle': {'need': X, 'want': X}, 'second-law:invert': {'habit': X, 'c1': X, 'c2': X, 'c3': X}, 'second-law:swap': {'why': X, 'alt': X}, 'second-law:buddy': X, 'third-law:bigGoal': X, 'third-law:smallGoal': X, 'third-law:easy': {'habit': X, 'picks': [X], 'own': X}, 'third-law:invert': {'habit': X, 'devices': [X], 'own': X}, 'third-law:friction': {'good': X, 'bad': X},
    'fourth-law:reward': {'habit': X, 'gift': X}, 'fourth-law:contract': {'habit': X, 'partner': X, 'when': X}, 'fourth-law:invert': {'habit': X, 'kd': X, 'mins': X, 'times': X}, 'advanced-tactics:focus': X, 'review': {X: {'box': 1, 'due': T}, 'index:0': {'box': 0, 'due': T}, 'first-law:99': {'box': 0, 'due': T}, 'constructor:0': {'box': 0, 'due': T}}, 'syncMeta': {'key': 'EVIL-EVIL-EVIL-EVIL-EVIL'}}
for l in ('index', 'first-law', 'second-law', 'third-law', 'fourth-law', 'advanced-tactics'): EVIL['done:' + l] = True; EVIL[l + ':visited'] = [1, 2, 3, 4, 5, 6, 7]; EVIL[l + ':quiz'] = {'0': 99, X: 1}; EVIL[l + ':active'] = 99
F = lambda d: json.dumps({'app': 'habits-academy', 'exported': '2026-12-31T10:00:00Z', 'data': {P + k: J(v) for k, v in d.items()}})
PAGES = ['index.html', 'khitta.html', 'khitta.html#tark', 'my-habits.html#tab=today', 'my-habits.html#tab=plan', 'my-habits.html#tab=bad', 'my-habits.html#tab=review', 'my-habits.html#tab=program', 'summary.html', 'summary.html#tark', 'about.html', '404.html'] + [f'{p}.html#step-{s}' for p in ('intro', 'first-law', 'second-law', 'third-law', 'fourth-law', 'advanced-tactics') for s in (1, 3, 5, 6)]
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome')
    def new():
        c = b.new_context(viewport={'width': 390, 'height': 844}, service_workers='block', locale='ar-KW'); c.route('**/*', route); g = c.new_page(); g.er = []; g.on('pageerror', lambda e: g.er.append(str(e)[:200])); return g
    LS = lambda g: g.evaluate("()=>JSON.stringify(Object.keys(localStorage).filter(k=>!/vid$/.test(k)).sort().map(k=>[k,localStorage[k]]))")
    def imp(g, body, name='n.json'):
        g.goto(B + 'robots.txt'); g.goto(B + 'my-habits.html#tab=plan'); g.locator('button', has_text='نسخة احتياطية كملف').first.click(); g.wait_for_timeout(500)
        g.locator('input[type=file]').first.set_input_files({'name': name, 'mimeType': 'application/json', 'buffer': body if isinstance(body, bytes) else body.encode()}); g.wait_for_timeout(500)
    # 1: ملفات خربانة: ما يتغير شي من اللي عنده
    g = new(); g.goto(B + 'about.html'); g.evaluate("()=>{localStorage['habits-v2:index:firstHabit']='\"أقرا\"';localStorage['habits-v2:my-habits:habits']='[{\"id\":\"a\",\"name\":\"أقرا\",\"days\":[0,1,2,3,4,5,6],\"created\":\"2026-12-01\",\"remAsked\":true}]'}")
    g.goto(B + 'my-habits.html?i#tab=plan'); g.wait_for_timeout(700); was = LS(g)
    for name, body in [('فاضي', ''), ('مقصوص', F(EVIL)[:900]), ('صورة', b'\x89PNG\r\n\x1a\n' + bytes(range(256)) * 20), ('من موقع ثاني', '{"app":"x","data":{"a":1}}'), ('قائمة', '[1,2]'), ('بدون شي مفيد', F({'evil': 'x'})), ('HTML', '<script>window.__pwn=1</script>')]:
        imp(g, body); ok(f'ملف {name}: ما غيّر شي', LS(g) == was, LS(g)[:200]); ok(f'ملف {name}: قال له', re.search('ما قدرنا|مو نسخة|غلط|خربان', g.inner_text('body')))
    ok('ملفات خربانة: بدون أخطاء', not g.er, g.er); g.context.close()
    # 2: ملف فيه كود بكل خانة: ما يشتغل بأي صفحة، وما يغيّر كود الحفظ
    g = new(); imp(g, F(EVIL)); btn = g.locator('button:visible', has_text=re.compile('رجّعها|رجّع|بدّل')); ok('يسأل قبل ما يبدل', btn.count() > 0)
    if btn.count(): btn.last.click(); g.wait_for_timeout(1500)
    ok('انقرا', 'my-habits:habits' in LS(g)); ok('كود الحفظ ما انكتب', 'syncMeta' not in LS(g))
    for u in PAGES:
        g.er.clear(); g.goto(B + u.replace('#', '?x' + str(n[0]) + '#')); g.wait_for_timeout(450)
        ok(f'{u}: الكود ما اشتغل', not g.evaluate('()=>window.__pwn')); ok(f'{u}: تفتح بدون أخطاء', not g.er and len(g.inner_text('body')) > 80, g.er)
    g.context.close()
    # 3: روابط متلاعب فيها
    g = new()
    for u in ['?f=<script>window.__pwn=1</script>', '?f=' + 'a' * 500, 'my-habits.html#new=%3Cimg%20src=x%20onerror=window.__pwn=1%3E', 'my-habits.html#tab=<img src=x onerror=window.__pwn=1>', 'my-habits.html#sync=EVIL', 'intro.html#step-<svg onload=window.__pwn=1>', 'intro.html#step-9999', 'khitta.html?habit=<img src=x onerror=window.__pwn=1>', 'summary.html#javascript:window.__pwn=1']:
        g.er.clear(); g.goto(B + 'robots.txt'); g.goto(B + u); g.wait_for_timeout(500); ok(f'رابط {u[:40]}', not g.evaluate('()=>window.__pwn') and not g.er, g.er)
    ok('رابط ما يربط الجهاز بكود بروحه', 'syncMeta' not in LS(g)); g.context.close()
    # 3ب: رابط «افتحه بالمتصفح» متلاعب فيه: يمر على نفس الفحص، والصفحات ما تبيّض
    import base64
    nq = lambda d: base64.urlsafe_b64encode(json.dumps(d).encode()).decode().rstrip('=')
    for t, d in [('عادات خربانة', {'my-habits:habits': '[null]', 'my-habits:bad': '[null]'}), ('كود بكل خانة', {k: J(v) for k, v in EVIL.items() if k in ('my-habits:habits', 'my-habits:bad', 'my-habits:checks', 'index:firstHabit', 'syncMeta')}), ('أشكال غلط', {'my-habits:checks': '5', 'my-habits:muhasaba': '[1]', 'my-habits:habits': '{"a":1}', '../x': '1'})]:
        g = new(); g.goto(B + 'robots.txt'); g.goto(B + 'index.html#nq=' + nq(d)); g.wait_for_timeout(700); y = g.locator('button', has_text='إي، انقله'); ok(f'رابط النقل ({t}): يسأل', y.count() == 1)
        if y.count(): y.click(); g.wait_for_timeout(1200)
        for u in ('index.html', 'my-habits.html', 'my-habits.html#tab=bad', 'summary.html'): g.goto(B + 'robots.txt'); g.goto(B + u); g.wait_for_timeout(600); ok(f'رابط النقل ({t}): {u} تفتح', len(g.inner_text('#root')) > 80 and 'ما انفتحت عدل' not in g.inner_text('body') and not g.evaluate('()=>window.__pwn') and not g.er, g.er)
        ok(f'رابط النقل ({t}): ما كتب كود الحفظ', 'syncMeta' not in LS(g)); g.context.close()
    g = new(); g.goto(B + 'robots.txt'); g.goto(B + 'index.html#nq=' + nq({'index:firstHabit': '"أقرا"', 'done:index': 'true'})); g.wait_for_timeout(700); g.locator('button', has_text='إي، انقله').click(); g.wait_for_timeout(900); ok('النقل السليم يوصل', 'أقرا' in LS(g) and 'done:index' in LS(g), LS(g)); g.context.close()
    # لو انكسرت صفحة لأي سبب: رسالة وزر، مو بياض
    g = new(); g.goto(B + 'robots.txt'); g.evaluate("()=>{localStorage['habits-v2:my-habits:habits']='[null]'}"); g.goto(B + 'my-habits.html'); g.wait_for_timeout(1500); ok('بدل البياض رسالة', len(g.inner_text('#root')) > 30, g.inner_text('#root')); g.context.close()
    # 4: الموقع ما يكلم إلا اللي نعرفهم
    ALLOW = {'https://walixuktutraviixqmdp.supabase.co', 'https://fonts.googleapis.com', 'https://fonts.gstatic.com', 'https://cdnjs.cloudflare.com', 'https://formspree.io'}
    ok('الطلبات بس لمواقع معروفة', out <= ALLOW, out - ALLOW); b.close()
# 5: كل صفحة فيها قفل المتصفح (CSP)
for f in sorted(os.listdir(D)):
    if f.endswith('.html'): s = open(D + f, encoding='utf8').read(); m = re.search(r'Content-Security-Policy" content="([^"]+)', s); ok(f'CSP: {f}', m and "default-src" in m[1] and 'unsafe-eval' not in m[1])
# 6: أسرار وأسماء منسية
SEC = re.compile(r'service_role|sb_secret_[\w]+|sk-[A-Za-z0-9]{20}|gh[pousr]_[A-Za-z0-9]{20}|github_pat_|eyJ[A-Za-z0-9_-]{20,}\.eyJ|-----BEGIN [A-Z ]*PRIVATE|AKIA[0-9A-Z]{16}|[\w.+-]+@(?:gmail|hotmail|outlook|icloud|yahoo)\.\w+')
fs = [R + '/' + x for x in subprocess.run(['git', '-C', R, 'ls-files', '-co', '--exclude-standard'], capture_output=True, text=True).stdout.split('\n') if x] + [D + x for x in os.listdir(D)]
hit = [(f.replace(R, ''), m.group(0)[:12]) for f in fs if os.path.isfile(f) and os.path.getsize(f) < 3e6 and not f.endswith(('package-lock.json', '.png', '.jpg', '.webp')) and 'himaya' not in f for m in [SEC.search(open(f, encoding='utf8', errors='ignore').read())] if m]
ok('ولا سر ولا إيميل بالملفات', not hit, hit)
print(f'الصفحات: {n[0] - len(bad)} من {n[0]}'); sys.exit(1 if bad else 0)
