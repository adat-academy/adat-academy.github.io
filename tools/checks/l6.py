import json
s=open('/tmp/l5.py').read()
head=s[:s.index("with S() as p:")]
exec(head)
SEED={'index:firstHabit':'أقرا كل يوم','index:firstStep':'','first-law:intention':{'action':'أقرا كل يوم','time':'','location':''},'first-law:invert':{'habit':'أسهر على التلفون','cue':'','hide':''}}
with S() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome')
    for name,w,dark,rm in(('m',390,0,0),('d',390,1,0),('s',320,0,1),('w',1280,0,0)):
        c=b.new_context(bypass_csp=True,service_workers='block',viewport={'width':w,'height':844},reduced_motion='reduce' if rm else 'no-preference');c.route('https://**',lambda r:r.abort());g=c.new_page();e=[];g.on('pageerror',lambda x:e.append(str(x)))
        d=dict(SEED)
        if dark:d['theme']='dark'
        c.add_init_script("if(location.protocol!='about:'&&!localStorage.z){localStorage.z=1;const d="+json.dumps(d)+";for(const k in d)localStorage.setItem('habits-v2:'+k,JSON.stringify(d[k]))}")
        g.goto('http://localhost:8765/site/third-law.html');g.add_style_tag(content=CSS);g.add_style_tag(url='http://localhost:8765/fa/css/all.min.css');g.add_style_tag(content='.tabbar{visibility:hidden}header.sticky{position:static!important}');fs=[];hs=[]
        def sh(k,keep=True):
            f=f'/tmp/T{name}{k}.png';g.evaluate('scrollTo(0,0)');g.wait_for_timeout(200);g.screenshot(path=f,full_page=True)
            if keep:fs.append(f)
            hs.append((k,round(g.evaluate('document.documentElement.scrollHeight')/844,1)))
            for x in g.evaluate(JS):print(name,k,x)
            if g.evaluate('document.documentElement.scrollWidth>innerWidth'):print(name,k,'overflow')
        nx=lambda:(g.locator('button:visible',has_text='التالي').last.click(),g.wait_for_timeout(1400))
        ch=lambda t:(g.locator('.lx-chips button',has_text=t).first.click(),g.wait_for_timeout(150))
        art=lambda k:(name=='m' and g.locator('.lx-art svg, .hd svg').first.screenshot(path=f'/tmp/A{k}.png'))
        g.wait_for_timeout(1000);art('q0');sh('1a')
        for i,a in enumerate(('تخطيط','فعل','فعل','فعل','تخطيط','فعل')):
            g.locator('.gm-b button',has_text=a).click();g.wait_for_timeout(1100);art(f'r{i}')
            if i==2:sh('1b')
            g.locator('.lx-try .lx-btn').last.click();g.wait_for_timeout(200)
        g.wait_for_timeout(1000);sh('1c');nx()
        art('c0');ch('المخدة');g.wait_for_timeout(900);art('c1');ch('مؤشر');g.locator('.lx-try input').last.fill('أسكّر التلفزيون');g.wait_for_timeout(1000);sh('2');nx()
        art('t0');ch('صفحة وحدة');g.wait_for_timeout(1100);art('t1');sh('3');nx()
        art('a0');ch("تحويل");g.wait_for_timeout(700);art('am');ch('عدم الإزعاج');g.wait_for_timeout(2200);art('a1');sh('4');nx()
        art('w0');ch('أقفل');g.wait_for_timeout(1000);art('w1');ch('بعيد عن الفراش');g.locator('.lx-try input').last.fill('أقرا بدالها');g.wait_for_timeout(1100);art('w3');sh('5');nx();sh('6')
        g.locator('.fm-play').click();cap=[]
        for i in range(6):g.wait_for_timeout(2700);cap.append(g.locator('.fm-cap').inner_text());g.locator('.fm').screenshot(path=f'/tmp/U{name}{i}.png');g.wait_for_timeout(2500)
        print(name,hs);print(cap if name=='m' else '',e)
        if name=='m':print(g.evaluate("[localStorage['habits-v2:third-law:friction'],localStorage['habits-v2:third-law:smallGoal']]"))
        sheet(fs,f'/tmp/T{name}.png')
    sheet([f'/tmp/A{k}.png' for k in('q0','r0','r1','r2','r5')],'/tmp/A1.png');sheet([f'/tmp/A{k}.png' for k in('a0','am','a1','w3')],'/tmp/A2.png');sheet([f'/tmp/Um{i}.png' for i in range(6)],'/tmp/Um.png')
