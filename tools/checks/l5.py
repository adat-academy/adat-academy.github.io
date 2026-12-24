from playwright.sync_api import sync_playwright as S
from PIL import Image
src=open('/tmp/ov.py').read();CSS=eval(src.split('CSS=')[1].split('\n')[0]);JS=src.split("JS='''")[1].split("'''")[0]
def sheet(fs,o):
    im=[Image.open(f).convert('RGB') for f in fs];W=Image.new('RGB',(sum(x.width+10 for x in im),max(x.height for x in im)),'#777');X=0
    for x in im:W.paste(x,(X,0));X+=x.width+10
    W.save(o)
with S() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome')
    for name,w,dark,rm in(('m',390,0,0),('d',390,1,0),('s',320,0,1),('w',1280,0,0)):
        c=b.new_context(bypass_csp=True,service_workers='block',viewport={'width':w,'height':844},reduced_motion='reduce' if rm else 'no-preference');c.route('https://**',lambda r:r.abort());g=c.new_page();e=[];g.on('pageerror',lambda x:e.append(str(x)))
        c.add_init_script("if(location.protocol!='about:'&&!localStorage.z){localStorage.z=1;const s=(k,v)=>localStorage.setItem('habits-v2:'+k,JSON.stringify(v));s('index:firstHabit','أدرس');s('first-law:intention',{action:'أدرس',time:'5',location:'الصالة'});s('first-law:stacking',{current:'أشرب قهوتي',newAction:'أدرس'});s('first-law:invert',{habit:'أسهر وأنا وراي دوام',hide:'x'});"+("s('theme','dark')" if dark else '')+"}")
        g.goto('http://localhost:8765/site/second-law.html');g.add_style_tag(content=CSS);g.add_style_tag(url='http://localhost:8765/fa/css/all.min.css');g.add_style_tag(content='.tabbar{visibility:hidden}header.sticky{position:static!important}');fs=[]
        def sh(k):
            f=f'/tmp/T{name}{k}.png';g.evaluate('scrollTo(0,0)');g.wait_for_timeout(200);g.screenshot(path=f,full_page=True);fs.append(f)
            for x in g.evaluate(JS):print(name,k,x)
            if g.evaluate('document.documentElement.scrollWidth>innerWidth'):print(name,k,'overflow')
        nx=lambda:(g.locator('button:visible',has_text='التالي').last.click(),g.wait_for_timeout(1300))
        ch=lambda t:(g.locator('.lx-chips button',has_text=t).first.click(),g.wait_for_timeout(150))
        g.wait_for_timeout(900);g.locator('.lx-art .lx-btn').click()
        if name=='m':g.evaluate('scrollTo(0,0)')
        for i,ms in enumerate((2600,2900,3500)):
            g.wait_for_timeout(ms);print(g.locator('.gf-say').inner_text()) if name=='m' else 0
            if name=='m':g.locator('.lx-art').screenshot(path=f'/tmp/G{i}.png')
        g.wait_for_timeout(600);ch('حلقة');sh('1b');nx();g.wait_for_timeout(1500);sh('2a');g.locator('.lx-ex summary').click();g.wait_for_timeout(600);ch('كوب شاي');g.wait_for_timeout(900);sh('2');nx()
        
        if name=='m':
            B=g.locator('.lx-chips button')
            for i in range(6):B.nth(i).click();g.wait_for_timeout(60)
            g.wait_for_timeout(1000);g.locator('.lx-art svg').screenshot(path='/tmp/C0.png')
            for i in range(4):B.nth(i).click()
            g.wait_for_timeout(1300);g.locator('.lx-art svg').screenshot(path='/tmp/C1.png');print(g.locator('.lx-out').first.inner_text())
            for i in(4,5):B.nth(i).click()
        ch('يتمرنون');ch('يقرون');ch('يسهرون');g.locator('.lx-ex summary').click();g.wait_for_timeout(500);g.locator('.lx-ex input').fill('أخوي');ch('نذكّر');g.wait_for_timeout(1200);sh('3');nx()
        if name=='m':sh('4a')
        ch('أدرس');ch('ينفعني');g.wait_for_timeout(1200);g.locator('.lx-art svg').screenshot(path='/tmp/N0.png');ch('صلاة الليل');g.wait_for_timeout(900);g.locator('.lx-art svg').screenshot(path='/tmp/N1.png');ch('شرف');g.wait_for_timeout(1600);sh('4b');nx()
        if name=='m':sh('5a')
        ch('نومي');ch('صحتي');ch('تركيزي');g.wait_for_timeout(1500);sh('5b');print(name,'dis',g.locator('.lx-chips button:disabled').count());g.locator('.lx-ex summary').click();g.wait_for_timeout(600);ch('عشان أرتاح');g.wait_for_timeout(300);ch('أتمدد');g.wait_for_timeout(1000);sh('5c');nx();sh('6')
        g.locator('.fm-play').click();cap=[]
        for i in range(7):g.wait_for_timeout(2700);cap.append(g.locator('.fm-cap').inner_text());g.locator('.fm').screenshot(path=f'/tmp/U{name}{i}.png');g.wait_for_timeout(2500)
        print(name,cap,g.evaluate("localStorage['habits-v2:second-law:invert']"),e)
        sheet(fs,f'/tmp/T{name}.png');sheet([f'/tmp/U{name}{i}.png' for i in range(7)],f'/tmp/U{name}.png')
    sheet(['/tmp/N0.png','/tmp/N1.png','/tmp/G0.png','/tmp/G1.png','/tmp/G2.png'],'/tmp/G.png')
