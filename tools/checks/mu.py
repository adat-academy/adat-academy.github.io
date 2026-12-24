import json,datetime as D
from playwright.sync_api import sync_playwright as S
src=open('/tmp/ov.py').read();CSS=eval(src.split('CSS=')[1].split('\n')[0]);U='http://localhost:8765/site/my-habits.html'
T=D.date.today();dy=lambda n:(T-D.timedelta(n)).isoformat()
H=[{'id':f'h{i}','name':n,'emoji':'📖','created':dy(40),'days':[0,1,2,3,4,5,6]} for i,n in enumerate(['أقرا','أتمرن','أشرب ماي','أصلي أول الوقت','أدرس'])]
d={'done:index':True,'done:first-law':True,'my-habits:habits':H,'my-habits:checks':{h['id']:{dy(i):True for i in range(1,40)} for h in H},'my-habits:muhasaba':{}}
with S() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome')
    c=b.new_context(bypass_csp=True,service_workers='block',viewport={'width':390,'height':760},is_mobile=True,has_touch=True);c.route('https://**',lambda r:r.abort())
    c.add_init_script("try{if(!localStorage.z){localStorage.z=1;const d="+json.dumps(d)+";for(const k in d)localStorage.setItem('habits-v2:'+k,JSON.stringify(d[k]))}}catch(e){}")
    g=c.new_page();e=[];g.on('pageerror',lambda x:e.append(str(x)));cd=c.new_cdp_session(g);cd.send('Emulation.setCPUThrottlingRate',{'rate':6})
    g.goto(U);g.add_style_tag(content=CSS);g.wait_for_timeout(2500)
    FR="""()=>{window.__f=[];let l=performance.now();const t=n=>{window.__f.push(n-l);l=n;window.__r=requestAnimationFrame(t)};requestAnimationFrame(t)}"""
    fr=lambda:g.evaluate("()=>{cancelAnimationFrame(window.__r);const f=window.__f.slice(1);return {n:f.length,max:Math.round(Math.max(...f)),slow:f.filter(x=>x>50).length}}")
    op=lambda:g.locator('button',has_text='حاسب نفسك الحين').tap()
    g.evaluate(FR);op();g.wait_for_timeout(1500);print('open',fr())
    g.evaluate(FR);g.locator('#m-good').fill('');g.locator('#m-good').press_sequentially('ساعدت أهلي اليوم وصليت بوقتها',delay=30);print('typing',fr())
    P=g.locator('[role=dialog] > div').first;print('panel',P.evaluate('e=>[e.clientHeight,e.scrollHeight,getComputedStyle(e).overscrollBehavior]'),'body',g.evaluate('document.body.style.overflow'))
    SB=lambda:P.evaluate("e=>{e.scrollTop=9999;return Math.round(e.querySelector('button[type=submit]').getBoundingClientRect().bottom)}")
    print('no kb submit bottom',SB(),'of 760')
    # كيبورد: نصغر الشاشة المرئية
    g.evaluate("()=>{const v=window.visualViewport;Object.defineProperty(v,'height',{configurable:true,get:()=>460});Object.defineProperty(v,'offsetTop',{configurable:true,get:()=>0});document.getElementById('m-tom').focus();v.dispatchEvent(new Event('resize'))}");g.wait_for_timeout(300)
    print('kb: box',g.evaluate("()=>{const b=document.querySelector('.sh-back').getBoundingClientRect(),a=document.activeElement.getBoundingClientRect();return [b.top,b.bottom,'field',Math.round(a.top),Math.round(a.bottom)]}"),'submit bottom',SB());g.screenshot(path='/tmp/mu1.png')
    g.evaluate("()=>{const v=window.visualViewport;delete v.height;delete v.offsetTop;v.dispatchEvent(new Event('resize'))}");g.wait_for_timeout(200);print('kb closed',g.evaluate("()=>{const b=document.querySelector('.sh-back').getBoundingClientRect();return [b.top,b.bottom]}"));g.screenshot(path='/tmp/mu2.png')
    g.touchscreen.tap(5,5);g.wait_for_timeout(700);print('tap outside closed',g.locator('#m-good').count()==0,'scroll free',repr(g.evaluate('document.body.style.overflow')))
    op();g.wait_for_timeout(900);print('text back:',g.locator('#m-good').input_value())
    g.reload();g.add_style_tag(content=CSS);g.wait_for_timeout(1500);op();g.wait_for_timeout(900);print('after reload:',g.locator('#m-good').input_value())
    g.evaluate(FR);g.locator('[role=dialog] button[type=submit]').tap();g.wait_for_timeout(3000);print('save',fr(),repr(g.evaluate('document.body.style.overflow')),g.locator('[role=dialog]').count(),g.evaluate("[localStorage['habits-v2:my-habits:muhDraft'],Object.keys(localStorage).filter(k=>k.includes('muh'))]"))
    print('scroll',g.evaluate("()=>{scrollTo(0,300);return Math.round(scrollY)}"))
    g.locator('button',has_text='عدّل محاسبتي').tap();g.wait_for_timeout(900);print('edit shows',g.locator('#m-good').input_value());g.locator('.sh-back [aria-label=سكّر]').tap();g.wait_for_timeout(300)
    # نافذتين ورا بعض
    g.locator('.hc-card button').first.tap();g.wait_for_timeout(900);D=g.locator('[role=dialog] button:visible');[D.nth(i).tap() for i in [next(i for i in range(D.count()) if 'تذكير' in D.nth(i).inner_text() or 'ذكّر' in D.nth(i).inner_text())]];g.wait_for_timeout(900);print('second sheet',g.locator('[role=dialog] h3').inner_text(),repr(g.evaluate('document.body.style.overflow')));g.locator('.sh-back [aria-label=سكّر]').tap();g.wait_for_timeout(400);print('after both',repr(g.evaluate('document.body.style.overflow')),g.locator('[role=dialog]').count(),e)
