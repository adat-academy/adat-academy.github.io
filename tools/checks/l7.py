import json
s=open('/tmp/l5.py').read()
head=s[:s.index("with S() as p:")]
exec(head)
SEED={'index:firstHabit':'أقرا كل يوم','index:firstStep':'','first-law:intention':{'action':'أقرا كل يوم','time':'','location':''},'first-law:invert':{'habit':'أسهر على التلفون','cue':'','hide':''},'second-law:bundle':{'current':'','need':'أقرا كل يوم','want':'أشرب قهوتي'},'second-law:buddy':'أخوي','third-law:smallGoal':'أقرا صفحة وحدة'}
with S() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome')
    for name,w,dark,rm in(('m',390,0,0),('d',390,1,0),('s',320,0,1),('w',1280,0,0)):
        c=b.new_context(bypass_csp=True,service_workers='block',viewport={'width':w,'height':844},reduced_motion='reduce' if rm else 'no-preference');c.route('https://**',lambda r:r.abort());g=c.new_page();e=[];g.on('pageerror',lambda x:e.append(str(x)))
        d=dict(SEED)
        if dark:d['theme']='dark'
        c.add_init_script("if(location.protocol!='about:'&&!localStorage.z){localStorage.z=1;const d="+json.dumps(d)+";for(const k in d)localStorage.setItem('habits-v2:'+k,JSON.stringify(d[k]))}")
        g.goto('http://localhost:8765/site/fourth-law.html');g.add_style_tag(content=CSS);g.add_style_tag(url='http://localhost:8765/fa/css/all.min.css');g.add_style_tag(content='.tabbar{visibility:hidden}header.sticky{position:static!important}');fs=[];hs=[]
        def sh(k,keep=True):
            f=f'/tmp/T{name}{k}.png';g.evaluate('scrollTo(0,0)');g.wait_for_timeout(200);g.screenshot(path=f,full_page=True)
            if keep:fs.append(f)
            hs.append((k,round(g.evaluate('document.documentElement.scrollHeight')/844,1)))
            for x in g.evaluate(JS):print(name,k,x)
            if g.evaluate('document.documentElement.scrollWidth>innerWidth'):print(name,k,'overflow')
        nx=lambda:(g.locator('button:visible',has_text='التالي').last.click(),g.wait_for_timeout(1400))
        ch=lambda t:(g.locator('.lx-chips button',has_text=t).first.click(),g.wait_for_timeout(150))
        art=lambda k:(name=='m' and g.locator('.lx-art svg, .hd svg').first.screenshot(path=f'/tmp/A{k}.png'))
        g.wait_for_timeout(1000);art('g0');sh('1a');ch('حلقة');g.wait_for_timeout(1100);art('g1');sh('1b');nx()
        art('m0');ch('أنطر');g.wait_for_timeout(1000);art('mw');ch('الضعف');g.wait_for_timeout(1000);art('md');ch('أسويها اليوم');g.wait_for_timeout(2300);art('mb');sh('2');nx()
        art('f0');ch('آخر كل');g.wait_for_timeout(2000);art('f1');g.locator('.lx-try .lx-btn').click();g.wait_for_timeout(200);print(name,g.locator('.lx-try .lx-btn').inner_text());sh('3');nx()
        art('b0');I=g.locator('.bi-f input');I.nth(0).fill('5');I.nth(1).fill('90');g.wait_for_timeout(1500);art('b1');I.nth(2).fill('1.5');g.wait_for_timeout(1500);art('b2');sh('4');nx();sh('5')
        print(name,g.locator('.lx-go').inner_text(),g.locator('.lx-go').get_attribute('href'))
        g.locator('.fm-play').click();cap=[]
        for i in range(6):g.wait_for_timeout(2700);cap.append(g.locator('.fm-cap').inner_text());g.locator('.fm').screenshot(path=f'/tmp/U{name}{i}.png');g.wait_for_timeout(2500)
        print(name,hs);print(cap if name=='m' else '',e)
        sheet(fs,f'/tmp/T{name}.png')
    sheet([f'/tmp/A{k}.png' for k in('g0','g1','m0','mw','md','mb')],'/tmp/A1.png');sheet([f'/tmp/A{k}.png' for k in('f0','f1','b0','b1','b2')],'/tmp/A2.png');sheet([f'/tmp/Um{i}.png' for i in range(6)],'/tmp/Um.png')
