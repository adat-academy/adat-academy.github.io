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
        g.goto('http://localhost:8765/site/advanced-tactics.html');g.add_style_tag(content=CSS);g.add_style_tag(url='http://localhost:8765/fa/css/all.min.css');g.add_style_tag(content='.tabbar{visibility:hidden}header.sticky{position:static!important}');fs=[];hs=[]
        def sh(k,keep=True):
            f=f'/tmp/T{name}{k}.png';g.evaluate('scrollTo(0,0)');g.wait_for_timeout(200);g.screenshot(path=f,full_page=True)
            if keep:fs.append(f)
            hs.append((k,round(g.evaluate('document.documentElement.scrollHeight')/844,1)))
            for x in g.evaluate(JS):print(name,k,x)
            if g.evaluate('document.documentElement.scrollWidth>innerWidth'):print(name,k,'overflow')
        nx=lambda:(g.locator('button:visible',has_text='التالي').last.click(),g.wait_for_timeout(1400))
        ch=lambda t:(g.locator('.lx-chips button',has_text=t).first.click(),g.wait_for_timeout(150))
        art=lambda k:(name=='m' and g.locator('.lx-art svg, .hd svg').first.screenshot(path=f'/tmp/A{k}.png'))
        g.wait_for_timeout(1000);art('x0');sh('1a');ch('بروحي');ch('بالبيت');ch('الصبح');g.wait_for_timeout(1100);art('x1');sh('1b')
        if name=='m':
            ch('ويا أحد');ch('برا البيت');ch('العصر');g.wait_for_timeout(1200);art('x2');ch('بالليل');g.wait_for_timeout(1200);art('x3');ch('بالبيت');g.wait_for_timeout(1000);art('x4');ch('الصبح')
        nx();art('v0');ch('صعبة وايد');g.wait_for_timeout(1000);art('v1');ch('مناسبة');g.wait_for_timeout(2300);art('v2');ch('سهلة وايد');g.wait_for_timeout(1000);art('v3');ch('خمس');sh('2');nx()
        g.wait_for_timeout(900);art('c0');ch('أفهم');g.wait_for_timeout(900);art('cm');g.wait_for_timeout(1800);art('c1');sh('3');nx()
        art('s0');ch('أقرا');g.locator('.lx-try input').nth(1).fill('وقت القراية');g.wait_for_timeout(900);art('s1');ch('أسهر');g.wait_for_timeout(1000);art('s2');sh('4');nx();sh('5')
        print(name,g.locator('.lx-go').get_attribute('href'))
        g.locator('.fm-play').click();cap=[]
        for i in range(6):g.wait_for_timeout(2700);cap.append(g.locator('.fm-cap').inner_text());g.locator('.fm').screenshot(path=f'/tmp/U{name}{i}.png');g.wait_for_timeout(2500)
        print(name,hs);print(cap if name=='m' else '',e)
        sheet(fs,f'/tmp/T{name}.png')
    sheet([f'/tmp/A{k}.png' for k in('x0','x1','x2','x3','x4')],'/tmp/A1.png');sheet([f'/tmp/A{k}.png' for k in('v0','v1','v2','v3')],'/tmp/A2.png');sheet([f'/tmp/A{k}.png' for k in('c0','cm','c1','s0','s1','s2')],'/tmp/A3.png');sheet([f'/tmp/Um{i}.png' for i in range(6)],'/tmp/Um.png')
