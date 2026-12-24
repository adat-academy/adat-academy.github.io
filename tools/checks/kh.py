exec(open('/tmp/o3.py').read().split("    # زائر قديم")[0].replace("with S() as p:","p=S().start()\nif 1:"))
from PIL import Image
CSS=eval(open('/tmp/ov.py').read().split('CSS=')[1].split('\n')[0]);im=[]
SEED={'index:firstHabit':'أقرا','index:identityData':{'outcome':'','process':'','identity':'قارئ'},'first-law:intention':{'action':'أقرا','time':'9','location':'الصالة'},'first-law:stacking':{'current':'أشرب قهوتي','newAction':'أقرا'},'second-law:bundle':{'current':'أشرب قهوتي','need':'أقرا','want':'أشوف حلقة'},'third-law:friction':{'good':'أحط الكتاب على المخدة','bad':'أقفل التطبيق بوقت محدد'},'third-law:easy':{'habit':'أقرا','picks':['أحط الكتاب على المخدة'],'own':''},'third-law:smallGoal':'أقرا صفحة وحدة','fourth-law:contract':{'habit':'أقرا','partner':'أخوي','when':'كل يوم'},'first-law:invert':{'habit':'أسهر','cue':'','hide':'أشحن التلفون برا الغرفة'},'fourth-law:invert':{'habit':'أسهر','kd':'','mins':'90','times':'5'},'summary:good':{'target':'أقرا','time':'9','location':'الصالة'},'my-habits:habits':[{'id':'a','name':'أقرا','createdAt':'2026-12-20'}]}
def go(g,u):g.goto(U+u);g.add_style_tag(content=CSS);g.add_style_tag(url='http://localhost:8765/fa/css/all.min.css');g.wait_for_timeout(1200)
def shot(g,full=False):g.screenshot(path='/tmp/k.png',full_page=full);im.append(Image.open('/tmp/k.png').convert('RGB'))
g=new(SEED);go(g,'my-habits.html#tab=plan');g.locator('#plan').screenshot(path='/tmp/k.png');im.append(Image.open('/tmp/k.png').convert('RGB'))
g.locator('#plan button',has_text='شلون أسهّلها').click();g.wait_for_timeout(700);shot(g);g.locator('#pl-0').fill('أحط الكتاب يم القهوة');g.locator('[role=dialog] button[type=submit]').click();g.wait_for_timeout(700)
print('easy',g.locator('#plan button',has_text='شلون أسهّلها').inner_text().replace('\n',' '),get(g,'third-law:easy'))
g.locator('#plan button',has_text='خسارتها').click();g.wait_for_timeout(500);g.locator('#pl-2').fill('1.5');g.keyboard.press('Enter');g.wait_for_timeout(600);print('num',g.locator('#plan button',has_text='خسارتها').inner_text().replace('\n',' '))
g.locator('#plan button',has_text='متى ووين').click();g.wait_for_timeout(500);g.locator('#pl-0').fill('أتمرن');g.locator('[role=dialog] button[type=submit]').click();g.wait_for_timeout(1100);print('ask',g.locator('.hc').count() and g.locator('.hc').inner_text().replace('\n',' '));shot(g)
g.locator('.hc button').first.click();g.wait_for_timeout(700);print([x.replace('\n',' ') for x in g.locator('#plan button').all_inner_texts()]);print(g.locator('.hc').inner_text().replace('\n',' '))
A=g.locator('.hc a',has_text='ضيف')
if A.count():A.click();g.wait_for_timeout(1800);print('add',[x for x in g.locator('input[type=text]').evaluate_all('a=>a.map(x=>x.value)') if x][:2])
go(g,'third-law.html?k#step-2');print('lesson',[x.replace('\n',' ') for x in g.locator('.lx-out').all_inner_texts()],g.err)
d=dict(SEED);d['theme']='dark';g=new(d);go(g,'my-habits.html#tab=plan');g.locator('#plan').screenshot(path='/tmp/k.png');im.append(Image.open('/tmp/k.png').convert('RGB'));g.locator('#plan button').nth(1).click();g.wait_for_timeout(700);shot(g)
g=new({});go(g,'my-habits.html#tab=plan');print('empty',g.locator('#root').inner_text()[:120].replace('\n',' '),g.err);p.stop()
W=Image.new('RGB',(sum(x.width+10 for x in im),max(x.height for x in im)),'#777');X=0
for x in im:W.paste(x,(X,0));X+=x.width+10
W.save('/tmp/K.png')
