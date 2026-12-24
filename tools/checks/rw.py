exec(open('/tmp/o3.py').read().split("    # زائر قديم")[0].replace("with S() as p:","p=S().start()\nif 1:"))
from PIL import Image
from datetime import date,timedelta as td
CSS=eval(open('/tmp/ov.py').read().split('CSS=')[1].split('\n')[0]);im=[];T=date.today();D=lambda n:(T-td(n)).isoformat()
wd=lambda d:(d.weekday()+1)%7
def go(g,u='my-habits.html#tab=today'):g.goto('about:blank');g.goto(U+u);g.add_style_tag(content=CSS);g.add_style_tag(url='http://localhost:8765/fa/css/all.min.css');g.wait_for_timeout(1200)
def shot(g):g.locator('#today').scroll_into_view_if_needed();g.locator('#today').screenshot(path='/tmp/k.png');x=Image.open('/tmp/k.png').convert('RGB');im.append(x.crop((0,0,x.width,min(x.height,560))))
def base(checks,**h):return {'done:first-law':True,'fourth-law:reward':{'habit':'أقرا','gift':'أشرب شي أحبه'},'fourth-law:comeback':'أقرا صفحة وحدة','my-habits:habits':[{'id':'a','name':'أقرا','emoji':'📖','created':D(6),'days':[0,1,2,3,4,5,6],'remAsked':True,**h}],'my-habits:checks':{'a':{k:True for k in checks}}}
M=lambda g:g.locator('[role=group][aria-label^="رجعة"]')
txt=lambda g:M(g).inner_text().replace('\n',' | ') if M(g).count() else None

R=lambda g:g.locator('[role=group][aria-label^="مكافأة"]')
rt=lambda g:R(g).inner_text().replace('\n',' | ') if R(g).count() else None
S_=lambda g:g.locator('[role=dialog] button[type=submit]').click()
tick=lambda g:(g.locator('.hc-check').first.click(),g.wait_for_timeout(500))
g=new(base([D(1)]));go(g);print('0 before',rt(g));tick(g);print('1 reward',rt(g));shot(g)
R(g).locator('button',has_text='غيّرها').click();g.wait_for_timeout(200);shot(g);g.wait_for_timeout(9500);print('2 stays while editing',R(g).count())
R(g).locator('input').fill('أتمشى شوي');g.keyboard.press('Enter');g.wait_for_timeout(500);print('3 changed',rt(g),get(g,'fourth-law:reward'),get(g,'my-habits:habits')[0].get('reward'))
g.wait_for_timeout(9500);print('4 hides itself',rt(g));tick(g);print('5 untick',rt(g));tick(g);print('  tick again',rt(g));R(g).locator('button[aria-label^="سكّر"]').click();g.wait_for_timeout(200);print('  closed',rt(g));go(g);print('  reload quiet',rt(g))
go(g,'my-habits.html?p#tab=plan');g.locator('#plan button',has_text='مكافأتي').click();g.wait_for_timeout(500);g.locator('#pl-1').fill('أشوف حلقة');S_(g);g.wait_for_timeout(500);go(g);tick(g);tick(g);print('6 from plan',rt(g),get(g,'my-habits:habits')[0]['reward'])
R(g).locator('button',has_text='غيّرها').click();R(g).locator('input').fill('');g.keyboard.press('Enter');g.wait_for_timeout(400);print('7 emptied',rt(g),get(g,'fourth-law:reward'));go(g);tick(g);tick(g);print('  still empty',rt(g))
g=new(base([D(1)]));go(g);g.locator('.hc-card button').first.click();g.wait_for_timeout(900);g.locator('[role=dialog] button').filter(has_text='عد').last.click();g.wait_for_timeout(1200);print('8 sheet',g.locator('#hs-two').input_value(),'/',g.locator('#hs-reward').input_value());g.locator('#hs-two').fill('');g.locator('#hs-reward').fill('أقعد بالحوش');g.locator('[role=dialog] form button[type=submit]').click();g.wait_for_timeout(700);print('  saved',get(g,'fourth-law:reward')['gift'],repr(get(g,'fourth-law:comeback')));tick(g);print('  ',rt(g))
d=base([]);d['my-habits:habits']=[];d['my-habits:checks']={};d['fourth-law:invert']={};g=new(d);go(g,'fourth-law.html#step-5');g.locator('.lx-go').click();g.wait_for_timeout(1800);print('9 add from law4',g.locator('#hs-name').input_value(),'/',g.locator('#hs-two').input_value(),'/',g.locator('#hs-reward').input_value());g.screenshot(path='/tmp/k.png');im.append(Image.open('/tmp/k.png').convert('RGB'));g.locator('[role=dialog] form button[type=submit]').click();g.wait_for_timeout(1500);h=get(g,'my-habits:habits')[0];print('  saved',h['name'],h['twoMin'],h['reward'],g.err)
g=new(base([D(1)],name='أتمرن'));go(g);tick(g);print('10 other habit, no reward',rt(g))
g=new(base([D(1)],name='أتمرن',reward='آخذ شاور'));go(g);tick(g);print('11 own reward',rt(g));R(g).locator('button',has_text='غيّرها').click();R(g).locator('input').fill('أرتاح');g.keyboard.press('Enter');g.wait_for_timeout(300);print('  lesson untouched',get(g,'fourth-law:reward')['gift'])
d=base([D(1)]);d['my-habits:habits'].append({'id':'b','name':'أمشي','created':D(5),'reward':'شاي'});g=new(d);go(g);tick(g);g.locator('.hc-check').nth(1).click();g.wait_for_timeout(500);print('12 second replaces',R(g).count(),rt(g))
g=new(base([D(2)]));go(g);tick(g);print('13 missed then done',M(g).count(),rt(g))
g=new({'done:first-law':True,'my-habits:habits':[{'id':'z','name':'أدرس'}],'my-habits:checks':{}});go(g);tick(g);print('14 old visitor',rt(g),g.err)
d=base([D(1)]);d['theme']='dark';g=new(d);go(g);tick(g);shot(g);g.set_viewport_size({'width':320,'height':700});g.wait_for_timeout(300);print('320',g.evaluate('document.documentElement.scrollWidth>innerWidth'),g.err);p.stop()
W=Image.new('RGB',(sum(x.width+10 for x in im),max(x.height for x in im)),'#777');X=0
for x in im:W.paste(x,(X,0));X+=x.width+10
W.save('/tmp/RW.png')
