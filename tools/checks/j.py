import json,re
s=open('/tmp/l5.py').read();exec(s[:s.index("with S() as p:")])
out=open('/tmp/j.txt','w');U='http://localhost:8765/site/'
with S() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome')
    c=b.new_context(bypass_csp=True,service_workers='block',viewport={'width':390,'height':844},is_mobile=True,has_touch=True);c.route('https://**',lambda r:r.abort());g=c.new_page();e=[];g.on('pageerror',lambda x:e.append(str(x)))
    n=[0]
    def dress():
        g.wait_for_load_state();g.add_style_tag(content=CSS);g.add_style_tag(url='http://localhost:8765/fa/css/all.min.css');g.wait_for_timeout(900)
    def snap(t,full=False):
        n[0]+=1;g.wait_for_timeout(300);g.screenshot(path=f'/tmp/j/{n[0]:02d}-{t}.png',full_page=bool(full));out.write(f'\n## {n[0]:02d} {t} [{g.url[27:]}] y={g.evaluate("scrollY")}\n'+re.sub(r'\n\s*\n+','\n',g.evaluate('document.body.innerText'))+'\n');out.flush()
    nx=lambda:(g.locator('button:visible',has_text='التالي:').last.click(),g.wait_for_timeout(1500))
    ch=lambda t,i=0:(g.locator('.lx-chips button:visible',has_text=t).nth(i).click(),g.wait_for_timeout(400))
    def quiz(tag):
        g.locator('button:visible',has_text='يلا للاختبار').click();g.wait_for_timeout(1200)
        import re as R
        Q=g.locator('[id^="q-"]');k=Q.count()
        for i in range(k):
            Q.nth(i).locator('.grid button').first.click();g.wait_for_timeout(300)
            if i==0:snap(tag+'-q1')
        g.wait_for_timeout(1200);snap(tag+'-quizdone')
        g.get_by_role('button',name='خلصت').click();g.wait_for_timeout(2500);snap(tag+'-celebrate')
        print(tag,'dialog buttons',[x.strip() for x in g.locator('[role=dialog] button:visible,[role=dialog] a:visible').all_inner_texts()])
    g.goto(U+'index.html');dress();g.locator('a:visible',has_text='ابدأ الدورة').first.click();dress();snap('intro1');
    print('chips',g.locator('.lx-chips button').all_inner_texts());ch('أتمرن');snap('intro1-picked',1)
    print('next without choosing allowed: yes');nx();snap('intro2');nx();snap('intro3')
    for i in range(6):
        B=g.locator('button:visible',has_text=re.compile('شد حيلك|دفّ|درجة'))
        if B.count():B.first.click();g.wait_for_timeout(500)
    snap('intro3-melt',1);nx();snap('intro4',1);nx();snap('intro5',1);
    try:ch('شخص رياضي')
    except Exception as x:print('no chip',x)
    snap('intro5-picked',1);nx()
    for i in range(4):
        B=g.locator('button:visible',has_text=re.compile('^وبعدها|^والأخير|^شوف|^كمّل'))
        if B.count():B.first.click();g.wait_for_timeout(900)
    snap('intro6',1);quiz('intro')
    print('after intro ->',g.url)
    # الزائر اللي مخلص المقدمة: الرئيسية وعاداتي والملخص
    pg=c.new_page();old=g;g=pg
    for t in('index','my-habits','summary'):g.goto(U+t+'.html');dress();snap('A-'+t,1)
    g.locator('[role=tab]').nth(1).click();snap('A-sheet',1);g.close();g=old
    D=g.locator('[role=dialog] button:visible,[role=dialog] a:visible',has_text=re.compile('القانون الأول|كمّل|ودني|يلا'));print('go btn',D.count());D.last.click() if D.count() else g.goto(U+'first-law.html');g.wait_for_timeout(1500);dress();print('now at',g.url);snap('law1-1')
    for i in range(6):
        B=g.locator('button:visible',has_text=re.compile('^تنفعك$'))
        if B.count():B.first.click();g.wait_for_timeout(700)
    snap('law1-1-done',1);nx();snap('law1-2',1)
    I=g.locator('.lx-try input:visible');print('law1-2 inputs',[I.nth(i).input_value() for i in range(I.count())]);I.nth(1).fill('5 العصر');I.nth(2).fill('النادي');snap('law1-2-filled',1);nx();snap('law1-3',1);ch('أشرب قهوتي');snap('law1-3-picked',1);nx();snap('law1-4',1);g.locator('.lx-chips button').first.click();snap('law1-4-picked',1);nx();snap('law1-5',1);g.locator('.lx-try input:visible').first.fill('أسهر على التلفون');g.wait_for_timeout(500);g.locator('.lx-chips button').first.click();snap('law1-5-picked',1);nx();snap('law1-6',1);quiz('law1');print('after law1 ->',g.url)
    D=g.locator('[role=dialog] button:visible,[role=dialog] a:visible',has_text='عادات');print('habits btn',D.count())
    if D.count():D.first.click();g.wait_for_timeout(1500)
    else:g.goto(U+'my-habits.html')
    dress();snap('B-habits',1)
    try:
        g.locator('button:visible',has_text='ضيفها').first.click();g.wait_for_timeout(900);snap('B-add');g.locator('[role=dialog] button[type=submit]').click();g.wait_for_timeout(1500);snap('B-added');
        X=g.locator('[role=dialog] button:visible');print('sheet after add',X.all_inner_texts()[:8]);g.keyboard.press('Escape');g.wait_for_timeout(700);snap('B-list',1)
        T=g.locator('button[aria-pressed=false]:visible');print('toggles',[T.nth(i).get_attribute('aria-label') for i in range(min(6,T.count()))]);g.locator('button[aria-label*="سجّل"]:visible').first.click();g.wait_for_timeout(1500);snap('B-ticked',1)
    except Exception as x:print('ERR',str(x)[:300]);snap('B-err',1)
    for t in('index','summary'):g.goto(U+t+'.html');dress();snap('B-'+t,1)
    g.locator('[role=tab]').nth(1).click();g.wait_for_timeout(700);snap('B-sheet',1)
    for t in('review','bad','program','plan'):g.goto('about:blank');g.goto(U+f'my-habits.html#tab={t}');dress();snap('B-tab-'+t,1)
    json.dump(g.evaluate("Object.fromEntries(Object.entries(localStorage))"),open('/tmp/j/store.json','w'),ensure_ascii=False);print('errors',e)
