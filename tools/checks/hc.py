from playwright.sync_api import sync_playwright as S
from PIL import Image
import json
CSS=eval(open('/tmp/ov.py').read().split('CSS=')[1].split('\n')[0]);im=[];U='http://localhost:8765/site/'
SEED={'index:firstHabit':'أدرس','first-law:intention':{'action':'أدرس','time':'5','location':'الصالة'},'first-law:stacking':{'current':'أشرب قهوتي','newAction':'أدرس'},'first-law:env':{'goodCue':'كتاب'},'first-law:invert':{'habit':'أسهر','cue':'التلفون','hide':'x'},'second-law:bundle':{'current':'أشرب قهوتي','need':'أدرس','want':'أشوف حلقة'},'second-law:nice':'كوب شاي أو قهوة','second-law:invert':{'habit':'أسهر','c1':'نومي','c2':'','c3':''},'my-habits:habits':[{'id':'a1','name':'أدرس','createdAt':'2026-12-20'}]}
with S() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome')
    def new(w=390,dark=0,seed=SEED):
        c=b.new_context(bypass_csp=True,service_workers='block',viewport={'width':w,'height':844});c.route('https://**',lambda r:r.abort());g=c.new_page();g.err=[];g.on('pageerror',lambda x:g.err.append(str(x)))
        d=dict(seed)
        if dark:d['theme']='dark'
        c.add_init_script("if(location.protocol!='about:'&&!localStorage.z){localStorage.z=1;const d="+json.dumps(d)+";for(const k in d)localStorage.setItem('habits-v2:'+k,JSON.stringify(d[k]))}")
        return g
    def go(g,u):
        g.goto(U+u);g.add_style_tag(content=CSS);g.add_style_tag(url='http://localhost:8765/fa/css/all.min.css');g.wait_for_timeout(900)
    get=lambda g,k:g.evaluate("k=>JSON.parse(localStorage['habits-v2:'+k]||'null')",k)
    vals=lambda g:(get(g,'index:firstHabit'),get(g,'first-law:intention')['action'],get(g,'first-law:stacking')['newAction'],get(g,'second-law:bundle')['need'])
    hc=lambda g:g.locator('.hc').count()
    def shot(g):g.screenshot(path='/tmp/h.png');im.append(Image.open('/tmp/h.png').convert('RGB'))
    # 1: يغير بالقانون الثاني ويقول أي
    g=new();go(g,'second-law.html#step-2');print('1 before',hc(g))
    I=g.locator('.lx-line input').nth(1);I.click();I.fill('');g.wait_for_timeout(500);I.type('أتمرن',delay=60);g.wait_for_timeout(600);print('while typing',hc(g))
    I.blur();g.wait_for_timeout(1000);print('after',hc(g),g.locator('.hc').inner_text().replace('\n',' | '));shot(g)
    g.locator('.hc button').first.click();g.wait_for_timeout(700);print(vals(g));print(g.locator('.hc').inner_text().replace('\n',' | '));shot(g)
    g.locator('.hc a',has_text='ضيف').click();g.wait_for_timeout(1500);print('add page',g.url.split('/')[-1],[x for x in g.locator('input[type=text]').evaluate_all('a=>a.map(x=>x.value)') if x][:3],g.err);g.screenshot(path='/tmp/h.png');im.append(Image.open('/tmp/h.png').convert('RGB'))
    # 2: لا، بس هني، وما يرجع يسأل
    g=new(dark=1);go(g,'second-law.html#step-2');I=g.locator('.lx-line input').nth(1);I.fill('أتمرن');I.blur();g.wait_for_timeout(700);shot(g);g.locator('.hc-no').click();g.wait_for_timeout(500);print('2 no',vals(g),hc(g));go(g,'first-law.html?x');print('later',hc(g))
    # 3: يغيرها ويضغط التالي على طول
    g=new(320);go(g,'second-law.html#step-2');I=g.locator('.lx-line input').nth(1);I.fill('أمشي ربع ساعة كل يوم بعد العصر');g.locator('button:visible',has_text='التالي').last.click();g.wait_for_timeout(1200);print('3 next',hc(g));shot(g)
    # 4: القانون الأول، نفس الصفحة فيها خانتين، والشاشة تتحدث
    g=new();go(g,'first-law.html#step-2');J=g.locator('input[type=text]:visible').first;print('4 field',J.input_value());J.fill('أقرا');J.blur();g.wait_for_timeout(700);g.locator('.hc button').first.click();g.wait_for_timeout(500);print(vals(g));g.locator('.hc li a').first.click();g.wait_for_timeout(500)
    go(g,'first-law.html?y#step-3');print('step3',[x for x in g.locator('input[type=text]:visible').evaluate_all('a=>a.map(x=>x.value)')],hc(g))
    # 5: العادة الشينة
    g=new();go(g,'second-law.html#step-5');K=g.locator('.lx-try input').first;K.fill('أدخن');K.blur();g.wait_for_timeout(700);print('5',g.locator('.hc').inner_text().replace('\n',' | '));g.locator('.hc button').first.click();g.wait_for_timeout(500);print(get(g,'first-law:invert'),get(g,'second-law:invert'),g.locator('.hc').inner_text().replace('\n',' | '))
    # 6: المقدمة: زائر يديد يبدل بين الخيارات بدون سؤال
    g=new(seed={});go(g,'intro.html#step-1');B=g.locator('.lx-chips button');n=B.count()
    if n>1:
        B.nth(0).click();g.wait_for_timeout(500);B.nth(1).click();g.wait_for_timeout(700)
    print('6 new visitor',n,get(g,'index:firstHabit'),hc(g))
    go(g,'first-law.html?q');print('  law1',hc(g));go(g,'intro.html?r#step-1');B.nth(0).click();g.wait_for_timeout(700);print('  back & change',hc(g),hc(g) and g.locator('.hc').inner_text().replace('\n',' | '),g.err)
    # 7: كمبيوتر
    g=new(1280);go(g,'second-law.html#step-2');I=g.locator('.lx-line input').nth(1);I.fill('أتمرن');I.blur();g.wait_for_timeout(900);shot(g)
    g=new();go(g,'second-law.html#step-2');I=g.locator('.lx-line input').nth(1)
    for v in('أتمرن','أقرا'):I.fill(v);I.blur();g.wait_for_timeout(600);print('8',g.locator('.hc-r b').inner_text())
    I.fill('أدرس');I.blur();g.wait_for_timeout(600);print('reverted',hc(g));I.fill('أتمرن');I.blur();g.wait_for_timeout(600);go(g,'intro.html?z');print('left page, asks again',hc(g));g.locator('.hc button').first.click();g.wait_for_timeout(500);print(vals(g));g.mouse.click(5,300);g.wait_for_timeout(600);print('done stays',hc(g));g.locator('.hc button').last.click();g.wait_for_timeout(600);go(g,'second-law.html?z');print('closed',hc(g),g.err)
W=Image.new('RGB',(sum(x.width+10 for x in im),max(x.height for x in im)),'#777');X=0
for x in im:W.paste(x,(X,0));X+=x.width+10
W.save('/tmp/H.png')
