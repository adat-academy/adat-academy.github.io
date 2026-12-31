# جهازين بنفس الكود، وتبويبين، وبدون نت. السيرفر وهمي بالذاكرة. وبعدها التذكير من الثلاث طرق
import sys, os, json, time, datetime, mimetypes, re
from playwright.sync_api import sync_playwright
D = '@REPO@/dist/'; B = 'https://adat-academy.github.io/'; DB = {}; EXT = []; NET = [True]; bad = []; n = [0]; P = 'habits-v2:'
def ok(t, x, m=''):
    n[0] += 1
    if not x: bad.append(t); print('ERR', t, str(m)[:300])
iso = lambda t: datetime.datetime.fromtimestamp(t, datetime.timezone.utc).isoformat()
def route(r):
    u = r.request.url; H = {'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'content-type': 'application/json'}
    if u.startswith(B):
        p = u[len(B):].split('?')[0].split('#')[0] or 'index.html'; f = D + p
        return r.fulfill(status=200, body=open(f, 'rb').read(), headers={'content-type': (mimetypes.guess_type(f)[0] or 'text/plain') + '; charset=utf-8'}) if os.path.isfile(f) else r.fulfill(status=404, body='')
    if '/rpc/' in u:
        if r.request.method == 'OPTIONS': return r.fulfill(status=200, headers=H, body='')
        if not NET[0]: return r.abort()
        fn = u.split('/rpc/')[1]; b = json.loads(r.request.post_data or '{}')
        if fn == 'sync_save': t = time.time(); DB[b['p_key']] = (b['p_data'], t); return r.fulfill(status=200, headers=H, body=json.dumps(iso(t)))
        if fn == 'sync_load': x = DB.get(b['p_key']); return r.fulfill(status=200, headers=H, body=json.dumps([{'data': x[0], 'updated_at': iso(x[1])}] if x else []))
        if fn == 'sync_delete': DB.pop(b['p_key'], None)
        return r.fulfill(status=204, headers=H, body='')
    EXT.append(u); r.abort()
T = datetime.date.today(); d = lambda k: str(T - datetime.timedelta(days=k)); ALL = [0, 1, 2, 3, 4, 5, 6]
SEED = {'my-habits:habits': [{'id': i, 'name': nm, 'emoji': '📖', 'days': ALL, 'created': d(5), 'remAsked': True} for i, nm in (('a', 'أقرا'), ('b', 'أمشي'), ('c', 'أستغفر'))], 'my-habits:checks': {'a': {d(1): True}}}
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome')
    def dev(seed=None, ua=None):
        c = b.new_context(viewport={'width': 390, 'height': 844}, service_workers='block', locale='ar-KW', timezone_id='Asia/Kuwait', accept_downloads=True, **({'user_agent': ua} if ua else {})); c.route('**/*', route); g = c.new_page(); g.er = []; g.on('pageerror', lambda e: g.er.append(str(e)[:200]))
        g.goto(B + 'robots.txt'); g.evaluate("s=>{for(const k in s)localStorage.setItem('habits-v2:'+k,JSON.stringify(s[k]))}", seed or {}); return g
    get = lambda g, k: json.loads(g.evaluate("k=>localStorage.getItem('habits-v2:'+k)", k) or 'null')
    chk = lambda g: {k: sorted(v) for k, v in (get(g, 'my-habits:checks') or {}).items() if v}
    tick = lambda g, nm: g.locator(f'button[aria-label^="سجّل {nm}"]').first.click()
    sync = lambda g: g.locator('#sync')
    # 1: بدون نت: ما يعطيه كود
    A = dev(SEED); A.goto(B + 'my-habits.html#tab=plan'); A.locator('button', has_text='احفظ عاداتي بكود').first.click(); A.wait_for_timeout(300)
    save = A.get_by_role('button', name=re.compile('^احفظ عادات')).last; NET[0] = False; save.click(); A.wait_for_timeout(1500)
    ok('بدون نت: ما طلع كود', not get(A, 'syncMeta') and not re.search(r'([A-Z2-9]{4}-){4}', A.inner_text('body'))); ok('بدون نت: قال له', 'ما انحفظت' in A.inner_text('body'))
    NET[0] = True; save.click(); A.wait_for_timeout(1800); code = (get(A, 'syncMeta') or {}).get('key', ''); ok('بالنت: طلع الكود وانحفظ', len(code) == 24 and len(DB) == 1, code); ok('الكود بسطر واحد', code in A.inner_text('body'))
    ok('السيرفر ما يشوف الكود ولا العادات', code not in json.dumps(list(DB)) and 'أقرا' not in json.dumps([x[0] for x in DB.values()], ensure_ascii=False))
    # 2: جهاز يديد فاضي يرجع عاداته
    N = dev(); N.goto(B + 'my-habits.html'); N.wait_for_timeout(700); N.locator('button', has_text='رجّعها').first.click(); N.wait_for_timeout(700)
    N.locator('#sync input').first.fill(code.lower().replace('-', ' ')); N.locator('#sync input').first.press('Enter'); N.wait_for_timeout(400); (N.locator('#sync button', has_text=re.compile('^(اربط|رجّع|إي)')).last.click(timeout=2000) if N.locator('#sync button', has_text=re.compile('^(اربط|رجّع|إي)')).count() and not get(N, 'syncMeta') else None); N.wait_for_timeout(2500)
    ok('الجهاز اليديد رجعت عاداته', len(get(N, 'my-habits:habits') or []) == 3, N.url)
    # 3: الاثنين مفتوحين، وكل واحد يسجل شي
    for g in (A, N): g.goto(B + 'robots.txt'); g.goto(B + 'my-habits.html#tab=today'); g.wait_for_timeout(1500)
    tick(N, 'أقرا'); N.wait_for_timeout(2500); tick(A, 'أمشي'); A.wait_for_timeout(2800); N.goto(B + 'robots.txt'); N.goto(B + 'my-habits.html#tab=today'); N.wait_for_timeout(2500)
    want = {'a': [d(1), d(0)], 'b': [d(0)]}; ok('الأول عنده الاثنين', chk(A) == want, chk(A)); ok('الثاني عنده الاثنين', chk(N) == want, chk(N)); ok('الشاشة نفسها تحدثت', A.locator('button[aria-pressed=true][aria-label*="أقرا"]').count() > 0)
    # 4: بدون نت يسجل، وبعدها يرجع النت
    NET[0] = False; tick(N, 'أستغفر'); N.wait_for_timeout(1800); NET[0] = True; N.evaluate("()=>dispatchEvent(new Event('online'))"); N.wait_for_timeout(2500); A.goto(B + 'robots.txt'); A.goto(B + 'my-habits.html#tab=today'); A.wait_for_timeout(2500); ok('اللي انسجل بدون نت وصل', 'c' in chk(A), chk(A))
    # 5: تبويبين بنفس الجهاز
    A2 = A.context.new_page(); A2.goto(B + 'my-habits.html#tab=today'); A2.wait_for_timeout(1200); A2.locator('button[aria-label^="شيل تسجيل أمشي"]').first.click(); A2.wait_for_timeout(900); ok('التبويب الثاني تحدث', A.locator('button[aria-label^="سجّل أمشي"]').count() > 0); A.wait_for_timeout(2500)
    # 5ب: الاثنين يسجلون بنفس اللحظة: ولا وحدة تضيع
    A2.close(); N.goto(B + 'robots.txt'); N.goto(B + 'my-habits.html#tab=today'); N.wait_for_timeout(2500); one, two = chk(A), chk(N); ok('متفقين قبل اللحظة', one == two, (one, two))
    J1 = "()=>document.querySelector('button[aria-label^=\"سجّل أمشي\"]').click()"; J2 = "()=>document.querySelector('button[aria-label^=\"شيل تسجيل أستغفر\"]').click()"
    A.evaluate(J1); N.evaluate(J2); A.wait_for_timeout(9000); [g.evaluate("()=>dispatchEvent(new Event('online'))") for g in (N, A)]; A.wait_for_timeout(16000); [g.evaluate("()=>dispatchEvent(new Event('online'))") for g in (N, A)]; A.wait_for_timeout(3000); x, y = chk(A), chk(N); ok('بنفس اللحظة: الاثنين وصلوا', x == y and 'b' in x and 'c' not in x, (x, y))
    # 6: امسح كل شي يوصل للنسخة، والأول ما يرجعه
    N.goto(B + 'robots.txt'); N.goto(B + 'my-habits.html#tab=plan'); N.wait_for_timeout(2500); N.locator('button', has_text='امسح كل بياناتي').first.click(); N.wait_for_timeout(300); N.locator('#reset button').last.click(); N.wait_for_timeout(300)
    if get(N, 'my-habits:habits'): N.locator('#reset button', has_text='أكيد').first.click()
    N.wait_for_timeout(3500); A.goto(B + 'robots.txt'); A.goto(B + 'my-habits.html'); A.wait_for_timeout(3000); ok('المسح وصل للجهاز الأول', not get(A, 'my-habits:habits'), get(A, 'my-habits:habits')); ok('جهازين: بدون أخطاء', not A.er and not N.er, A.er + N.er)
    # ===== التذكير بعد أول عادة: مرة وحدة، من كل الطرق، ويقدر يطوفه =====
    UA = {'iPhone': 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1', 'Android': 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Mobile Safari/537.36'}
    Q = 'نذكّرك فيها'; shown = lambda g: g.locator('[role=dialog]', has_text=Q).count() == 1
    def khitta(g):
        g.goto(B + 'khitta.html'); g.wait_for_timeout(700); g.locator('.lx-chips button').first.click(); g.wait_for_timeout(900); g.locator('.lx-chips').nth(0).locator('button').first.click(); g.locator('.lx-chips').nth(1).locator('button').first.click(); g.wait_for_timeout(900); g.locator('.kh-now button').click(); g.wait_for_timeout(1800)
    def adati(g):
        g.goto(B + 'my-habits.html'); g.wait_for_timeout(700); g.locator('button', has_text='اكتبها بنفسك').first.click(); g.wait_for_timeout(500); g.locator('[role=dialog] input[type=text]').first.fill('أسبّح'); g.locator('[role=dialog] button[type=submit]').click(); g.wait_for_timeout(1500)
    def qanun(g):
        g.goto(B + 'robots.txt'); g.evaluate("()=>{const s=(k,v)=>localStorage.setItem('habits-v2:'+k,JSON.stringify(v));s('first-law:intention',{action:'أقرا',time:'9 بالليل',location:'غرفتي'});s('index:firstHabit','أقرا');s('done:first-law',true)}")
        g.goto(B + 'my-habits.html#tab=today'); g.wait_for_timeout(900); g.locator('button:visible', has_text=re.compile('ضيف|أضف|سجّل')).first.click(); g.wait_for_timeout(700)
        s = g.locator('[role=dialog] button[type=submit]')
        if s.count(): s.click()
        g.wait_for_timeout(1500)
    UA['iPhone بالانستقرام'] = UA['iPhone'] + ' Instagram 350.0.0.0'
    for ua in UA:
        for nm, f in (('خطة بدقيقة', khitta), ('عاداتي', adati), ('القانون الأول', qanun)):
            g = dev(ua=UA[ua]); f(g); t = f'{ua}، {nm}'; ok(f'{t}: طلع التذكير', shown(g), g.inner_text('body')[:200])
            if not shown(g): continue
            btn = g.locator('[role=dialog] button, [role=dialog] a', has_text='ذكّرني كل يوم').first; ok(f'{t}: الزر واضح', btn.count() == 1 or g.locator('[role=dialog]', has_text='متى').count(), g.locator('[role=dialog]').inner_text())
            g.locator('[role=dialog]', has_text=Q).locator('button', has_text='لا، مو الحين').click(); g.wait_for_timeout(500); ok(f'{t}: يقدر يطوفه', not shown(g)); g.goto(B + 'robots.txt'); g.goto(B + 'my-habits.html'); g.wait_for_timeout(1200); ok(f'{t}: ما يطلع مرة ثانية', not shown(g)); ok(f'{t}: بدون أخطاء', not g.er, g.er); g.context.close()
        g = dev(ua=UA[ua]); g.goto(B + 'khitta.html#tark'); g.wait_for_timeout(700); g.locator('.lx-chips button').first.click(); g.wait_for_timeout(1000); g.locator('.lx-chips button').first.click(); g.wait_for_timeout(1000); g.locator('.kh-now button').click(); g.wait_for_timeout(1800)
        ok(f'{ua}، أترك عادة: طلع التذكير', shown(g)); g.locator('[role=dialog] button', has_text='لا، مو الحين').click(); g.wait_for_timeout(400); g.locator('button', has_text='اليوم ما سويتها').click(); g.wait_for_timeout(300); ok(f'{ua}، أترك عادة: يسجل يومه', 'اليوم مشى بدونها' in g.inner_text('body')); g.goto(B + 'robots.txt'); g.goto(B + 'my-habits.html'); g.wait_for_timeout(900); ok('يفتح على عادته', 'أسهر على التلفون' in g.inner_text('body') and not shown(g)); ok('بدون أخطاء', not g.er, g.er); g.context.close()
        g = dev(ua=UA[ua]); khitta(g); btn = g.locator('[role=dialog] button, [role=dialog] a', has_text='ذكّرني كل يوم').first
        if ua == 'iPhone':
            with g.expect_download(timeout=5000) as dl: btn.click()
            s = open(dl.value.path(), encoding='utf8').read(); ok('iPhone: ملف التقويم صح', 'BEGIN:VEVENT' in s and 'RRULE:FREQ=' in s and 'BEGIN:VALARM' in s and 'T210000' in s, s)
        else:
            with g.context.expect_page(timeout=5000): btn.click()
            g.wait_for_timeout(800); ok('Android: تقويم قوقل', any('calendar.google.com' in x and 'RRULE' in x for x in EXT), EXT[-3:])
        g.context.close()
    b.close()
print(f'جهازين والتذكير: {n[0] - len(bad)} من {n[0]}'); sys.exit(1 if bad else 0)
