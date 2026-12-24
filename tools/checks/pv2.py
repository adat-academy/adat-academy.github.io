from playwright.sync_api import sync_playwright as S
with S() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome');e=[]
    for n in('index','intro','first-law','second-law','third-law','fourth-law','advanced-tactics','my-habits','summary','about'):
        g=b.new_page(viewport={'width':390,'height':844});g.on('pageerror',lambda x:e.append(n+str(x)));g.route('https://**',lambda r:r.abort());g.goto(f'file:///tmp/try/{n}.html');g.wait_for_timeout(700);print(n,len(g.evaluate('document.body.innerText')),end=' | ');g.close()
    print(e)
