import asyncio,json
from playwright.async_api import async_playwright
P={'intro.html':'index','first-law.html':'first-law','second-law.html':'second-law','third-law.html':'third-law','fourth-law.html':'fourth-law','advanced-tactics.html':'advanced-tactics'}
def Q(k): t=open(f'@REPO@/src/pages/quiz-{k}.js').read(); return json.loads(t[20:].rstrip().rstrip(';'))
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
    tot=0
    for u,k in P.items():
      for pick in range(4):
        c=await b.new_context(bypass_csp=True,service_workers='block',viewport={'width':390,'height':844},device_scale_factor=2)
        await c.route('https://**',lambda r:r.abort()); g=await c.new_page(); errs=[]; g.on('pageerror',lambda e:errs.append(str(e)))
        await g.goto('http://localhost:8765/site/'+u+'#step-9'); await g.add_style_tag(url='http://localhost:8765/fa/css/all.min.css'); await g.wait_for_timeout(700)
        for i,q in enumerate(Q(k)):
            box=g.locator(f'#q-{i}'); o=q['options'][pick]
            await box.locator('.grid button').filter(has=g.get_by_text(o,exact=True)).click(); await g.wait_for_timeout(60)
            t=await box.inner_text()
            ok=('كفو' in t) if pick==q['answer'] else (q['why'][str(pick)] in t)
            tot+=ok
            if not ok: print('BAD',k,i,pick)
            if (k,i,pick) in (('third-law',2,2),('fourth-law',2,0),('advanced-tactics',3,2)): await g.evaluate(f"document.getElementById('q-{i}').scrollIntoView({{block:'start'}})"); await g.wait_for_timeout(700); await g.screenshot(path=f'/tmp/qz_{k}.png')
        if errs: print(k,errs)
        await c.close()
    print('checked ok',tot,'of 120'); await b.close()
asyncio.run(main())
