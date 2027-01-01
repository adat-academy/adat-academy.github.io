# بطاقة الدروس: مربع الرئيسية، ونهاية الخطة (يبني ويترك)، وعاداتي. وعدد الضغطات لين أول عادة
import json, os, mimetypes, sys
from playwright.sync_api import sync_playwright
D = os.environ.get('DIST', '@REPO@/dist/').rstrip('/') + '/'; B = 'https://adat-academy.github.io/'; N = 'habits-v2:'
bad = 0
def ok(t, c, x=''):
    global bad; bad += not c; print(('ok   ' if c else 'ERR  ') + t, '' if c else x)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome')
    def new(seed={}, w=390, h=844, dark=False):
        c = b.new_context(viewport={'width': w, 'height': h}, service_workers='block', locale='ar-KW', reduced_motion='reduce')
        def r(x):
            u = x.request.url
            if u.startswith(B):
                f = D + (u[len(B):].split('?')[0].split('#')[0] or 'index.html')
                return x.fulfill(status=200, body=open(f, 'rb').read(), headers={'content-type': (mimetypes.guess_type(f)[0] or 'text/plain') + '; charset=utf-8'}) if os.path.isfile(f) else x.fulfill(status=404, body='')
            x.abort()
        c.route('**/*', r); g = c.new_page(); g.err = []; g.on('pageerror', lambda e: g.err.append(str(e)[:120])); g.set_default_timeout(6000)
        g.goto(B + 'robots.txt'); g.evaluate('d=>{for(const k in d)localStorage.setItem("habits-v2:"+k,JSON.stringify(d[k]))}', {**seed, **({'theme': 'dark'} if dark else {})}); return g
    def go(g, u): g.goto(B + 'robots.txt'); g.goto(B + u); g.wait_for_timeout(600)
    ls = lambda g: json.loads(g.evaluate('JSON.stringify(localStorage)'))
    get = lambda g, k: json.loads(ls(g).get(N + k, 'null'))
    card = lambda g: g.locator('.les-card')
    def build(g, full=True):
        n = 0
        for t in ['أقرا كل يوم', None]:
            if t: g.locator('.lx-chips button', has_text=t).first.click(); n += 1; g.wait_for_timeout(700)
        g.locator('.lx-chips').nth(0).locator('button').first.click(); g.wait_for_timeout(100); g.locator('.lx-chips').nth(1).locator('button').first.click(); n += 2; g.wait_for_timeout(800)
        if full:
            for _ in range(3): g.locator('.lx-chips button').first.click(); n += 1; g.wait_for_timeout(800)
        return n
    def quit_(g):
        n = 0
        for _ in range(5): g.locator('.lx-chips button').first.click(); n += 1; g.wait_for_timeout(800)
        return n
    # 1) الرئيسية
    for w, h in ((390, 844), (1280, 900)):
        g = new(w=w, h=h); go(g, 'index.html'); a = g.locator('header .hm-learn:visible'); q = g.locator('header .hm-go:visible')
        x, y = a.bounding_box(), q.first.bounding_box()
        ok(f'الرئيسية {w}: نفس عرض الزرين', abs(x['width'] - y['width']) < 1 and x['height'] >= 44, (x, y)); ok(f'الرئيسية {w}: النص والرابط', a.inner_text().split('\n') == ['أتعلّم من البداية', '6 دروس قصيرة، ومع كل درس تمرين'] and a.get_attribute('href') == 'intro.html', a.inner_text())
        ok(f'الرئيسية {w}: زرين ورابط بس', g.locator('header.hm-rise:visible a').count() == 3)
    # 2) يبني: الضغطات، والبطاقة ما تاخذ مكان التسجيل
    g = new(); go(g, 'index.html'); g.locator('.hm-go:visible').first.click(); g.wait_for_timeout(700); n = 1 + build(g, False); g.locator('.kh-now button').click(); n += 1; g.wait_for_timeout(300)
    ok('يبني: 5 ضغطات لين أول عادة', n == 5 and len(get(g, 'my-habits:habits') or []) == 1, n)
    ok('عاداتي: البطاقة ما تطلع قبل التذكير', card(g).count() == 0); g.wait_for_timeout(900)
    ok('عاداتي: التذكير أول وبروحه', g.locator('#rp-t').count() == 1 and card(g).count() == 0); g.get_by_role('button', name='لا، مو الحين').click(); g.wait_for_timeout(700)
    ok('عاداتي: البطاقة بعد التذكير، وحدة بس', g.locator('#rp-t').count() == 0 and card(g).count() == 1 and 'ابدأ أول درس' in card(g).inner_text() and 'وأجوبتك بتلقاها جاهزة هناك' in card(g).inner_text())
    go(g, 'my-habits.html'); ok('عاداتي: تتم لين يسكرها، وبكلام البناء', card(g).count() == 1 and 'تبي تثبت عليها؟' in card(g).inner_text() and 'شلون ما توقف بعد أسبوع.' in card(g).inner_text()); ok('تقليل الحركة: أيقونة العادة طالعة وما تتحرك', g.locator('.hc-emoji').first.is_visible() and g.locator('.hc-emoji').first.evaluate('e=>getComputedStyle(e).animationName') == 'none'); k0 = ls(g); g.locator('.les-x').click(); g.wait_for_timeout(200); ok('عاداتي: تتسكر', card(g).count() == 0); go(g, 'my-habits.html'); ok('عاداتي: ما ترجع', card(g).count() == 0)
    k1 = ls(g); ok('عاداتي: التسكير يزيد خانة وحدة بس', [k for k in k1 if k1[k] != k0.get(k) and k != N + 'syncMeta'] == [N + 'my-habits:lessonsOff'], [k for k in k1 if k1[k] != k0.get(k)]); ok('بدون أخطاء', not g.err, g.err)
    # 3) يبني وما سجّل: يضغط الدرس وأجوبته توصل
    g = new(); go(g, 'khitta.html'); build(g); r = g.locator('.kh-act > .lx-btn').first.bounding_box(); c = card(g).bounding_box()
    ok('نهاية الخطة: البطاقة تحت زر التسجيل على طول', 0 < c['y'] - r['y'] - r['height'] < 30, (r, c)); ok('نهاية الخطة: الكلام', card(g).inner_text().strip().startswith('خطتك جاهزة. تبي تثبت عليها؟') and 'ليش هالأسئلة' not in g.locator('.kh').inner_text())
    card(g).locator('a').click(); g.wait_for_timeout(900); ok('يروح لأول درس', g.url.endswith('/intro.html'), g.url); ok('أجوبته بالدروس، والعادة ما تسجلت', (get(g, 'first-law:intention') or {}).get('action') == 'أقرا كل يوم' and get(g, 'third-law:smallGoal') and get(g, 'fourth-law:reward')['gift'] and not get(g, 'my-habits:habits'))
    go(g, 'khitta.html'); ok('يرجع ويلقى خطته، والزر صار كمّل الدرس', 'كمّل الدرس' in card(g).inner_text() and g.locator('.kh-plan').count() == 1); g.locator('.kh-act > .lx-btn').first.click(); g.wait_for_timeout(700); ok('ويسجلها عادي', len(get(g, 'my-habits:habits') or []) == 1); ok('بدا الدروس: ما تطلع له بعاداتي', (g.wait_for_timeout(700), g.get_by_role('button', name='لا، مو الحين').click(), g.wait_for_timeout(500), card(g).count())[-1] == 0)
    # 4) يترك
    g = new(); go(g, 'index.html'); g.locator('.hm-go:visible').nth(1).click(); g.wait_for_timeout(700); n = 1 + quit_(g); ok('يترك: كلام البطاقة بنهاية الخطة', 'خطتك جاهزة. تبي تكمّل عليها؟' in card(g).inner_text() and '6 دروس قصيرة تعلّمك شلون ما ترجع لها.' in card(g).inner_text()); ok('يترك: البطاقة بنهاية الخطة', 'ابدأ أول درس' in card(g).inner_text() and 'جاهزة هناك' in card(g).inner_text())
    g.locator('.kh-act > .lx-btn').first.click(); n += 1; g.wait_for_timeout(300); ok('يترك: 7 ضغطات بكل الأسئلة', n == 7 and len(get(g, 'my-habits:bad') or []) == 1, n); ok('يترك: أجوبته بالدروس', (get(g, 'first-law:invert') or {}).get('hide') and (get(g, 'second-law:invert') or {}).get('c1') and (get(g, 'third-law:invert') or {}).get('devices') and (get(g, 'second-law:swap') or {}).get('alt'))
    g.wait_for_timeout(900); ok('يترك: التذكير أول', g.locator('#rp-t').count() == 1 and card(g).count() == 0); g.get_by_role('button', name='لا، مو الحين').click(); g.wait_for_timeout(500); ok('يترك: البطاقة بعده، وبكلام الترك', card(g).count() == 1 and 'خطتك جاهزة. تبي تكمّل عليها؟' in card(g).inner_text() and '6 دروس قصيرة تعلّمك شلون ما ترجع لها.' in card(g).inner_text() and 'جاهزة هناك' in card(g).inner_text()); ok('بدون أخطاء', not g.err, g.err)
    # 5) اللي عنده بالدروس عادة ثانية: ما نقول له أجوبتك جاهزة
    for seed, u, f in (({'first-law:intention': {'action': 'أمشي', 'time': '', 'location': ''}, 'my-habits:habits': [{'id': 'a', 'name': 'أمشي', 'days': [0]}]}, 'khitta.html', build), ({'first-law:invert': {'habit': 'أدخن', 'cue': '', 'hide': 'س'}, 'khitta:quit': {'habit': '', 'hide': '', 'lose': '', 'hard': '', 'swap': ''}}, 'khitta.html#tark', quit_)):
        g = new(seed); go(g, u); k0 = ls(g); f(g); ok(f'{u}: عادة ثانية بالدروس، بدون جملة الأجوبة', card(g).count() == 1 and 'جاهزة هناك' not in card(g).inner_text()); card(g).locator('a').click(); g.wait_for_timeout(600); k1 = ls(g); ok('وأجوبته القديمة ما تغيرت', all(k1.get(k) == v for k, v in k0.items() if 'law:' in k))
    # 6) وين يكمل
    H = [{'id': 'a', 'name': 'أقرا', 'days': [0, 1, 2, 3, 4, 5, 6], 'created': '2026-12-01', 'remAsked': True}]; P5 = {'habit': 'أقرا كل يوم', 'me': '', 'time': '8 بالليل', 'place': '', 'stack': '', 'tiny': '', 'gift': ''}
    for t, s, href in (('بنص المقدمة', {'index:active': 3, 'index:visited': [1, 2, 3]}, 'intro.html'), ('خلص اثنين وبنص الثاني', {'done:index': True, 'done:first-law': True, 'second-law:active': 4, 'second-law:visited': [1, 2, 3, 4]}, 'second-law.html'), ('دخل من القانون الأول', {'first-law:active': 2, 'first-law:visited': [1, 2]}, 'first-law.html'), ('خلص المقدمة بس', {'done:index': True}, 'first-law.html')):
        g = new({**s, 'my-habits:habits': H, 'khitta:draft': P5, 'khitta:q': 5}); go(g, 'khitta.html'); a = card(g).locator('a'); ok(f'كمّل الدرس: {t}', 'كمّل الدرس' in a.inner_text() and a.get_attribute('href') == href, a.get_attribute('href')); go(g, 'my-habits.html'); ok('  وعاداتي بدون بطاقة', card(g).count() == 0)
    g = new({**{f'done:{x}': True for x in ('index', 'first-law', 'second-law', 'third-law', 'fourth-law', 'advanced-tactics')}, 'my-habits:habits': H, 'khitta:draft': P5, 'khitta:q': 5}); go(g, 'khitta.html'); ok('خلص الدورة: ما تطلع', card(g).count() == 0)
    b.close()
print('بطاقة الدروس:', 'كلها تمام' if not bad else f'{bad} مشكلة'); sys.exit(bool(bad))
