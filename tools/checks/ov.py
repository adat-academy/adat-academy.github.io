from playwright.sync_api import sync_playwright as S
import sys
CSS=''.join(f"@font-face{{font-family:Tajawal;font-weight:{w};src:url(http://localhost:8765/tj/files/tajawal-{s}-{w}-normal.woff2);unicode-range:{u}}}" for w in(400,500,700,900) for s,u in(('arabic','U+0600-06FF,U+200C-200E,U+FB50-FDFF,U+FE70-FEFC'),('latin','U+0000-00FF,U+2000-206F')))
JS='''()=>[...document.querySelectorAll('h1,h2,h3,h4,p,span,a,button,li')].filter(e=>e.offsetWidth&&[...e.childNodes].some(n=>n.nodeType==3&&n.textContent.trim())).map(e=>{const s=getComputedStyle(e),r=document.createRange();r.selectNodeContents(e);const l=new Set([...r.getClientRects()].map(x=>Math.round(x.bottom/8)));return [e.innerText.slice(0,40),parseFloat(s.lineHeight)/parseFloat(s.fontSize),l.size,parseFloat(s.fontSize)]}).filter(x=>x[2]>1&&x[1]<1.22&&x[3]>=20)'''
with S() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome')
    for w,h in((844,390),(1024,768),(1280,800),(1536,864)):
        c=b.new_context(bypass_csp=True,service_workers='block',viewport={'width':w,'height':h});c.route('https://**',lambda r:r.abort());g=c.new_page()
        for u in['index.html','about.html','summary.html','my-habits.html']+[f'{l}.html#step-{i}' for l in('intro','first-law','second-law','third-law','fourth-law','advanced-tactics') for i in range(1,7)]:
            if w==1536 and u!='index.html':continue
            g.goto('about:blank');g.goto('http://localhost:8765/site/'+u);g.add_style_tag(content=CSS);g.wait_for_timeout(350)
            for x in g.evaluate(JS):print(w,u,x)
            if g.evaluate('document.documentElement.scrollWidth>innerWidth'):print(w,u,'overflow')
            if u=='index.html':
                g.add_style_tag(url='http://localhost:8765/fa/css/all.min.css');H=g.evaluate('document.documentElement.scrollHeight');g.set_viewport_size({'width':w,'height':H});g.wait_for_timeout(2500);g.screenshot(path=f'/tmp/w{w}.png');g.set_viewport_size({'width':w,'height':h})
    c=b.new_context(bypass_csp=True,service_workers='block',viewport={'width':390,'height':4000});c.route('https://**',lambda r:r.abort());g=c.new_page();g.goto('http://localhost:8765/site/index.html');g.add_style_tag(content=CSS);g.add_style_tag(url='http://localhost:8765/fa/css/all.min.css');g.wait_for_timeout(2500);g.screenshot(path='/tmp/w390.png')
