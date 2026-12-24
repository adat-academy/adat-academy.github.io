from playwright.sync_api import sync_playwright as S
import json
U='http://localhost:8765/site/'
with S() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome')
    def new(d):
        c=b.new_context(service_workers='block',viewport={'width':390,'height':844});c.route('https://**',lambda r:r.abort());g=c.new_page();g.err=[];g.on('pageerror',lambda x:g.err.append(str(x)))
        c.add_init_script("if(location.protocol!='about:'&&!localStorage.z){localStorage.z=1;const d="+json.dumps(d)+";for(const k in d)localStorage.setItem('habits-v2:'+k,JSON.stringify(d[k]))}");return g
    get=lambda g,k:g.evaluate("k=>JSON.parse(localStorage['habits-v2:'+k]||'null')",k)
    # زائر قديم عنده أجوبة من الدرس القديم
    g=new({'third-law:actions':[{'id':1,'text':'x','isAction':False,'status':'correct'}],'third-law:friction':{'good':'أجهز لبس النادي','bad':'أمسح تطبيق المطاعم'},'third-law:bigGoal':'أركض 5 كيلو','third-law:smallGoal':'راح ألبس جوتي الرياضة وأوقف عند الباب بس.','third-law:autoTools':[{'id':1,'text':'a','checked':True},{'id':6,'text':'b','checked':True}],'third-law:invert':{'devices':['أقفل التطبيقات بتطبيق حجب بوقت محدد'],'own':''},'first-law:intention':{'action':'أتمرن','time':'','location':''}})
    for i in(2,3,4,5,6):
        g.goto(U+f'third-law.html?o{i}#step-{i}');g.wait_for_timeout(900);print('old',i,[x.replace('\n',' ') for x in g.locator('.lx-out').all_inner_texts()])
    print([x.replace('\n',' ') for x in g.locator('.pl li').all_inner_texts()],g.err,get(g,'third-law:friction'))
    # زائر ما كتب شي
    g=new({})
    for i in(1,2,3,4,5,6):g.goto(U+f'third-law.html?n{i}#step-{i}');g.wait_for_timeout(700);print('empty',i,g.locator('.lx-hero h2').inner_text(),g.err)
    # تغيير العادة من القانون الثالث
    g=new({'index:firstHabit':'أدرس','first-law:intention':{'action':'أدرس','time':'5','location':''},'second-law:bundle':{'current':'','need':'أدرس','want':''}})
    g.goto(U+'third-law.html?h#step-2');g.wait_for_timeout(900);I=g.locator('.lx-try input').first;I.fill('أتمرن');I.blur();g.wait_for_timeout(700);print(g.locator('.hc').inner_text().replace('\n',' '));g.locator('.hc button').first.click();g.wait_for_timeout(500);print(get(g,'index:firstHabit'),get(g,'second-law:bundle')['need'],get(g,'third-law:easy')['habit'],get(g,'third-law:bigGoal'),g.err)
    g.goto(U+'my-habits.html#tab=plan');g.wait_for_timeout(900);print(g.err)
