# الوضع الليلي والنهاري: كل كلام بكل صفحة لازم ينقرا. نصور الصفحة بدون الكلام، ونقارن لون كل كلمة باللي وراها فعلاً
# (حتى لو خلفيتها تدرّج أو رسمة). ينشغل قبل كل نشرة: python3 tools/checks/daken.py [مجلد المشروع]
import sys, os, io, re, json, mimetypes, datetime
from PIL import Image
from playwright.sync_api import sync_playwright
R = sys.argv[1] if len(sys.argv) > 1 and os.path.isdir(sys.argv[1]) else os.path.abspath(os.path.join(os.path.dirname(__file__), '../..')); D = R + '/dist/'; B = 'https://adat-academy.github.io/'; P = 'habits-v2:'
bad = {}; n = [0]
FX = {k: v for k, v in json.load(open(R + '/tools/checks/fixture-finished.json', encoding='utf8')).items() if k.startswith(P)}
d = lambda k: str(datetime.date.today() - datetime.timedelta(days=k)); J = lambda v: json.dumps(v, ensure_ascii=False); A = [0, 1, 2, 3, 4, 5, 6]
MINE = {**FX, P + 'my-habits:habits': J([{'id': 'a', 'name': 'أقرا', 'emoji': '📖', 'days': A, 'created': d(9), 'time': '21:00', 'remAsked': True}, {'id': 'b', 'name': 'أمشي', 'emoji': '🏃', 'days': A, 'created': d(9), 'remAsked': True}]), P + 'my-habits:checks': J({'a': {d(1): True, d(0): True}}),
    P + 'my-habits:bad': J([{'id': 'c', 'name': 'أسهر على التلفون', 'emoji': '📱', 'started': d(9), 'invisible': 'بعيد', 'slips': [{'d': d(4), 'feel': '😐 ملل', 'where': 'البيت', 'h': 22}, {'d': d(3), 'feel': '😐 ملل', 'where': 'البيت', 'h': 22}]}]), P + 'my-habits:muhasaba': J({d(1 if datetime.datetime.now().hour >= 4 else 2): {'good': 'صليت', 'less': 'سهرت'}}), P + 'my-habits:program': J({'start': d(3), 'done': {'1': d(3)}})}
def route(r):
    u = r.request.url
    if u.startswith(B):
        f = D + (u[len(B):].split('?')[0].split('#')[0] or 'index.html')
        if os.path.isfile(f): return r.fulfill(status=200, body=open(f, 'rb').read(), headers={'content-type': (mimetypes.guess_type(f)[0] or 'text/plain') + '; charset=utf-8'})
        return r.fulfill(status=404, body='')
    r.abort()
GET = """()=>{const DG=[...document.querySelectorAll('dialog[open],[role=dialog]')].filter(x=>x.offsetWidth).pop();const cut=(e,r)=>{for(;e&&e!==document.body;e=e.parentElement){const c=getComputedStyle(e);if(c.overflowY!='visible'||c.overflowX!='visible'){const q=e.getBoundingClientRect();if(r.bottom>q.bottom+1||r.top<q.top-1||r.right>q.right+1||r.left<q.left-1)return true}}return false};const o=[],w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let t;const op=e=>{let x=1;for(;e&&e.nodeType==1;e=e.parentElement)x*=+getComputedStyle(e).opacity;return x};
while(t=w.nextNode()){const s=t.textContent.trim();if(s.length<2||!/[\\u0621-\\u064Aa-z0-9]/i.test(s))continue;const e=t.parentElement;if(DG&&!DG.contains(e))continue;if(!e||e.closest('script,style,noscript,.sr-only,.sr'))continue;const c=getComputedStyle(e);if(c.visibility=='hidden'||c.display=='none')continue;const a=op(e);if(a<.35)continue;
const g=document.createRange();g.selectNodeContents(t);const svg=!!e.closest('svg');for(const r of [...g.getClientRects()].slice(0,2)){if(r.width<6||r.height<6)continue;const x=r.left+scrollX,y=r.top+scrollY;if(x<0||x+r.width>innerWidth+2||cut(e,r))continue;
const big=parseFloat(c.fontSize)>=24||(parseFloat(c.fontSize)>=18.6&&+c.fontWeight>=700);const at=document.elementFromPoint(r.left+r.width/2,Math.min(innerHeight-1,Math.max(0,r.top+r.height/2)));
if(r.top>=0&&r.bottom<=innerHeight&&at&&(svg?!at.closest('svg')&&!at.contains(e):at!==e&&!e.contains(at)&&!at.contains(e)))continue;
o.push({s:s.slice(0,40),c:svg?c.fill:c.color,a,r:[x,y,r.width,r.height],big,svg,dis:!!e.closest(':disabled,[aria-disabled=true]')})}}return o}"""
HIDE = "*,*::before,*::after{animation:none!important;transition:none!important}*{-webkit-text-fill-color:transparent!important;text-shadow:none!important;caret-color:transparent!important}svg text,svg tspan{fill:transparent!important;stroke:transparent!important}::placeholder{color:transparent!important}i[class*=fa-]{visibility:hidden!important}"
def lum(c):
    v = [x / 255 for x in c]; v = [x / 12.92 if x <= .03928 else ((x + .055) / 1.055) ** 2.4 for x in v]; return .2126 * v[0] + .7152 * v[1] + .0722 * v[2]
def check(g, name):
    g.evaluate("()=>document.getAnimations().forEach(a=>{try{a.finish()}catch(e){}})"); g.wait_for_timeout(80)
    h = g.evaluate('Math.min(9000,Math.max(844,document.documentElement.scrollHeight))'); g.set_viewport_size({'width': W[0], 'height': h}); g.wait_for_timeout(120); T = g.evaluate(GET); st = g.add_style_tag(content=HIDE); g.wait_for_timeout(60)
    im = Image.open(io.BytesIO(g.screenshot())).convert('RGB'); st.evaluate('e=>e.remove()'); g.set_viewport_size({'width': W[0], 'height': 844})
    for t in T:
        m = [float(x) for x in re.findall(r'[\d.]+', t['c'])]
        if len(m) < 3: continue
        x, y, w, hh = t['r']; box = im.crop((int(x), int(y), max(int(x) + 1, int(x + w)), max(int(y) + 1, int(y + hh))))
        if box.width < 1 or box.height < 1 or y + hh > im.height: continue
        q = box.resize((12, 4), Image.BOX).tobytes(); px = [q[k:k + 3] for k in range(0, len(q), 3)]; al = (m[3] if len(m) > 3 else 1) * t['a']; rs = []
        for b in px: f = [m[i] * al + b[i] * (1 - al) for i in range(3)]; l1, l2 = lum(f), lum(b); rs.append((max(l1, l2) + .05) / (min(l1, l2) + .05))
        rs.sort(); v = rs[len(rs) // 4]; n[0] += 1 # ربع الكلمة على أسوأ خلفية
        lim = 1.6 if t['dis'] else 2.9 if t['svg'] else 3 if t['big'] else 4.2
        if v < lim: bad.setdefault((t['s'], t['c']), (round(v, 2), name))
W = [390]
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--hide-scrollbars'])
    for dark in (True, False):
        for who, seed in (('يديد', {}), ('قديم', MINE)):
            for w in ((390, 1280) if dark else (390,)):
                W[0] = w; c = b.new_context(viewport={'width': w, 'height': 844}, service_workers='block', locale='ar-KW', reduced_motion='reduce', bypass_csp=True); c.route('**/*', route); g = c.new_page(); g.set_default_timeout(1500)
                put = lambda x: (g.goto(B + 'robots.txt'), g.evaluate("d=>{localStorage.clear();for(const k in d)localStorage.setItem(k,d[k])}", {**seed, **x, **({P + 'theme': '"dark"'} if dark else {})}))
                tag = f"{'ليلي' if dark else 'نهاري'} {who} {w}"
                def go(u, extra=None, wait=450): put(extra or {}); g.goto(B + u); g.wait_for_timeout(wait); check(g, f'{tag} {u} {list((extra or {}).values())[:1]}')
                PG = ['index.html', 'about.html', '404.html', 'summary.html', 'summary.html#tark'] + [f'my-habits.html#tab={t}' for t in ('today', 'review', 'bad', 'program', 'plan')]
                if w == 390: PG += [f'{l}.html#step-{s}' for l, k in (('intro', 7), ('first-law', 7), ('second-law', 7), ('third-law', 7), ('fourth-law', 6), ('advanced-tactics', 6)) for s in range(1, k + 1)]
                for u in PG: go(u)
                for q in range(6): go('khitta.html', {P + 'khitta:q': str(q), P + 'khitta:draft': J({'habit': 'أقرا كل يوم', 'me': 'قارئ', 'time': '9 بالليل', 'place': 'غرفتي', 'stack': 'أصلي المغرب', 'tiny': 'أقرا صفحة وحدة', 'gift': 'أشرب شاي'})})
                for q in range(6): go('khitta.html#tark', {P + 'khitta:qq': str(q), P + 'khitta:quit': J({'habit': 'أسهر على التلفون', 'hide': 'بعيد', 'lose': 'نومي', 'hard': 'أقفل التطبيق', 'swap': 'أقرا'})})
                if w == 390: # النوافذ: إضافة عادة، التذكير، المحاسبة، الرجعة، تعديل الترك، القوايم
                    def win(u, texts, name):
                        put({}); g.goto(B + u); g.wait_for_timeout(450)
                        try:
                            for t in texts: g.locator('button:visible', has_text=t).first.click(); g.wait_for_timeout(500)
                            check(g, f'{tag} نافذة {name}')
                        except Exception as e: bad.setdefault((f'ما انفتحت: {name}', tag), (0, str(e)[:80]))
                    win('index.html', ['الدروس'], 'الدروس'); win('index.html', ['المزيد'], 'المزيد'); win('third-law.html', ['خطوات القانون'], 'الخطوات')
                    if seed:
                        win('my-habits.html', ['عادة يديدة'], 'عادة'); win('my-habits.html', ['تذكير'], 'تذكير'); win('my-habits.html', ['حاسب نفسك'], 'محاسبة'); win('my-habits.html#tab=bad', ['رجعت لها'], 'رجعت'); win('my-habits.html#tab=bad', ['شلون بتركها'], 'ترك')
                        for s in ('احفظ عاداتي بكود', 'نسخة احتياطية كملف', 'امسح كل بياناتي'): win('my-habits.html#tab=plan', [s], s)
                    else: win('khitta.html', [], 'خطة'); win('my-habits.html', ['اكتبها بنفسك'], 'عادة')
                c.close()
    b.close()
for (s, c), (v, w) in sorted(bad.items(), key=lambda x: x[1][0]): print(f'  ما ينقرا ({v}): «{s}» لونه {c} | {w}')
print(f'القراية بالليل والنهار: فحصنا {n[0]} كلام، المشاكل {len(bad)}'); sys.exit(1 if bad else 0)
