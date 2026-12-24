import json
s=open('/tmp/l5.py').read();exec(s[:s.index("with S() as p:")])
st=json.load(open('/tmp/fixture-finished.json'));st={k:v for k,v in st.items() if k.startswith('habits-v2:') and ':summary:' not in k}
st['habits-v2:fourth-law:invert']=json.dumps({'habit':'آكل حلاو بالليل','times':'5','mins':'15','kd':'1.5'})
old={'habits-v2:summary:good':json.dumps({'identity':'قارئ','target':'أقرا','time':'9 بالليل','location':'غرفتي','env':'أحط الكتاب','anchor':'أفرش أسناني','twoMin':'صفحة','reward':'شاي'}),'habits-v2:summary:bad':json.dumps({'target':'السهر','hide':'أشحن التلفون برا','mindset':'نوم زين','hard':'أقفل التطبيق','partner':'أخوي','penalty':'5 دنانير'}),'habits-v2:summary:activeTab':'"pact"'}
U='http://localhost:8765/site/'
with S() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome')
    for name,w,dark,rm,d in(('m',390,0,0,st),('d',390,1,0,st),('s',320,0,1,st),('w',1280,0,0,st),('e',390,0,1,{}),('o',390,0,1,old)):
        c=b.new_context(bypass_csp=True,service_workers='block',viewport={'width':w,'height':844},reduced_motion='reduce' if rm else 'no-preference');c.route('https://**',lambda r:r.abort());g=c.new_page();e=[];g.on('pageerror',lambda x:e.append(str(x)))
        d=dict(d)
        if dark:d['habits-v2:theme']='"dark"'
        c.add_init_script("try{if(!localStorage.z){localStorage.z=1;const d="+json.dumps(d)+";for(const k in d)localStorage.setItem(k,d[k])}}catch(e){}")
        g.goto(U+'summary.html');dr=lambda:(g.add_style_tag(content=CSS),g.add_style_tag(url='http://localhost:8765/fa/css/all.min.css'),g.add_style_tag(content='.tabbar{visibility:hidden}header.sticky{position:static!important}'));dr();g.wait_for_timeout(1300);fs=[]
        print(name,'start tab',g.locator('[role=tab][aria-selected=true]').inner_text())
        def sh(k):
            f=f'/tmp/S{name}{k}.png';g.evaluate('scrollTo(0,0)');g.wait_for_timeout(250);g.screenshot(path=f,full_page=True);fs.append(f)
            for x in g.evaluate(JS):print(name,k,x)
            print(name,k,round(g.evaluate('document.documentElement.scrollHeight')/844,1),'OVERFLOW' if g.evaluate('document.documentElement.scrollWidth>innerWidth') else '')
        tab=lambda i:(g.locator('[role=tab]').nth(i).click(),g.wait_for_timeout(1200))
        tab(0);sh('laws1')
        g.locator('.su-laws button').nth(3).click();g.wait_for_timeout(1500);sh('laws4')
        g.locator('.lw-tabs button').nth(1).click();g.wait_for_timeout(1500);sh('bad1')
        for i in(1,2,3):
            g.locator('.su-laws button').nth(i).click();g.wait_for_timeout(1500)
            if name=='m':g.locator('.su-laws svg').first.screenshot(path=f'/tmp/Sb{i}.png')
        tab(1);sh('sheet');tab(2);sh('book');tab(3);g.locator('.su-ctl button').last.click();g.wait_for_timeout(400);sh('had')
        if name in 'mw':g.emulate_media(media='print');g.wait_for_timeout(300);g.screenshot(path=f'/tmp/P{name}.png',full_page=True);g.emulate_media(media='screen')
        if name in 'mo':
            tab(1);g.locator('.su-act button',has_text='انسخها').click();g.wait_for_timeout(300);print(g.locator('.su-act').inner_text().split('\n'))
            g.locator('.su-cam').click();g.wait_for_timeout(1500);g.screenshot(path=f'/tmp/K{name}.png')
        if name=='m':
            tab(1) if 0 else None
            g.goto(U+'my-habits.html#tab=plan');dr();g.wait_for_timeout(1200);g.locator('#certificate input').fill('محمد علي');g.locator('#certificate').screenshot(path='/tmp/cert1.png');g.locator('#certificate button',has_text='صوّر').click();g.wait_for_timeout(1500);g.locator('[role=dialog] img').screenshot(path='/tmp/cert2.png');print('cert has result?','نتيجة' in g.locator('#certificate').inner_text())
        print(name,e);sheet(fs,f'/tmp/S{name}.png')
