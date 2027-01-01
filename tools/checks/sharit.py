# شريط «عندك خطة ما سجلتها»: الرئيسية وعاداتي، الطريقين، والتسكير، والاسم الطويل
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
    bar = lambda g: g.locator('.pl-strip:visible'); txt = lambda g: bar(g).locator('p').inner_text().replace('\u2068', '').replace('\u2069', '').replace('\n', ' ').strip()
    chip = lambda g, n: [(g.locator('.lx-chips button').first.click(), g.wait_for_timeout(750)) for _ in range(n)]
    DR = {'habit': 'أقرا كل يوم', 'me': '', 'time': '8 بالليل', 'place': 'الصالة', 'stack': '', 'tiny': '', 'gift': ''}; QT = {'habit': 'أطلب مطعم كل يوم', 'hide': 'أمسح التطبيق', 'lose': '', 'hard': '', 'swap': ''}
    H = lambda n: [{'id': 'a', 'name': n, 'days': [0, 1, 2, 3, 4, 5, 6], 'created': '2026-12-01', 'remAsked': True}]; BD = lambda n: [{'id': 'b', 'name': n, 'started': '2026-12-01', 'slips': []}]
    G = {'khitta:draft': DR, 'khitta:q': 5}; Q = {'khitta:quit': QT, 'khitta:qq': 5}
    # 1) الطريقين من أولهم لآخرهم: يسوي الخطة، يطلع، يرجع، يكمّل، يسجّل
    for t, i, name, key, hsh in (('يبني', 0, 'أقرا كل يوم', 'my-habits:habits', ''), ('يترك', 1, 'أسهر على التلفون', 'my-habits:bad', '#tark')):
        g = new(); go(g, 'index.html'); ok(f'{t}: زاير يديد ما يطلع له شي', bar(g).count() == 0); go(g, 'my-habits.html'); ok(f'{t}: ولا بعاداتي', bar(g).count() == 0); go(g, 'index.html')
        g.locator('.hm-go:visible').nth(i).click(); g.wait_for_timeout(600); g.locator('.lx-chips button', has_text=name).first.click(); g.wait_for_timeout(750)
        go(g, 'index.html'); ok(f'{t}: طلع بنص الأسئلة', bar(g).count() == 1); bar(g).locator('a').click(); g.wait_for_timeout(600); ok(f'{t}: رجع للسؤال الثاني مو الأول', g.locator('.kh-modes').count() == 0 and g.locator('.kh-q').count() == 1)
        if i == 0: g.locator('.lx-chips').nth(0).locator('button').first.click(); g.locator('.lx-chips').nth(1).locator('button').first.click(); g.wait_for_timeout(750); chip(g, 3)
        else: chip(g, 4)
        ok(f'{t}: وصل للخطة', g.locator('.kh-plan').count() == 1); plan0 = g.locator('.kh-plan').inner_text()
        go(g, 'index.html'); k0 = ls(g); ok(f'{t}: الكلام بالرئيسية', txt(g) == f'عندك خطة ما سجلتها: {name}' and bar(g).locator('a').inner_text() == 'كمّلها', txt(g))
        y, hero = bar(g).bounding_box(), g.locator('header.hm-rise:visible').bounding_box(); ok(f'{t}: فوق المربع البنفسجي وبرا منه', y['y'] + y['height'] <= hero['y'], (y, hero))
        go(g, 'my-habits.html#tab=today'); e = g.get_by_text('ما عندك عادات للحين').bounding_box(); y = bar(g).bounding_box(); ok(f'{t}: بعاداتي فوق «ما عندك عادات»', bar(g).count() == 1 and y['y'] + y['height'] < e['y'] and txt(g).endswith(name), (y, e))
        go(g, 'my-habits.html#tab=bad'); ok(f'{t}: وبصفحة «أتركها»', bar(g).count() == 1); go(g, 'my-habits.html#tab=program'); ok(f'{t}: مو بباجي الصفحات', bar(g).count() == 0)
        k1 = ls(g); ok(f'{t}: العرض ما يكتب شي بالخطة', all(k1.get(k) == k0[k] for k in k0 if 'khitta' in k or 'my-habits' in k))
        go(g, 'my-habits.html#tab=today'); bar(g).locator('a').click(); g.wait_for_timeout(700); ok(f'{t}: «كمّلها» توديه لخطته مثل ما تركها', g.url.endswith('khitta.html' + hsh) and g.locator('.kh-plan').count() == 1 and g.locator('.kh-plan').inner_text() == plan0, g.url)
        g.locator('.kh-act > .lx-btn').first.click(); g.wait_for_timeout(1200); ok(f'{t}: تسجلت، والتذكير بروحه', len(get(g, key) or []) == 1 and g.locator('#rp-t').count() == 1 and bar(g).count() == 0)
        g.get_by_role('button', name='لا، مو الحين').click(); g.wait_for_timeout(600); ok(f'{t}: بعد التسجيل يختفي، وبطاقة الدروس بروحها', bar(g).count() == 0 and card(g).count() == 1); go(g, 'index.html'); ok(f'{t}: ويختفي من الرئيسية', bar(g).count() == 0); ok(f'{t}: ولا خانة زيادة', N + 'khitta:off' not in ls(g)); ok(f'{t}: بدون أخطاء', not g.err, g.err)
    # 2) يسكره: ما يرجع حق نفس الخطة، ويرجع حق خطة ثانية
    g = new(G); go(g, 'index.html'); k0 = ls(g); bar(g).locator('button').click(); g.wait_for_timeout(200); k1 = ls(g); ok('التسكير يخفيه، ويزيد خانة وحدة بس', bar(g).count() == 0 and [k for k in k1 if k1[k] != k0.get(k) and k != N + 'syncMeta'] == [N + 'khitta:off'])
    for u in ('index.html', 'my-habits.html'): go(g, u); ok(f'ما يرجع: {u}', bar(g).count() == 0)
    go(g, 'khitta.html'); ok('وخطته محفوظة', g.locator('.kh-plan').count() == 1); g.get_by_role('button', name='ابدأ خطة من يديد').click(); g.wait_for_timeout(300); g.locator('.lx-chips button', has_text='أمشي كل يوم').click(); g.wait_for_timeout(700); go(g, 'index.html'); ok('خطة ثانية يطلع لها', txt(g).endswith('أمشي كل يوم'))
    # 3) نفس العادة مسجلة، أو الدروس عبتها بروحها
    for t, seed, n in (('نفس العادة مسجلة', {**G, 'my-habits:habits': H(' أقرا كل يوم ')}, 0), ('الكتابة القديمة', {'khitta:draft': {**DR, 'habit': 'أنام أبكر'}, 'khitta:q': 5, 'my-habits:habits': H('أنام مبجر')}, 0), ('يترك ومسجلة', {**Q, 'my-habits:bad': BD('أطلب مطعم كل يوم')}, 0), ('عنده عادة ثانية', {**G, 'my-habits:habits': H('أمشي')}, 1), ('عنده دروس وما عنده عادة', {**G, 'done:index': True}, 1),
                       ('كتب نص كلمة بأول سؤال', {'khitta:draft': {**DR, 'habit': 'أق', 'time': '', 'place': ''}, 'khitta:q': 0}, 0), ('رجع لأول سؤال وأجوبته موجودة', {'khitta:draft': DR, 'khitta:q': 0}, 1), ('بيانات خربانة', {'khitta:draft': 5, 'khitta:quit': {'habit': {'a': 1}}, 'khitta:off': 'x', 'khitta:q': 'z'}, 0)):
        g = new(seed)
        for u in ('index.html', 'my-habits.html#tab=today'): go(g, u); ok(f'{t}: {u[:9]}', bar(g).count() == n and not g.err, (bar(g).count(), g.err))
    g = new({'done:index': True, 'first-law:intention': {'action': 'أقرا كل يوم', 'time': '8 بالليل', 'location': 'الصالة'}}); go(g, 'khitta.html'); go(g, 'index.html'); ok('فتح الصفحة بس، والدروس عبتها: ما يطلع', bar(g).count() == 0)
    go(g, 'my-habits.html'); ok('وبعاداتي خطته بالدروس مثل ما كانت', bar(g).count() == 0 and g.get_by_text('من خطتك بالقانون الأول').count() == 1)
    g = new({**G, 'first-law:intention': {'action': 'أقرا كل يوم', 'time': '8 بالليل', 'location': ''}}); go(g, 'my-habits.html'); ok('نفس العادة ما تنعرض مرتين', bar(g).count() == 1 and g.get_by_text('من خطتك بالقانون الأول').count() == 0)
    # 4) خطتين: وحدة بس كل مرة. وما يطلع وياه شي
    g = new({**G, **Q, 'my-habits:habits': H('أمشي')}); go(g, 'index.html'); ok('خطتين: شريط واحد', bar(g).count() == 1 and txt(g).endswith('أقرا كل يوم')); go(g, 'my-habits.html#tab=bad'); ok('«أتركها»: اللي يتركها أول', txt(g).endswith('أطلب مطعم كل يوم'))
    go(g, 'my-habits.html#tab=today'); ok('بطاقة الدروس تنطره', bar(g).count() == 1 and card(g).count() == 0); bar(g).locator('button').click(); g.wait_for_timeout(300); ok('وتطلع بعد ما يسكره', bar(g).count() == 0 and card(g).count() == 1)
    g = new(G); go(g, 'my-habits.html'); g.evaluate('localStorage.setItem("habits-v2:my-habits:remOnce","false")'); g.get_by_role('button', name='أو اكتبها بنفسك').click(); g.wait_for_timeout(400); ok('يضيف بإيده: النافذة فوقه بدون أخطاء', not g.err)
    # 5) اسم طويل وكود: نص بس، وما يطلع برا
    for w in (320, 360, 390, 768, 1280):
        for nm in ('ا' * 60, 'أقرا كتاب عن العادات كل يوم بعد صلاة الفجر وقبل لا أطلع من البيت', '<img src=x onerror=alert(1)><b>x</b>'):
            g = new({'khitta:draft': {**DR, 'habit': nm}, 'khitta:q': 5}, w=w)
            for u in ('index.html', 'my-habits.html'):
                go(g, u); x = bar(g).bounding_box(); a = bar(g).locator('a').bounding_box(); c = bar(g).locator('button').bounding_box()
                ok(f'{w} {u[:5]} {nm[:6]}', g.evaluate('document.documentElement.scrollWidth<=innerWidth') and x['x'] >= 0 and x['x'] + x['width'] <= w and x['height'] < 105 and a['height'] >= 44 and c['width'] >= 44 and c['x'] >= x['x'] and bar(g).locator('img, b b').count() == 0 and txt(g).endswith(nm), (x, txt(g)))
    # 6) الزرين الكبار يتمون بأول شاشة ويا الشريط
    for w, h in ((360, 640), (390, 664), (390, 844), (1280, 720)):
        g = new(G, w=w, h=h); go(g, 'index.html'); z = g.locator('.hm-go:visible').nth(1).bounding_box(); ok(f'أول شاشة {w}x{h}: الزرين مبينين', z['y'] + z['height'] <= h, z)
    # 7) يسجل ويرجع بزر الرجوع: ما يلقاه معلق
    g = new(G); go(g, 'index.html'); bar(g).locator('a').click(); g.wait_for_timeout(600); g.locator('.kh-act > .lx-btn').first.click(); g.wait_for_timeout(900); g.go_back(); g.wait_for_timeout(400); g.go_back(); g.wait_for_timeout(600); ok('زر الرجوع للرئيسية: اختفى', 'index' in g.url and bar(g).count() == 0, g.url)
    b.close()
print('شريط الخطة:', 'كلها تمام' if not bad else f'{bad} مشكلة'); sys.exit(bool(bad))
