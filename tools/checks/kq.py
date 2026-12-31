# خطة عادتك بدقيقة (أبني وأترك)، والاختيار يمشي بروحه للسؤال اللي بعده: زائر يديد، زائر عنده دروس، زائر عنده خطة ثانية، والحفظ والصورة
import sys,json; sys.path.insert(0,'/tmp'); import common
from playwright.sync_api import sync_playwright
U='http://localhost:8765/site/'; ok=0; bad=[]
def T(n,c,x=''):
    global ok
    if c: ok+=1
    else: bad.append((n,x)); print('BAD',n,x)
with sync_playwright() as p:
    b=common.launch(p)
    def ctx(seed=None,w=390,h=844):
        c=b.new_context(viewport={'width':w,'height':h},locale='ar-KW',has_touch=w<700,is_mobile=w<700,accept_downloads=True); common.route(c,[]); pg=c.new_page(); er=[]; pg.on('pageerror',lambda e:er.append(str(e)[:300])); pg.on('console',lambda m:m.type=='error' and 'Failed to load resource: net' not in m.text and 'integrity' not in m.text and er.append(m.text[:200]))
        pg.goto(U+'robots.txt'); pg.evaluate("s=>{for(const k in s)localStorage.setItem('habits-v2:'+k,JSON.stringify(s[k]))}",seed or {}); return c,pg,er
    g=lambda pg,k:pg.evaluate("k=>JSON.parse(localStorage.getItem('habits-v2:'+k))",k)
    chip=lambda pg,t:pg.locator('.lx-chips button',has_text=t).first.click()
    nxt=lambda pg:(pg.locator('.kh-nav .lx-btn').click(),pg.wait_for_timeout(250))
    # 1: من الرئيسية زائر يديد
    c,pg,er=ctx(); pg.goto(U+'index.html'); pg.wait_for_timeout(600); a=pg.locator('a[href="khitta.html"]:visible'); T('رابط بالرئيسية',a.count()==1,a.count()); a.first.click(); pg.wait_for_url('**/khitta.html'); pg.wait_for_timeout(500)
    T('مقفل بدون عادة',pg.locator('.kh-nav .lx-btn').is_disabled()); chip(pg,'أقرا كل يوم'); pg.wait_for_timeout(1000)
    T('سؤال 2',pg.locator('.kh h2').first.inner_text()=='متى ووين بتسويها؟'); T('التركيز على العنوان',pg.evaluate("document.activeElement.tagName")=='H2'); T('فوق',pg.evaluate('scrollY')==0); chip(pg,'9 بالليل'); chip(pg,'غرفتي'); pg.wait_for_timeout(1000); T('يقدر يحفظ من هني',pg.locator('.kh-now button').is_visible()); chip(pg,'أشرب قهوتي'); pg.wait_for_timeout(1000); chip(pg,'أقرا صفحة وحدة'); pg.wait_for_timeout(1000)
    pg.reload(); pg.wait_for_timeout(600); T('يكمل من مكانه بعد التحديث',pg.locator('.kh h2').first.inner_text()=='شنو مكافأتك بعدها؟'); chip(pg,'أشرب شي أحبه'); pg.wait_for_timeout(2000)
    t=pg.locator('.kh-plan').inner_text().replace('\u00a0',' '); 
    for x in ('أنا قارئ','راح أقرا كل يوم الساعة 9 بالليل في غرفتي','بعد ما أشرب قهوتي، راح أقرا','أقرا صفحة وحدة','أشرب شي أحبه'): T('بالخطة: '+x,x in t,t)
    # تعديل صف
    pg.locator('.kh-plan li button').nth(1).click(); pg.wait_for_timeout(300); T('زر الرجوع للخطة',pg.locator('.kh-nav .lx-btn').inner_text()=='احفظ وارجع لخطتك'); chip(pg,'5 العصر'); pg.wait_for_timeout(1000); T('انحفظ التعديل','الساعة 5 العصر' in pg.locator('.kh-plan').inner_text().replace('\u00a0',' '))
    # الصورة
    pg.get_by_role('button',name='نزّلها صورة').click(); pg.wait_for_timeout(1500); src=pg.locator('img[src^="blob:"]').first; T('طلعت الصورة',src.count()==1)
    d=pg.evaluate("()=>{const i=document.querySelector('img[src^=blob]'),c=document.createElement('canvas');c.width=i.naturalWidth;c.height=i.naturalHeight;c.getContext('2d').drawImage(i,0,0);return c.toDataURL('image/png').split(',')[1]}"); import base64; open('/tmp/khitta.png','wb').write(base64.b64decode(d)); pg.screenshot(path='/tmp/kq-share.png'); pg.locator('[role=dialog] button:visible',has_text='سكّر').last.click(); pg.wait_for_timeout(300)
    pg.get_by_role('button',name='سجّلها بعاداتي وابدأ اليوم').click(); pg.wait_for_url('**/my-habits.html*'); pg.wait_for_timeout(900)
    hs=g(pg,'my-habits:habits'); T('العادة انضافت',len(hs)==1 and hs[0]['name']=='أقرا كل يوم' and hs[0]['time']=='17:00' and hs[0]['stack']=='بعد ما أشرب قهوتي' and hs[0]['place']=='غرفتي' and hs[0]['twoMin']=='أقرا صفحة وحدة' and hs[0]['reward']=='أشرب شي أحبه' and hs[0]['identity']=='قارئ',hs)
    T('عاداتي مفتوحة','عاداتي تنفتح بعد' not in pg.inner_text('body')); T('تطلع بالصفحة','أقرا كل يوم' in pg.inner_text('body')); pg.screenshot(path='/tmp/kq-mh.png')
    T('جواب الدرس',g(pg,'first-law:intention')=={'action':'أقرا كل يوم','time':'5 العصر','location':'غرفتي'},g(pg,'first-law:intention'))
    pg.goto(U+'my-habits.html#tab=plan'); pg.reload(); pg.wait_for_timeout(700); T('خطتي','راح أقرا كل يوم الساعة 5 العصر في غرفتي' in pg.inner_text('body'),[l for l in pg.inner_text('body').split('\n') if 'أقرا' in l or 'متى' in l][:9]); 
    pg.goto(U+'intro.html'); pg.wait_for_timeout(700); T('المقدمة جاهزة',pg.locator('.lx-chips button[aria-pressed=true]',has_text='أقرا كل يوم').count()==1); T('ما يسأل عن تغيير العادة',pg.locator('.hc').count()==0)
    pg.goto(U+'first-law.html#step-2'); pg.wait_for_timeout(700); T('القانون الأول جاهز',pg.locator('.lx-line input').nth(1).input_value()=='5 العصر'); pg.goto(U+'third-law.html#step-3'); pg.wait_for_timeout(700); T('الدقيقتين جاهزة',pg.locator('.lx-chips button[aria-pressed=true]').count()>=1); T('ما يسأل',pg.locator('.hc').count()==0)
    pg.goto(U+'khitta.html'); pg.wait_for_timeout(500); T('يبدأ فاضي للعادة الثانية',pg.locator('.kh-nav .lx-btn').is_disabled())
    pg.locator('.kh-own input').first.fill('أستغفر بعد الصلاة'); pg.wait_for_timeout(200); nxt(pg); 
    for _ in range(4): nxt(pg)
    pg.wait_for_timeout(900); T('كمّلها للفاضي',pg.locator('.kh-plan b',has_text='كمّلها').count()==4,pg.locator('.kh-plan').inner_text()); pg.get_by_role('button',name='سجّلها بعاداتي وابدأ اليوم').click(); pg.wait_for_url('**/my-habits.html*'); pg.wait_for_timeout(600)
    T('عادة ثانية بدون ما تغير الدروس',len(g(pg,'my-habits:habits'))==2 and g(pg,'first-law:intention')['action']=='أقرا كل يوم' and g(pg,'my-habits:habits')[1]['emoji']=='🤲',g(pg,'my-habits:habits')); T('بدون أخطاء 1',not er,er); c.close()
    # 2: زائر خلص القانون الأول وما ضاف عادة
    c,pg,er=ctx({'first-law:intention':{'action':'أمشي','time':'بعد المغرب','location':'الممشى'},'index:identityData':{'outcome':'','process':'','identity':'شخص رياضي'},'third-law:smallGoal':'راح ألبس جوتي وأطلع.','done:index':True}); pg.goto(U+'khitta.html'); pg.wait_for_timeout(600); T('أجوبة الدروس جاهزة',pg.locator('.kh-own input').first.input_value()=='أمشي'); 
    for _ in range(5): nxt(pg)
    pg.wait_for_timeout(900); t=pg.locator('.kh-plan').inner_text().replace('\u00a0',' '); T('بعد المغرب بدون الساعة','راح أمشي بعد المغرب في الممشى' in t,t); T('بدون راح مكررة','ألبس جوتي وأطلع' in t and 'راح ألبس' not in t); c.close()
    # 3: خمس عادات
    c,pg,er=ctx({'my-habits:habits':[{'id':str(i),'name':f'عادة {i}','days':[0,1,2,3,4,5,6],'created':'2026-12-01'} for i in range(5)]}); pg.goto(U+'khitta.html'); pg.wait_for_timeout(500); chip(pg,'أنام مبجر'); pg.wait_for_timeout(1000)
    for _ in range(4): nxt(pg)
    pg.wait_for_timeout(500); pg.get_by_role('button',name='سجّلها بعاداتي وابدأ اليوم').click(); pg.wait_for_timeout(400); T('حد 5 عادات','وهذا الحد' in pg.inner_text('body') and len(g(pg,'my-habits:habits'))==5); T('بدون أخطاء 3',not er,er); c.close()
    # 4: القفل يعرض الطريق السريع
    c,pg,er=ctx(); pg.goto(U+'my-habits.html'); pg.wait_for_timeout(600); T('الاثنين بعاداتي الفاضية',pg.locator('a[href="khitta.html"]').count()==1 and pg.locator('a[href="khitta.html#tark"]').count()==1); pg.screenshot(path='/tmp/kq-gate.png'); c.close()
    for w,h in ((320,640),(1280,800),(768,1024)):
        c,pg,er=ctx({'khitta:draft':{'habit':'أقرا صفحة قرآن كل يوم بعد صلاة المغرب مع أهلي','me':'محافظ على وردي اليومي','time':'7 بالليل','place':'المسجد القريب من البيت','stack':'أصلي المغرب والعشا جماعة بالمسجد','tiny':'أقرا آية وحدة وأقفل المصحف','gift':'أشرب شاي وأرتاح مع أهلي'},'khitta:q':5},w,h); pg.goto(U+'khitta.html'); pg.wait_for_timeout(1500); T(f'فيض {w}',pg.evaluate('document.documentElement.scrollWidth-innerWidth')<=0); pg.screenshot(path=f'/tmp/kq-w{w}.png',full_page=True)
        for i in range(5): pg.evaluate("i=>localStorage.setItem('habits-v2:khitta:q',i)",i); pg.reload(); pg.wait_for_timeout(350); T(f'فيض {w}-{i}',pg.evaluate('document.documentElement.scrollWidth-innerWidth')<=0)
        T('بدون أخطاء '+str(w),not er,er); c.close()
    # 5: زاير مختار الكتابة القديمة من قبل النشرة 61. اختياره يتم مختار، والمحفوظ ما يتغير
    WAS='أنام '+'أبكر'; NEW='أنام مبجر'
    c,pg,er=ctx({'khitta:draft':{'habit':WAS,'me':'شخص ينام زين','time':'10 بالليل','place':'غرفتي','stack':'أفرّش أسناني','tiny':'أقفل الليت','gift':'أشرب شي أحبه'}}); pg.goto(U+'khitta.html'); pg.wait_for_timeout(500)
    T('القديم مختار',pg.locator('.lx-chips button[aria-pressed=true]',has_text=NEW).count()==1); T('خانة الكتابة فاضية',pg.locator('.kh-own input').first.input_value()==''); T('ما تغير بالفتح',g(pg,'khitta:draft')['habit']==WAS)
    for _ in range(5): nxt(pg)
    pg.wait_for_timeout(900); t=pg.locator('.kh-plan').inner_text(); T('خطته باجية',all(x in t for x in ('شخص ينام زين','غرفتي','أفرّش أسناني','أقفل الليت')),t); pg.get_by_role('button',name='سجّلها بعاداتي وابدأ اليوم').click(); pg.wait_for_url('**/my-habits.html*'); T('انحفظت عادة وحدة',len(g(pg,'my-habits:habits'))==1); T('بدون أخطاء 5',not er,er); c.close()
    # 6: عنده العادة بعاداتي بالاسم القديم وعليها أيام، واختار اليديدة: ما تتكرر، واسمها وأيامها مثل ما هي
    c,pg,er=ctx({'my-habits:habits':[{'id':'a1','name':WAS,'emoji':'😴','days':[0,1,2,3,4,5,6],'created':'2026-12-01'}],'my-habits:checks':{'2026-12-20':['a1']},'index:firstHabit':WAS,'first-law:intention':{'action':WAS,'time':'11 بالليل','location':'غرفتي'}}); pg.goto(U+'khitta.html'); pg.wait_for_timeout(500)
    k=pg.locator('.lx-chips button[aria-pressed=true]',has_text=NEW).count(); chip(pg,NEW) if k==0 else None; pg.wait_for_timeout(1000)
    for _ in range(5 if k else 4): nxt(pg)
    pg.wait_for_timeout(900); pg.get_by_role('button',name='سجّلها بعاداتي وابدأ اليوم').click(); pg.wait_for_url('**/my-habits.html*'); pg.wait_for_timeout(500); hs=g(pg,'my-habits:habits')
    T('ما تكررت',len(hs)==1 and hs[0]['id']=='a1' and hs[0]['name']==WAS and hs[0]['created']=='2026-12-01',hs); T('أيامه باجية',g(pg,'my-habits:checks')=={'2026-12-20':['a1']},g(pg,'my-habits:checks')); T('الدروس ما تغيرت',g(pg,'index:firstHabit')==WAS and g(pg,'first-law:intention')['action']==WAS); T('بدون أخطاء 6',not er,er); c.close()
    # 7: أترك عادة، من الرئيسية لين العداد. وأجوبته توصل للدروس
    c,pg,er=ctx(); pg.goto(U+'index.html'); pg.wait_for_timeout(600); pg.locator('a[href="khitta.html#tark"]:visible').first.click(); pg.wait_for_timeout(1200)
    for _ in range(5): pg.locator('.lx-chips button').first.click(); pg.wait_for_timeout(1000)
    pg.get_by_role('button',name='ابدأ العداد من اليوم').click(); pg.wait_for_url('**/my-habits.html*'); pg.wait_for_timeout(800); bs=g(pg,'my-habits:bad')
    T('عادة الترك انضافت',len(bs)==1 and all(bs[0][k] for k in('name','invisible','unattractive','difficult','instead','started')),bs); T('تطلع بأتركها',bs[0]['name'] in pg.inner_text('body')); T('الدروس عرفتها',g(pg,'first-law:invert')['habit']==bs[0]['name'] and g(pg,'third-law:invert')['devices']==[bs[0]['difficult']])
    pg.goto(U+'third-law.html#step-5'); pg.wait_for_timeout(700); T('القانون الثالث جاهز',pg.locator('.lx-try input').first.input_value()==bs[0]['name']); T('بدون أخطاء 7',not er,er)
    # يكتب «أترك ...» بخانة البناء: نقترح عليه خطة الترك
    pg.goto(U+'khitta.html'); pg.wait_for_timeout(500); pg.locator('.kh-own input').first.fill('أترك التدخين'); pg.wait_for_timeout(300); pg.get_by_role('button',name='سو خطة تركها').click(); pg.wait_for_timeout(900); T('تحول للترك',g(pg,'khitta:quit')['habit']=='التدخين' and 'تبعدها' in pg.inner_text('.kh'),g(pg,'khitta:quit')); c.close()
    b.close()
print('تمام',ok,'غلط',len(bad))
sys.exit(1 if bad else 0)
