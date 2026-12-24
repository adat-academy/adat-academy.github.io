exec(open('/tmp/o3.py').read().split("    # زائر قديم")[0].replace("with S() as p:","p=S().start()\nif 1:"))
from PIL import Image
from datetime import date,timedelta as td
CSS=eval(open('/tmp/ov.py').read().split('CSS=')[1].split('\n')[0]);im=[];T=date.today();D=lambda n:(T-td(n)).isoformat()
wd=lambda d:(d.weekday()+1)%7
def go(g,u='my-habits.html#tab=today'):g.goto('about:blank');g.goto(U+u);g.add_style_tag(content=CSS);g.add_style_tag(url='http://localhost:8765/fa/css/all.min.css');g.wait_for_timeout(1200)
def shot(g):g.locator('#today').scroll_into_view_if_needed();g.locator('#today').screenshot(path='/tmp/k.png');x=Image.open('/tmp/k.png').convert('RGB');im.append(x.crop((0,0,x.width,min(x.height,720))))
def base(checks,**h):return {'done:first-law':True,'fourth-law:reward':{'habit':'أقرا','gift':'x'},'fourth-law:comeback':'أقرا صفحة وحدة','my-habits:habits':[{'id':'a','name':'أقرا','emoji':'📖','created':D(6),'days':[0,1,2,3,4,5,6],'remAsked':True,**h}],'my-habits:checks':{'a':{k:True for k in checks}}}
M=lambda g:g.locator('[role=group][aria-label^="رجعة"]')
txt=lambda g:M(g).inner_text().replace('\n',' | ') if M(g).count() else None
g=new(base([D(2),D(3)]));go(g);print('1 missed',txt(g));shot(g)
M(g).locator('button',has_text='غيّرها').click();g.wait_for_timeout(300);shot(g);M(g).locator('input').fill('أقرا سطرين');g.keyboard.press('Enter');g.wait_for_timeout(500);print('2 changed',txt(g),get(g,'my-habits:habits')[0]['twoMin'],get(g,'fourth-law:comeback'));go(g);print('  reload',txt(g))
go(g,'my-habits.html?p#tab=plan');g.locator('#plan button',has_text='إذا طافني').click();g.wait_for_timeout(500);g.locator('#pl-0').fill('أفتح الكتاب');g.locator('[role=dialog] button[type=submit]').click();g.wait_for_timeout(500);go(g);print('3 changed from plan',txt(g))
M(g).locator('button',has_text='غيّرها').click();M(g).locator('button',has_text='إلغاء').click();g.wait_for_timeout(200);print('4 cancel',txt(g))
M(g).locator('button',has_text='غيّرها').click();M(g).locator('input').fill('');g.keyboard.press('Enter');g.wait_for_timeout(400);print('5 emptied',txt(g))
M(g).locator('button[aria-label^="سكّر"]').click();g.wait_for_timeout(300);print('6 closed',txt(g),g.locator('.hc-card').inner_text().replace('\n',' | '));go(g);print('  reload',txt(g))
g=new(base([D(2),D(3)]));go(g);M(g).locator('button',has_text='ونسيت').click();g.wait_for_timeout(500);print('7 forgot',txt(g),sorted(get(g,'my-habits:checks')['a']))
g=new(base([D(2)]));go(g);g.locator('.hc-check').click();g.wait_for_timeout(400);print('8 done today',txt(g));g.locator('.hc-check').click();g.wait_for_timeout(400);print('  undo',txt(g) is not None)
g=new(base([D(5)]));go(g);print('9 many',txt(g))
g=new(base([D(1)]));go(g);print('10 not missed',txt(g))
g=new(base([],created=D(0)));go(g);print('11 first day',txt(g))
g=new(base([D(9)],created=D(10),days=[wd(T),wd(T-td(3))]));go(g);print('12 some days',txt(g))
g=new(base([D(2)],name='أتمرن'));go(g);print('13 other habit no text',txt(g));shot(g)
g=new(base([D(2)],days=[wd(T-td(1)),wd(T-td(2))]));go(g);print('14 off today',txt(g))
d=base([D(2)]);d['theme']='dark';g=new(d);go(g);shot(g);g.set_viewport_size({'width':320,'height':700});g.wait_for_timeout(400);print('320 overflow',g.evaluate('document.documentElement.scrollWidth>innerWidth'));shot(g)
g=new({'done:first-law':True,'third-law:smallGoal':'راح أبطل الدفتر.','first-law:intention':{'action':'أدرس'},'my-habits:habits':[{'id':'z','name':'أدرس'}],'my-habits:checks':{'z':{D(2):True}}});go(g);print('15 old data',txt(g),g.err)
g=new({'done:first-law':True,**{k:v for k,v in base([D(2)]).items() if k!='fourth-law:comeback'},'third-law:smallGoal':'أقرا صفحة'});go(g);print('16 from law3',txt(g));M(g).locator('button',has_text='غيّرها').click();M(g).locator('input').fill('');g.keyboard.press('Enter');g.wait_for_timeout(400);print('  emptied stays empty',txt(g))
d=base([D(2)]);d['my-habits:habits']=d['my-habits:habits']+[{'id':'b','name':'أمشي','created':D(5),'twoMin':'ألبس جوتي'}];d['my-habits:checks']['b']={D(3):True};g=new(d);go(g);print('17 two habits',M(g).count());M(g).nth(1).locator('button',has_text='غيّرها').click();M(g).nth(1).locator('input').fill('أطلع من الباب');g.keyboard.press('Enter');g.wait_for_timeout(400);print([x['twoMin'] if 'twoMin' in x else None for x in get(g,'my-habits:habits')],get(g,'fourth-law:comeback'));M(g).nth(0).locator('button[aria-label^="سكّر"]').click();g.wait_for_timeout(300);print('  after closing one',M(g).count(),g.err)
g=new({});go(g);print('18 locked visitor',g.locator('#root').inner_text()[:25],g.err);p.stop()
W=Image.new('RGB',(sum(x.width+10 for x in im),max(x.height for x in im)),'#777');X=0
for x in im:W.paste(x,(X,0));X+=x.width+10
W.save('/tmp/MS.png')
