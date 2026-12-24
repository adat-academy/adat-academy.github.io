import json,urllib.parse as u
s=open('/tmp/l5.py').read();exec(s[:s.index("with S() as p:")])
with S() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome');fs=[]
    for n,w,dark in(('m',390,0),('d',390,1),('s',320,0)):
        c=b.new_context(bypass_csp=True,service_workers='block',viewport={'width':w,'height':844},reduced_motion='reduce');seen=[]
        c.route('https://**',lambda r:(seen.append(r.request.url),r.abort()));g=c.new_page();e=[];g.on('pageerror',lambda x:e.append(str(x)))
        d={'fourth-law:contract':{'partner':'أخوي','when':'كل يوم','habit':'أقرا'},'fourth-law:reward':{'habit':'أقرا & أكتب','gift':''}}
        if dark:d['theme']='dark'
        c.add_init_script("try{const d="+json.dumps(d)+";for(const k in d)localStorage.setItem('habits-v2:'+k,JSON.stringify(d[k]))}catch(e){}")
        g.goto('http://localhost:8765/site/fourth-law.html#step-3');g.add_style_tag(content=CSS);g.add_style_tag(url='http://localhost:8765/fa/css/all.min.css');g.add_style_tag(content='.tabbar{visibility:hidden}');g.wait_for_timeout(900)
        T=g.locator('.lx-try').first;T.screenshot(path=f'/tmp/W{n}.png');fs.append(f'/tmp/W{n}.png')
        A=g.locator('a.lx-btn',has_text='الواتساب');msg=g.locator('.fo-msg').inner_text()
        print(n,u.unquote(A.get_attribute('href').split('text=')[1])==msg,msg)
        with c.expect_page() as pg:A.click()
        g.wait_for_timeout(500);print('opened',[x[:40] for x in seen if 'wa.me' in x],'still here',g.url[-22:])
        g.locator('button',has_text='انسخ الرسالة').click();g.wait_for_timeout(300);print(g.locator('button',has_text='انتسخت').count(),g.evaluate('document.documentElement.scrollWidth>innerWidth'),e)
        for x in g.evaluate(JS):print(n,x)
    sheet(fs,'/tmp/W.png')
