import os
import json, re, subprocess, os, sys, html

ROOT = os.path.dirname(os.path.abspath(__file__))
OUT = f'{ROOT}/dist'
os.makedirs(f'{ROOT}/build', exist_ok=True)
os.makedirs(OUT, exist_ok=True)
SITE = 'https://adat-academy.github.io'

PAGES = [
    # slug, nav label, title, description, theme
    ('home', '🏠 الرئيسية', 'أكاديمية العادات | ١٪ كل يوم', 'أكاديمية العادات: دورة تفاعلية باللهجة الكويتية لكتاب العادات الذرية مع أقوال أهل البيت، ولوحة يومية لعاداتك ومحاسبة نفسك.', 'light'),
    ('index', 'المقدمة', 'أكاديمية العادات للشباب | الأساسيات', 'دورة تفاعلية باللهجة الكويتية عن بناء العادات: قصة جيمس كلير، سحر الـ 1%، مكعب الثلج، النظام بدل الهدف، الهوية، ودورة العادة — مع أقوال أهل البيت عليهم السلام.', 'light'),
    ('first-law', 'القانون الأول', 'القانون الأول: خلها واضحة | أكاديمية العادات', 'صيد عاداتك، برمج مخك بالوقت والمكان، لزّق العادة اليديدة بالقديمة، وهندس دارك عشان الزين يصير بارز.', 'light'),
    ('second-law', 'القانون الثاني', 'القانون الثاني: خلها جذابة | أكاديمية العادات', 'لعبة الدوبامين، خلطة الإغراءات، تأثير الشلة، وغسيل المخ الإيجابي.', 'light'),
    ('third-law', 'القانون الثالث', 'القانون الثالث: خلها سهلة | أكاديمية العادات', 'الفعل مو التخطيط، قانون الكسل، قاعدة الدقيقتين، وأتمتة حياتك.', 'light'),
    ('fourth-law', 'القانون الرابع', 'القانون الرابع: خلها مشبعة | أكاديمية العادات', 'المكافأة الفورية، تحدي الـ 30 يوم، لا تغلط مرتين، وعقد التوريط.', 'light'),
    ('advanced-tactics', 'التكتيكات المتقدمة', 'التكتيكات المتقدمة | أكاديمية العادات', 'العب بملعبك، قاعدة جولديلوكس، الممارسة المتعمدة، ومراجعة نظامك — وشهادة الماستر.', 'dark'),
    ('summary', '📖 الملخص', 'الملخص ومختبر العادات | أكاديمية العادات', 'جواهر الكتاب، الخريطة الذرية، جواهر أهل البيت، ومحركات بناء وتدمير العادات مع ميثاقك الشخصي.', 'dark'),
    ('my-habits', '⭐ عاداتي', 'عاداتي | أكاديمية العادات', 'لوحتك اليومية: سجّل عاداتك وسلسلتك، راجع اللي تعلمته، شوف خطتك كاملة، وطلّع شهادة إتمام الدورة.', 'light'),
    ('about', 'ℹ️ المراجع', 'عن الموقع والمراجع | أكاديمية العادات', 'عن أكاديمية العادات، منهجنا بالأحاديث ومصادرها، والكتاب، وخصوصية بياناتك.', 'light'),
]

# ---------- per-page CSS taken from the original pages ----------
def original_css(slug):
    f = f'{ROOT}/src/css/{slug}.css'
    return open(f, encoding='utf-8').read() if os.path.exists(f) else ''

BASE_CSS = open(f'{ROOT}/src/base.css', encoding='utf-8').read()

# ---------- dark mode overrides for the light pages ----------
colors = json.loads(subprocess.check_output(['node', '-e', "console.log(JSON.stringify(require('tailwindcss/colors')))"], cwd=ROOT, stderr=subprocess.DEVNULL))

def rgba(hexc, a):
    hexc = hexc.lstrip('#'); r, g, b = int(hexc[0:2], 16), int(hexc[2:4], 16), int(hexc[4:6], 16)
    return f'rgba({r},{g},{b},{a})'

def dark_css(classes):
    P = 'html.dark body.theme-light'
    out = [f'{P}{{background-color:#020617;color:#e2e8f0}}']
    neutral_bg = {'white': '#0f172a', 'slate-50': '#0b1120', 'slate-100': '#1e293b', 'slate-200': '#334155', 'slate-300': '#475569', 'gray-50': '#0b1120', 'gray-100': '#1e293b'}
    neutral_text = {'slate-900': '#f8fafc', 'slate-800': '#f1f5f9', 'slate-700': '#e2e8f0', 'slate-600': '#cbd5e1', 'slate-500': '#94a3b8', 'stone-800': '#f5f5f4', 'stone-600': '#d6d3d1', 'stone-500': '#a8a29e', 'gray-800': '#f1f5f9', 'gray-700': '#e2e8f0', 'gray-600': '#cbd5e1'}
    neutral_border = {'slate-100': '#1e293b', 'slate-200': '#334155', 'slate-300': '#475569', 'white': '#334155'}
    def esc(c):
        return re.sub(r'([:/\[\]#.%])', r'\\\1', c)
    rules = []
    for cls in sorted(classes):
        m = re.fullmatch(r'((?:hover|focus|group-hover):)?(bg|text|border|from|to|via)-([a-z]+)(?:-(\d{2,3}))?(?:/(\d{1,3}))?', cls)
        if not m:
            continue
        variant, kind, color, shade, alpha = m.groups()
        key = f'{color}-{shade}' if shade else color
        sel = f'{P} .{esc(cls)}' + (':hover' if variant == 'hover:' else ':focus' if variant == 'focus:' else '')
        if variant == 'group-hover:':
            sel = f'{P} .group:hover .{esc(cls)}'
        val = None
        if kind == 'bg':
            if key in neutral_bg and not alpha:
                val = f'background-color:{neutral_bg[key]}'
            elif shade in ('50', '100', '200') and color in colors and color not in ('slate', 'gray', 'white', 'black', 'stone'):
                a = {'50': .12, '100': .2, '200': .3}[shade]
                if alpha: a = a * int(alpha) / 100 * 1.6
                val = f'background-color:{rgba(colors[color]["500"], round(min(a, .5), 3))}'
        elif kind == 'text':
            if key in neutral_text:
                val = f'color:{neutral_text[key]}'
            elif shade in ('600', '700', '800', '900', '950') and color in colors and color not in ('slate', 'gray', 'white', 'black', 'stone'):
                val = f'color:{colors[color][{"600": "400", "700": "300", "800": "200", "900": "100", "950": "100"}[shade]]}'
        elif kind == 'border':
            if key in neutral_border and not alpha:
                val = f'border-color:{neutral_border[key]}'
            elif shade in ('100', '200', '300') and color in colors and color not in ('slate', 'gray', 'white', 'black', 'stone'):
                val = f'border-color:{rgba(colors[color]["500"], {"100": .3, "200": .4, "300": .5}[shade])}'
        if val:
            rules.append(f'{sel}{{{val}}}')
    out += rules
    # hand-tuned extras
    out += [
        f'{P} .bg-\\[\\#fbf6ea\\]{{background-color:#1c1917}}',
        f'{P} .hadith-box .text-stone-800{{color:#fef3c7}}',
        f'{P} input:not([type=range]):not([type=checkbox]),{P} textarea{{color:#e2e8f0}}',
        f'{P} input::placeholder,{P} textarea::placeholder{{color:#64748b}}',
        f'{P} .shadow-sm,{P} .shadow-md{{box-shadow:0 1px 3px rgba(0,0,0,.5)}}',
        f'{P} .custom-scroll::-webkit-scrollbar-track{{background:#1e293b}}',
        f'{P} .custom-scroll::-webkit-scrollbar-thumb{{background:#475569}}',
        f'{P} input[type=range]::-webkit-slider-runnable-track{{background:#334155}}',
    ]
    return '\n'.join(out)

# ---------- top navigation ----------
FILE = {'home': 'index', 'index': 'intro'}  # الرئيسية = index.html، ودرس المقدمة = intro.html
def fname(slug):
    return FILE.get(slug, slug) + '.html'

def nav(slug, theme):
    links = []
    for i, (s, label, *_rest) in enumerate(PAGES):
        if i:
            links.append('<span class="dot" aria-hidden="true">&#9679;</span>')
        cur = ' active" aria-current="page' if s == slug else ''
        links.append(f'<a class="snav{cur}" data-page="{s}" href="{fname(s)}">{label}<span class="done-mark" aria-hidden="true"> ✓</span></a>')
    toggle = ''
    if theme == 'light':
        toggle = ('<button type="button" id="theme-toggle" class="theme-toggle" aria-label="الوضع الليلي" title="الوضع الليلي">'
                  '<i class="fa-solid fa-moon" aria-hidden="true"></i></button>')
    return f'''<nav class="site-nav no-print" aria-label="صفحات الموقع">
    <div class="site-nav-inner">
        <div class="site-nav-links no-scrollbar">{''.join(links)}</div><button type="button" id="fb-open" class="theme-toggle" aria-label="أرسل ملاحظة" title="عندك اقتراح أو لقيت غلط؟"><i class="fa-solid fa-comment-dots" aria-hidden="true"></i></button>{toggle}
    </div>
</nav>'''


FEEDBACK = """<dialog id="fb" class="fb-dlg" dir="rtl" aria-labelledby="fb-t">
<form id="fb-form" method="dialog">
<h2 id="fb-t">عندك اقتراح أو لقيت غلط؟ 💬</h2>
<p class="fb-sub">رسالتك توصلنا عن طريق خدمة Formspree ونقراها كلها. لا تكتب فيها شي خاص.</p>
<label for="fb-msg">ملاحظتك</label>
<textarea id="fb-msg" name="message" required minlength="3" rows="4" placeholder="اكتب اللي ببالك…"></textarea>
<label for="fb-mail">إيميلك (اختياري، إذا تبي نرد عليك)</label>
<input id="fb-mail" name="email" type="email" inputmode="email" autocomplete="email" placeholder="name@example.com">
<input type="text" name="_gotcha" tabindex="-1" autocomplete="off" style="display:none">
<p id="fb-status" class="fb-status" role="status" aria-live="polite"></p>
<div class="fb-row"><button type="submit" id="fb-send" class="fb-send">أرسل</button><button type="button" id="fb-close" class="fb-cancel">سكّر</button></div>
</form></dialog>
<script>
(function(){var d=document.getElementById('fb'),f=document.getElementById('fb-form'),s=document.getElementById('fb-status'),b=document.getElementById('fb-send');
document.getElementById('fb-open').onclick=function(){s.textContent='';d.showModal();setTimeout(function(){document.getElementById('fb-msg').focus()},50)};
document.getElementById('fb-close').onclick=function(){d.close()};
d.addEventListener('click',function(e){if(e.target===d)d.close()});
f.addEventListener('submit',function(e){e.preventDefault();var fd=new FormData(f);fd.append('page',document.title);b.disabled=true;s.className='fb-status';s.textContent='جاري الإرسال…';
fetch('https://formspree.io/f/mjyroreo',{method:'POST',body:fd,headers:{Accept:'application/json'}}).then(function(r){if(!r.ok)throw 0;f.reset();s.className='fb-status ok';s.textContent='وصلت! مشكور 🌟';setTimeout(function(){d.close()},1800)}).catch(function(){s.className='fb-status err';s.textContent=navigator.onLine?'ما وصلت، جرّب مرة ثانية.':'ما فيه إنترنت، جرّب لما ترجع الشبكة.'}).finally(function(){b.disabled=false})});})();
</script>"""

def track_script(slug):
    if slug == 'admin':
        return ''
    return """<script>
(function(){try{if(!/^https?:$/.test(location.protocol)||/^(localhost|127\\.)/.test(location.hostname))return;
var k='habits-v2:vid',v=localStorage.getItem(k);
if(!v||!/^[0-9a-f-]{36}$/.test(v)){v=(window.crypto&&crypto.randomUUID)?crypto.randomUUID():'xxxxxxxx-xxxx-4xxx-8xxx-xxxxxxxxxxxx'.replace(/x/g,function(){return(Math.random()*16|0).toString(16)});localStorage.setItem(k,v);}
if(localStorage.getItem('habits-v2:noTrack'))return;
var sa=!!((window.matchMedia&&matchMedia('(display-mode: standalone)').matches)||navigator.standalone);
fetch('https://walixuktutraviixqmdp.supabase.co/rest/v1/rpc/log_visit',{method:'POST',keepalive:true,headers:{apikey:'sb_publishable_gZGkBtC8905CqS_cNtw2CA_q2RIIYqH','Content-Type':'application/json'},body:JSON.stringify({p_visitor:v,p_page:'""" + slug + """',p_standalone:sa})}).catch(function(){});
}catch(e){}})();
</script>"""

HEAD_SCRIPT = """<script>
(function(){try{if(localStorage.getItem('habits-v2:theme')==='"dark"'){document.documentElement.classList.add('dark');}}catch(e){}})();
</script>"""

NAV_SCRIPT = """<script>
(function(){
    var bar=document.querySelector('.site-nav-links'); var a=document.querySelector('.snav.active');
    if(bar&&a){bar.scrollLeft=a.offsetLeft-(bar.clientWidth-a.clientWidth)/2;}
    document.querySelectorAll('.snav').forEach(function(l){try{if(localStorage.getItem('habits-v2:done:'+l.getAttribute('data-page'))==='true'){l.classList.add('done');}}catch(e){}});
    if('serviceWorker' in navigator && /^https?:$/.test(location.protocol)){window.addEventListener('load',function(){navigator.serviceWorker.register('sw.js').catch(function(){});});}
    var t=document.getElementById('theme-toggle');
    if(t){
        var sync=function(){var d=document.documentElement.classList.contains('dark');t.innerHTML=d?'<i class="fa-solid fa-sun" aria-hidden="true"></i>':'<i class="fa-solid fa-moon" aria-hidden="true"></i>';t.setAttribute('aria-label',d?'الوضع النهاري':'الوضع الليلي');t.title=t.getAttribute('aria-label');};
        sync();
        t.addEventListener('click',function(){var d=document.documentElement.classList.toggle('dark');try{localStorage.setItem('habits-v2:theme',JSON.stringify(d?'dark':'light'));}catch(e){}sync();});
    }
})();
</script>"""

FAVICON = "data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 512 512%22%3E%3Cdefs%3E%3ClinearGradient id=%22bgf%22 x1=%220%22 y1=%220%22 x2=%221%22 y2=%221%22%3E%3Cstop offset=%220%22 stop-color=%22%231e1b4b%22/%3E%3Cstop offset=%22.55%22 stop-color=%22%233730a3%22/%3E%3Cstop offset=%221%22 stop-color=%22%236d28d9%22/%3E%3C/linearGradient%3E%3ClinearGradient id=%22gdf%22 x1=%220%22 y1=%221%22 x2=%221%22 y2=%220%22%3E%3Cstop offset=%220%22 stop-color=%22%23ddd6fe%22/%3E%3Cstop offset=%22.6%22 stop-color=%22%23f5f3ff%22/%3E%3Cstop offset=%221%22 stop-color=%22%23ffffff%22/%3E%3C/linearGradient%3E%3CradialGradient id=%22glw%22%3E%3Cstop offset=%220%22 stop-color=%22%23ffffff%22 stop-opacity=%22.32%22/%3E%3Cstop offset=%221%22 stop-color=%22%23ffffff%22 stop-opacity=%220%22/%3E%3C/radialGradient%3E%3C/defs%3E%3Crect width=%22512%22 height=%22512%22 rx=%22120%22 fill=%22url%28%23bgf%29%22/%3E%3Ccircle cx=%22398%22 cy=%22120%22 r=%22105%22 fill=%22url%28%23glw%29%22/%3E%3Cpath d=%22M88.0,410.0 L139.7,397.4 L191.3,377.9 L243.0,347.9 L294.7,301.6 L346.3,230.2 L398.0,120.0%22 fill=%22none%22 stroke=%22%23ffffff%22 stroke-opacity=%22.22%22 stroke-width=%2210%22 stroke-linecap=%22round%22 stroke-linejoin=%22round%22/%3E%3Ccircle cx=%2288.0%22 cy=%22410.0%22 r=%2214.0%22 fill=%22url%28%23gdf%29%22 fill-opacity=%220.45%22/%3E%3Ccircle cx=%22139.7%22 cy=%22397.4%22 r=%2219.2%22 fill=%22url%28%23gdf%29%22 fill-opacity=%220.54%22/%3E%3Ccircle cx=%22191.3%22 cy=%22377.9%22 r=%2224.4%22 fill=%22url%28%23gdf%29%22 fill-opacity=%220.63%22/%3E%3Ccircle cx=%22243.0%22 cy=%22347.9%22 r=%2229.6%22 fill=%22url%28%23gdf%29%22 fill-opacity=%220.73%22/%3E%3Ccircle cx=%22294.7%22 cy=%22301.6%22 r=%2234.8%22 fill=%22url%28%23gdf%29%22 fill-opacity=%220.82%22/%3E%3Ccircle cx=%22346.3%22 cy=%22230.2%22 r=%2240.0%22 fill=%22url%28%23gdf%29%22 fill-opacity=%220.91%22/%3E%3Ccircle cx=%22398.0%22 cy=%22120.0%22 r=%2245.2%22 fill=%22url%28%23gdf%29%22 fill-opacity=%221.00%22/%3E%3Ccircle cx=%22398%22 cy=%22120%22 r=%2261.2%22 fill=%22none%22 stroke=%22%23ffffff%22 stroke-opacity=%22.38%22 stroke-width=%225%22/%3E%3C/svg%3E"

def page_html(slug, title, desc, theme, css, js):
    url = f'{SITE}/' if slug == 'home' else f'{SITE}/{fname(slug)}'
    body_cls = 'theme-light bg-slate-100 text-slate-900' if theme == 'light' else 'theme-dark'
    if slug == 'advanced-tactics':
        body_cls += ' bg-slate-900 text-slate-100'
    t, d = html.escape(title), html.escape(desc)
    return f'''<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>{t}</title>
    <meta name="description" content="{d}">{'<meta name="robots" content="noindex,nofollow">' if slug == 'admin' else ''}
    <meta name="theme-color" content="#0f172a">
    <meta property="og:type" content="website">
    <meta property="og:locale" content="ar_KW">
    <meta property="og:site_name" content="أكاديمية العادات">
    <meta property="og:title" content="{t}">
    <meta property="og:description" content="{d}">
    <meta property="og:url" content="{url}">
    <meta property="og:image" content="{SITE}/og.png">
    <meta property="og:image:width" content="1200">
    <meta property="og:image:height" content="630">
    <meta name="twitter:card" content="summary_large_image">
    <meta name="twitter:image" content="{SITE}/og.png">
    <link rel="icon" href="{FAVICON}">
    <link rel="manifest" href="manifest.webmanifest">
    <link rel="apple-touch-icon" href="icon-192.png">
    <meta name="apple-mobile-web-app-capable" content="yes">
    <meta name="mobile-web-app-capable" content="yes">
    <meta name="apple-mobile-web-app-title" content="العادات">
    {HEAD_SCRIPT}
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Tajawal:wght@400;500;700;900&family=Amiri:ital,wght@0,400;0,700;1,400&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css" integrity="sha512-iecdLmaskl7CVkqkXNQ/ZH/XLlvWZOJyj7Yy7tcenmpD1ypASozpmT/E0iPtmFIB46ZmdtAc9eNBvH0H/ZpiBw==" crossorigin="anonymous" referrerpolicy="no-referrer">
    <style>{css}</style>
</head>
<body class="{body_cls} overflow-x-hidden">
{nav(slug, theme)}
{NAV_SCRIPT}
<div id="root"></div>
<noscript><p style="padding:24px;text-align:center">هالصفحة تحتاج JavaScript عشان تشتغل.</p></noscript>
<script>{js}</script>
{FEEDBACK}
{track_script(slug)}
</body>
</html>
'''

HIDDEN = [('admin', '', 'لوحة الإحصائيات | أكاديمية العادات', 'لوحة خاصة.', 'light')]
import base64, hashlib
def with_csp(doc):
    hashes = []
    for m in re.finditer(r'<script>(.*?)</script>', doc, re.S):
        hashes.append("'sha256-" + base64.b64encode(hashlib.sha256(m.group(1).encode('utf-8')).digest()).decode() + "'")
    assert '<script src' not in doc and ' on' + 'click="' not in doc
    csp = ("default-src 'self'; script-src 'self' " + ' '.join(sorted(set(hashes))) + "; "
           "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://cdnjs.cloudflare.com; "
           "font-src 'self' data: https://fonts.gstatic.com https://cdnjs.cloudflare.com; img-src 'self' data: blob:; "
           "connect-src 'self' https://walixuktutraviixqmdp.supabase.co https://formspree.io; "
           "worker-src 'self' blob:; manifest-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'")
    meta = '<meta http-equiv="Content-Security-Policy" content="' + csp + '">\n    <meta name="referrer" content="strict-origin-when-cross-origin">\n    '
    return doc.replace('<meta charset="UTF-8">', '<meta charset="UTF-8">\n    ' + meta, 1)

only = sys.argv[1:] or [p[0] for p in PAGES + HIDDEN]
for slug, label, title, desc, theme in PAGES + HIDDEN:
    if slug not in only:
        continue
    jsx = f'{ROOT}/src/pages/{slug}.jsx'
    subprocess.run(['npx', 'esbuild', jsx, '--bundle', '--minify', '--format=iife', '--jsx=automatic',
                    '--define:process.env.NODE_ENV="production"', f'--outfile={ROOT}/build/{slug}.js', '--log-level=warning'], cwd=ROOT, check=True)
    page_css = original_css(slug)
    inp = f'{ROOT}/build/{slug}.in.css'
    open(inp, 'w', encoding='utf-8').write(BASE_CSS + '\n' + page_css)
    cfg = f'{ROOT}/build/{slug}.tw.cjs'
    open(cfg, 'w').write("module.exports = { content: [%s], safelist: [{ pattern: /^(hover:)?shadow-(amber|indigo|emerald|rose|cyan|violet|sky|fuchsia|orange|teal)-500\\/20$/ }], theme: { extend: {} }, plugins: [] };"
                         % ', '.join(json.dumps(x) for x in [jsx, f'{ROOT}/src/shared.jsx', f'{ROOT}/src/invert.jsx', f'{ROOT}/build.py']))
    subprocess.run(['npx', 'tailwindcss', '-c', cfg, '-i', inp, '-o', f'{ROOT}/build/{slug}.css', '--minify'], cwd=ROOT, check=True, capture_output=True)
    css = open(f'{ROOT}/build/{slug}.css', encoding='utf-8').read()
    if theme == 'light':
        used = set(re.findall(r'[\w:/\-\[\]#.]+', open(jsx, encoding='utf-8').read() + open(f'{ROOT}/src/shared.jsx', encoding='utf-8').read() + open(f'{ROOT}/src/invert.jsx', encoding='utf-8').read()))
        css += '\n' + dark_css(used)
    js = open(f'{ROOT}/build/{slug}.js', encoding='utf-8').read().replace('</script', '<\\/script')
    open(f'{OUT}/{fname(slug)}', 'w', encoding='utf-8').write(with_csp(page_html(slug, title, desc, theme, css, js)))
    print(slug, os.path.getsize(f'{OUT}/{fname(slug)}') // 1024, 'KB')


# ---------- static assets ----------
import shutil as _sh
for _f in os.listdir(f'{ROOT}/src/static'):
    _sh.copy(f'{ROOT}/src/static/{_f}', f'{OUT}/{_f}')

# ---------- PWA files ----------
import shutil
manifest = {
    "name": "أكاديمية العادات", "short_name": "العادات", "lang": "ar", "dir": "rtl",
    "description": "دورة تفاعلية باللهجة الكويتية لبناء العادات، مع لوحة يومية لمتابعة عاداتك.",
    "start_url": "index.html", "scope": "./", "display": "standalone",
    "background_color": "#0f172a", "theme_color": "#0f172a",
    "icons": [
        {"src": "icon-192.png", "sizes": "192x192", "type": "image/png", "purpose": "any"},
        {"src": "icon-512.png", "sizes": "512x512", "type": "image/png", "purpose": "any"},
        {"src": "icon-maskable-512.png", "sizes": "512x512", "type": "image/png", "purpose": "maskable"},
    ],
    "shortcuts": [
        {"name": "عاداتي", "url": "my-habits.html"},
        {"name": "الرئيسية", "url": "index.html"},
    ],
}
json.dump(manifest, open(f'{OUT}/manifest.webmanifest', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
import hashlib
pages = [fname(p[0]) for p in PAGES]
ver = hashlib.md5(b''.join(open(f'{OUT}/{p}', 'rb').read() for p in pages if os.path.exists(f'{OUT}/{p}'))).hexdigest()[:8]
sw = open(f'{ROOT}/src/sw.js', encoding='utf-8').read().replace('__VERSION__', ver).replace('__PAGES__', json.dumps(pages + ['./', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'og.png']))
open(f'{OUT}/sw.js', 'w', encoding='utf-8').write(sw)
print('pwa files ok, cache', ver)
