exec(open('/tmp/o3.py').read().split("    # زائر قديم")[0].replace("with S() as p:","p=S().start()\nif 1:"))
import datetime as D
T=D.date.today();dy=lambda n:(T-D.timedelta(n)).isoformat()
B={'done:index':True,'done:first-law':True}
def go(x,tab=''):
    g=new({**B,**x});g.goto(U+'my-habits.html'+tab);g.wait_for_timeout(1000);return g
g=go({'first-law:intention':{'action':'أقرا كتاب','time':'9','location':''}});g.locator('button',has_text='ضيفها').first.click();g.wait_for_timeout(600);D1=g.locator('[role=dialog]');print('ambiguous:',[l for l in D1.inner_text().split('\n') if 'كتبت' in l],D1.locator('[aria-checked=true]').all_inner_texts())
D1.locator('[role=radio]',has_text='💪').click();D1.locator('#hs-name').fill('أصلي الليل');print('picked stays',D1.locator('[aria-label="رمز العادة"] [aria-checked=true]').inner_text());D1.locator('button[type=submit]').click();g.wait_for_timeout(900);print(get(g,'my-habits:habits'),[l for l in g.locator('[role=dialog]').inner_text().split('\n') if '·' in l],g.err)
g=go({});g.locator('button',has_text='اكتبها بنفسك').first.click();g.wait_for_timeout(500);g.locator('#hs-name').fill('أشرب ماي');print('auto',g.locator('[aria-label="رمز العادة"] [aria-checked=true]').inner_text())
g=go({'my-habits:habits':[{'id':'a','name':'أقرا','emoji':'⭐','created':dy(1),'days':[0,1,2,3,4,5,6],'stack':'بعد ما أشرب قهوتي'}]});print('old habit keeps star',g.locator('.hc-card').inner_text().replace('\n',' | '))
g=go({'first-law:invert':{'habit':'أسهر على التلفون','hide':'أشحن التلفون برا'},'second-law:invert':{'habit':'','c1':'نومي','c2':'وقتي','c3':''},'third-law:friction':{'good':'','bad':'أقفل التطبيق'},'fourth-law:invert':{'times':'5','mins':'60','kd':''}},'#tab=bad');g.locator('button',has_text='ضيفها وابدأ').click();g.wait_for_timeout(700);I=g.locator('[role=dialog] input[type=text]');print('bad',[I.nth(i).input_value() for i in range(I.count())]);g.locator('[role=dialog] button[type=submit]').click();g.wait_for_timeout(900);print(get(g,'my-habits:bad') or 'saved?',g.locator('.bd-card').inner_text()[:120].replace('\n',' | '),g.err);print('no repeat',g.locator('text=كتبتها بالدروس').count())
for n in(0,2,4):
    g=go({'my-habits:habits':[{'id':'a','name':'أقرا','emoji':'📖','created':dy(n),'days':[0,1,2,3,4,5,6]}],'my-habits:checks':{'a':{dy(0):True}}});dot=g.locator('[aria-label="عندك مراجعة"]').count();g.locator('[role=tab]').nth(1).click();g.wait_for_timeout(400);print(n,'days dot',dot,g.locator('body').inner_text().split('تعلمت.')[1][:60].split())
print(g.err);p.stop()
