import asyncio
from playwright.async_api import async_playwright
P={'intro.html':'index','first-law.html':'first-law','second-law.html':'second-law','third-law.html':'third-law','fourth-law.html':'fourth-law','advanced-tactics.html':'advanced-tactics'}
G="k=>localStorage.getItem('habits-v2:done:'+k)"
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
    async def new():
        c=await b.new_context(bypass_csp=True,service_workers='block',viewport={'width':390,'height':844},device_scale_factor=2)
        await c.route('https://**',lambda r:r.abort()); g=await c.new_page(); g.errs=[]; g.on('pageerror',lambda e:g.errs.append(str(e))); return c,g
    async def go(g,u):
        await g.goto('http://localhost:8765/site/'+u); await g.add_style_tag(url='http://localhost:8765/fa/css/all.min.css'); await g.wait_for_timeout(900)
    async def ans(g,i):
        await g.locator(f'#q-{i} .grid button').first.click(); await g.wait_for_timeout(80)
    c,g=await new()
    for u,k in P.items():
        await go(g,u+'#step-9'); n=await g.locator('[id^="q-"]').count()
        l0=await g.get_by_role('button',name='وينحسب لك الدرس').inner_text(); fin0=await g.get_by_role('button',name='خلصت').count()
        if u=='first-law.html':
            await g.get_by_role('button',name='وينحسب لك الدرس').scroll_into_view_if_needed(); await g.wait_for_timeout(500); await g.screenshot(path='/tmp/f1.png')
        for i in range(n-1): await ans(g,i)
        l1=await g.get_by_role('button',name='وينحسب لك الدرس').inner_text(); d1=await g.evaluate(G,k)
        await ans(g,n-1); await g.wait_for_timeout(300); d2=await g.evaluate(G,k); fin=await g.get_by_role('button',name='خلصت').count()
        if u=='first-law.html':
            await g.get_by_role('button',name='خلصت').scroll_into_view_if_needed(); await g.wait_for_timeout(500); await g.screenshot(path='/tmp/f2.png')
        print(u,n,l0.strip(),fin0,'|',l1.strip(),d1,'|',d2,fin,g.errs)
        if u=='first-law.html':
            await go(g,'my-habits.html'); print('unlocked without pressing:', await g.get_by_text('عاداتي تنفتح بعد').count()==0)
    # retake keeps done and button
    await go(g,'second-law.html#step-9'); await g.get_by_role('button',name='جاوبه مرة ثانية').click(); await g.wait_for_timeout(300); print('retake', await g.evaluate(G,'second-law'), 'btn', await g.get_by_role('button',name='خلصت').count())
    await g.reload(); await g.wait_for_timeout(700); print('after reload finish btn', await g.get_by_role('button',name='خلصت').count()); await g.get_by_role('button',name='خلصت').click(); await g.wait_for_timeout(1200); print('celebration', await g.locator('[role=dialog]').count(), g.errs)
    # scroll button
    c,g=await new(); await go(g,'third-law.html#step-9'); await ans(g,0); await g.get_by_role('button',name='وينحسب لك الدرس').click(); await g.wait_for_timeout(1200); print('q-1 top', await g.evaluate("document.getElementById('q-1').getBoundingClientRect().top"))
    # old visitor answered all before, never pressed
    c,g=await new(); await go(g,'about.html'); await g.evaluate("localStorage.setItem('habits-v2:index:quiz',JSON.stringify({0:0,1:0,2:0,3:0,4:0,5:0,6:0,7:0}))"); await go(g,'intro.html'); print('retro', await g.evaluate(G,'index'))
    await go(g,'first-law.html'); print('unnamed btns', await g.evaluate("[...document.querySelectorAll('button')].filter(b=>b.offsetWidth&&!b.innerText.trim()&&!b.ariaLabel).length"), await g.evaluate("[...document.querySelectorAll('button[aria-label^=\"امسح\"]')].map(b=>b.ariaLabel)[0]"))
    # dark
    c,g=await new(); await go(g,'advanced-tactics.html#step-9'); await g.get_by_role('button',name='وينحسب لك الدرس').scroll_into_view_if_needed(); await g.wait_for_timeout(400); await g.screenshot(path='/tmp/f3.png')
    await b.close()
asyncio.run(main())
