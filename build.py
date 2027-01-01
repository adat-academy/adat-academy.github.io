import os
import json, re, subprocess, os, sys, html

ROOT = os.path.dirname(os.path.abspath(__file__))
OUT = f'{ROOT}/dist'
os.makedirs(f'{ROOT}/build', exist_ok=True)
os.makedirs(OUT, exist_ok=True)
SITE = 'https://adat-academy.github.io'

PAGES = [
    # slug, nav label, title, description, theme
    ('home', '🏠 الرئيسية', 'أكاديمية العادات | تحسّن 1% كل يوم', 'شلون تبني عادة وتثبت عليها؟ دورة تفاعلية بالكويتي ومجانية، من أفكار كتاب «العادات الذرية» وأقوال أهل البيت (عليهم السلام). وتطلع منها بخطة مكتوبة، وصفحة تتابع فيها عاداتك كل يوم.', 'light'),
    ('index', 'المقدمة', 'المقدمة | أكاديمية العادات', 'قصة الكتاب، ووين توصل لو تحسّنت 1% كل يوم، وليش النظام أهم من الهدف، ومنو تبي تصير. وكل خطوة فيها تمرين على عادتك إنت.', 'light'),
    ('first-law', 'القانون الأول', 'القانون الأول: خلها واضحة | أكاديمية العادات', 'لاحظ عاداتك، حدد لعادتك وقت ومكان، سوّها بعد شي تسويه كل يوم، ورتّب دارك عشان تذكرك فيها.', 'light'),
    ('second-law', 'القانون الثاني', 'القانون الثاني: خلها مشوّقة | أكاديمية العادات', 'ليش نتحمس حق شي وما نتحمس حق غيره، وشلون تخلط عادتك بشي تحبه، ومنو من ربعك يساعدك عليها.', 'light'),
    ('third-law', 'القانون الثالث', 'القانون الثالث: خلها سهلة | أكاديمية العادات', 'سهّل الطريق لعادتك، صغّرها لدقيقتين، وخذ قرار واحد اليوم يخليها تمشي بروحها.', 'light'),
    ('fourth-law', 'القانون الرابع', 'القانون الرابع: خلها ممتعة | أكاديمية العادات', 'كافئ نفسك على طول، وارجع إذا طافك يوم، واختار واحد يتابع معاك، واحسب شنو تخسر من العادة الشينة.', 'light'),
    ('advanced-tactics', 'شلون تستمر', 'شلون تستمر | أكاديمية العادات', 'شلون تختار اللي يناسبك، وتخلي عادتك لا سهلة وايد ولا صعبة وايد، وتراجعها كل فترة عشان تكمل.', 'light'),
    ('khitta', '⚡ خطتك بدقيقة', 'خطة عادتك بدقيقة | أكاديمية العادات', 'جاوب خمس أسئلة، وتطلع لك خطة عادتك مكتوبة: منو بتصير، متى ووين، بعد شنو بتسويها، نسختها اللي تاخذ دقيقتين، ومكافأتها. مجاني وبدون تسجيل.', 'light'),
    ('summary', '📖 الملخص', 'الملخص | أكاديمية العادات', 'الدورة بصفحة وحدة: القوانين الأربعة وعكسها، ورقتك اللي تنكتب من أجوبتك، جمل من الكتاب، وأقوال أهل البيت (عليهم السلام).', 'light'),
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

LESSON_SLUGS = ['index', 'first-law', 'second-law', 'third-law', 'fourth-law', 'advanced-tactics']
# الدروس بقائمة «الدروس»: (slug, عنوان صغير, العنوان, وصف, عدد الخطوات مع الاختبار)
LESSON_LIST = [
    ('index', 'البداية', 'المقدمة', 'تحسّن 1% كل يوم، ومنو تبي تصير', 7),
    ('first-law', 'القانون الأول', 'خلها واضحة', 'لاحظ عاداتك، متى ووين، اللصقة', 7),
    ('second-law', 'القانون الثاني', 'خلها مشوّقة', 'ليش تتحمس، الخلطة، وربعك', 7),
    ('third-law', 'القانون الثالث', 'خلها سهلة', 'الفعل، تسهيل الطريق، الدقيقتين', 7),
    ('fourth-law', 'القانون الرابع', 'خلها ممتعة', 'المكافأة، الرجعة، المتابعة', 6),
    ('advanced-tactics', 'الختام', 'شلون تستمر', 'تضبط عادتك وتكمل عليها', 6),
]


def nav_section(slug):
    if slug == 'home':
        return 'home'
    if slug in LESSON_SLUGS:
        return 'lessons'
    if slug == 'my-habits':
        return 'habits'
    if slug == 'khitta':
        return 'plan'
    if slug == 'summary':
        return 'summary'
    return 'more'


def nav(slug, theme):
    sec = nav_section(slug)
    here = ' aria-current="page"'
    cur = lambda k: here if sec == k else ''
    toggle = ''
    if theme == 'light':
        toggle = ('<button type="button" id="theme-toggle" class="nav-icon" aria-label="الوضع الليلي" title="الوضع الليلي">'
                  '<i class="fa-solid fa-moon" aria-hidden="true"></i></button>')
    items = []
    for i, (s, eyebrow, title, sub, steps) in enumerate(LESSON_LIST):
        items.append(
            f'<li><a class="ls-item" href="{fname(s)}" data-page="{s}" data-steps="{steps}"{here if s == slug else ""}>'
            f'<span class="ls-num" aria-hidden="true">{i + 1}</span>'
            f'<span class="ls-txt"><span class="ls-eb">{eyebrow}</span><span class="ls-t">{title}</span><span class="ls-sub">{sub}</span></span>'
            f'<span class="ls-st"></span></a></li>')
    items.append(f'<li><a class="ls-item ls-extra" href="summary.html"{here if slug == "summary" else ""}><span class="ls-num" aria-hidden="true"><i class="fa-solid fa-book-open"></i></span>'
                 '<span class="ls-txt"><span class="ls-eb">بعد ما تخلص</span><span class="ls-t">الملخص</span><span class="ls-sub">الدورة كلها بصفحة وحدة</span></span><span class="ls-st"></span></a></li>')
    more_theme = ('<li><button type="button" class="mr-item" data-act="theme"><i class="fa-solid fa-moon" aria-hidden="true"></i><span>الوضع الليلي</span></button></li>' if theme == 'light' else '')
    lessons_cur = here if sec == 'lessons' else ''
    return f'''<header class="site-top no-print">
    <div class="st-in">
        <a class="st-brand" href="index.html"><img src="icon-192.png" alt="" width="32" height="32"><span>أكاديمية العادات</span></a>
        <nav class="st-links" aria-label="صفحات الموقع">
            <a href="index.html"{cur('home')}>الرئيسية</a>
            <button type="button" data-sheet="ns-lessons"{lessons_cur}>الدروس <i class="fa-solid fa-chevron-down" aria-hidden="true"></i></button>
            <a href="my-habits.html"{cur('habits')}>عاداتي</a>
            <a href="summary.html"{here if slug == 'summary' else ''}>الملخص</a>
            <a href="about.html"{here if slug == 'about' else ''}>عن الموقع</a>
        </nav>
        <div class="st-act"><button type="button" id="fb-open" class="nav-icon" aria-label="أرسل ملاحظة" title="عندك اقتراح أو لقيت غلط؟"><i class="fa-solid fa-comment-dots" aria-hidden="true"></i></button>{toggle}</div>
    </div>
</header>
<nav class="tabbar no-print" aria-label="التنقل">
    <a href="index.html"{cur('home')}><i class="fa-solid fa-house" aria-hidden="true"></i><span>الرئيسية</span></a>
    <button type="button" data-sheet="ns-lessons"{lessons_cur}><i class="fa-solid fa-book-open" aria-hidden="true"></i><span>الدروس</span></button>
    <a href="my-habits.html"{cur('habits')}><i class="fa-regular fa-circle-check" aria-hidden="true"></i><span>عاداتي</span></a>
    <a href="summary.html"{cur('summary')}><i class="fa-solid fa-gem" aria-hidden="true"></i><span>الملخص</span></a>
    <button type="button" data-sheet="ns-more"{cur('more')}><i class="fa-solid fa-ellipsis" aria-hidden="true"></i><span>المزيد</span></button>
</nav>
<dialog id="ns-lessons" class="nsheet no-print" dir="rtl" aria-labelledby="ns-lessons-t">
    <div class="ns-in">
        <div class="ns-head"><div><h2 id="ns-lessons-t">الدروس</h2><p class="ns-sum"></p></div><button type="button" class="ns-x" aria-label="سكّر"><i class="fa-solid fa-xmark" aria-hidden="true"></i></button></div>
        <ol class="ls-list">{''.join(items)}</ol>
    </div>
</dialog>
<dialog id="ns-more" class="nsheet no-print" dir="rtl" aria-labelledby="ns-more-t">
    <div class="ns-in">
        <div class="ns-head"><h2 id="ns-more-t">المزيد</h2><button type="button" class="ns-x" aria-label="سكّر"><i class="fa-solid fa-xmark" aria-hidden="true"></i></button></div>
        <ul class="mr-list">
            <li><a class="mr-item" href="about.html"><i class="fa-solid fa-circle-info" aria-hidden="true"></i><span>عن الموقع والمراجع والخصوصية</span></a></li>
            <li><button type="button" class="mr-item" data-act="fb"><i class="fa-solid fa-comment-dots" aria-hidden="true"></i><span>عندك اقتراح أو لقيت غلط؟</span></button></li>
            {more_theme}
        </ul>
    </div>
</dialog>'''


INAPP = '<div id="inapp" class="inapp no-print" role="region" aria-label="فتح الموقع بالمتصفح" hidden></div>\n<script>' + '(function(){' + re.sub(r'^\s*//.*\n', '', open(f'{ROOT}/src/backup.js', encoding='utf-8').read(), flags=re.M).replace('export const', 'const') + 'window.adatRead=readBackup;})();\n' + re.sub(r'^\s*//.*\n', '', open(f'{ROOT}/src/inapp.js', encoding='utf-8').read(), flags=re.M) + '</script>'

NAV_SCRIPT = """<script>
(function(){
    // إذا انكسرت الصفحة لأي سبب، ما نخلي الزاير جدام بياض
    function empty(){var r=document.getElementById('root');if(r&&!r.firstElementChild)r.innerHTML='<div class="broke" role="alert"><p><b>هالصفحة ما انفتحت عدل</b>حدّثها. وإذا تمت جذي، ارسل لنا من زر «عندك اقتراح أو لقيت غلط؟».</p><a href="'+location.pathname+'">حدّث الصفحة</a></div>';}
    window.addEventListener('error',function(){setTimeout(empty,400);});window.addEventListener('load',function(){setTimeout(empty,2500);});
    function get(k){try{return JSON.parse(localStorage.getItem('habits-v2:'+k));}catch(e){return null;}}
    var done=0,total=0;
    document.querySelectorAll('.ls-item[data-steps]').forEach(function(a){
        var p=a.getAttribute('data-page'),n=+a.getAttribute('data-steps'),st=a.querySelector('.ls-st');total++;
        var v=get(p+':visited'),seen=Array.isArray(v)?v.length:0;
        if(get('done:'+p)===true){done++;a.classList.add('is-done');st.innerHTML='<i class="fa-solid fa-check" aria-hidden="true"></i> خلص';}
        else if(seen>1){a.classList.add('is-on');st.textContent=Math.min(seen,n)+' من '+n;}
    });
    var sum=document.querySelector('.ns-sum'); if(sum) sum.textContent='خلصت '+done+' من '+total+' دروس';
    function open(id){var d=document.getElementById(id);if(d&&!d.open){d.showModal();requestAnimationFrame(function(){d.classList.add('in');});}}
    function close(d){if(!d.open)return;d.classList.remove('in');setTimeout(function(){d.close();},200);}
    document.querySelectorAll('[data-sheet]').forEach(function(b){b.addEventListener('click',function(){open(b.getAttribute('data-sheet'));});});
    document.querySelectorAll('.nsheet').forEach(function(d){
        d.addEventListener('click',function(e){if(e.target===d)close(d);});
        d.querySelector('.ns-x').addEventListener('click',function(){close(d);});
        d.addEventListener('cancel',function(e){e.preventDefault();close(d);});
    });
    document.querySelectorAll('.mr-item[data-act]').forEach(function(b){b.addEventListener('click',function(){
        var a=b.getAttribute('data-act'),d=document.getElementById('ns-more');d.classList.remove('in');d.close();
        var t=document.getElementById(a==='fb'?'fb-open':'theme-toggle');if(t)t.click();
    });});
    window.adatOpenSheet=open;
    window.addEventListener('beforeinstallprompt',function(e){e.preventDefault();window.adatInstall=e;window.dispatchEvent(new Event('adat-install'));});
    if('serviceWorker' in navigator && /^https?:$/.test(location.protocol)){window.addEventListener('load',function(){navigator.serviceWorker.register('sw.js').catch(function(){});});}
    var t=document.getElementById('theme-toggle');
    if(t){
        var m=document.querySelector('.mr-item[data-act="theme"]');
        var sync=function(){var d=document.documentElement.classList.contains('dark'),ic=d?'fa-sun':'fa-moon',lb=d?'الوضع النهاري':'الوضع الليلي';
            t.innerHTML='<i class="fa-solid '+ic+'" aria-hidden="true"></i>';t.setAttribute('aria-label',lb);t.title=lb;
            if(m)m.innerHTML='<i class="fa-solid '+ic+'" aria-hidden="true"></i><span>'+lb+'</span>';};
        sync();
        t.addEventListener('click',function(){var d=document.documentElement.classList.toggle('dark');try{localStorage.setItem('habits-v2:theme',JSON.stringify(d?'dark':'light'));}catch(e){}sync();});
    }
})();
</script>"""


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
f.addEventListener('submit',function(e){e.preventDefault();var fd=new FormData(f);fd.append('page',document.title);b.disabled=true;s.className='fb-status';s.textContent='قاعدين نرسلها…';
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
function log(p){fetch('https://walixuktutraviixqmdp.supabase.co/rest/v1/rpc/log_visit',{method:'POST',keepalive:true,headers:{apikey:'sb_publishable_gZGkBtC8905CqS_cNtw2CA_q2RIIYqH','Content-Type':'application/json'},body:JSON.stringify({p_visitor:v,p_page:p,p_standalone:sa})}).catch(function(){});}
log('""" + slug + """');
var f=(location.search.match(/[?&]f=([a-z0-9_-]{1,20})(?:&|$)/i)||[])[1];if(f){log('from-'+f.toLowerCase().replace(/[^a-z]/g,''));history.replaceState(null,'',location.pathname+location.hash);}
}catch(e){}})();
</script>"""

HEAD_SCRIPT = """<script>
(function(){try{if(localStorage.getItem('habits-v2:theme')==='"dark"'){document.documentElement.classList.add('dark');}}catch(e){}})();
</script>"""

FAVICON = "data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 512 512%22%3E%3Cdefs%3E%3ClinearGradient id=%22bgf%22 x1=%220%22 y1=%220%22 x2=%221%22 y2=%221%22%3E%3Cstop offset=%220%22 stop-color=%22%231e1b4b%22/%3E%3Cstop offset=%22.55%22 stop-color=%22%233730a3%22/%3E%3Cstop offset=%221%22 stop-color=%22%236d28d9%22/%3E%3C/linearGradient%3E%3ClinearGradient id=%22gdf%22 x1=%220%22 y1=%221%22 x2=%221%22 y2=%220%22%3E%3Cstop offset=%220%22 stop-color=%22%23ddd6fe%22/%3E%3Cstop offset=%22.6%22 stop-color=%22%23f5f3ff%22/%3E%3Cstop offset=%221%22 stop-color=%22%23ffffff%22/%3E%3C/linearGradient%3E%3CradialGradient id=%22glw%22%3E%3Cstop offset=%220%22 stop-color=%22%23ffffff%22 stop-opacity=%22.32%22/%3E%3Cstop offset=%221%22 stop-color=%22%23ffffff%22 stop-opacity=%220%22/%3E%3C/radialGradient%3E%3C/defs%3E%3Crect width=%22512%22 height=%22512%22 rx=%22120%22 fill=%22url%28%23bgf%29%22/%3E%3Ccircle cx=%22398%22 cy=%22120%22 r=%22105%22 fill=%22url%28%23glw%29%22/%3E%3Cpath d=%22M88.0,410.0 L139.7,397.4 L191.3,377.9 L243.0,347.9 L294.7,301.6 L346.3,230.2 L398.0,120.0%22 fill=%22none%22 stroke=%22%23ffffff%22 stroke-opacity=%22.22%22 stroke-width=%2210%22 stroke-linecap=%22round%22 stroke-linejoin=%22round%22/%3E%3Ccircle cx=%2288.0%22 cy=%22410.0%22 r=%2214.0%22 fill=%22url%28%23gdf%29%22 fill-opacity=%220.45%22/%3E%3Ccircle cx=%22139.7%22 cy=%22397.4%22 r=%2219.2%22 fill=%22url%28%23gdf%29%22 fill-opacity=%220.54%22/%3E%3Ccircle cx=%22191.3%22 cy=%22377.9%22 r=%2224.4%22 fill=%22url%28%23gdf%29%22 fill-opacity=%220.63%22/%3E%3Ccircle cx=%22243.0%22 cy=%22347.9%22 r=%2229.6%22 fill=%22url%28%23gdf%29%22 fill-opacity=%220.73%22/%3E%3Ccircle cx=%22294.7%22 cy=%22301.6%22 r=%2234.8%22 fill=%22url%28%23gdf%29%22 fill-opacity=%220.82%22/%3E%3Ccircle cx=%22346.3%22 cy=%22230.2%22 r=%2240.0%22 fill=%22url%28%23gdf%29%22 fill-opacity=%220.91%22/%3E%3Ccircle cx=%22398.0%22 cy=%22120.0%22 r=%2245.2%22 fill=%22url%28%23gdf%29%22 fill-opacity=%221.00%22/%3E%3Ccircle cx=%22398%22 cy=%22120%22 r=%2261.2%22 fill=%22none%22 stroke=%22%23ffffff%22 stroke-opacity=%22.38%22 stroke-width=%225%22/%3E%3C/svg%3E"

def page_html(slug, title, desc, theme, css, js):
    url = f'{SITE}/' if slug == 'home' else f'{SITE}/{fname(slug)}'
    body_cls = 'theme-light bg-slate-100 text-slate-900' if theme == 'light' else 'theme-dark'
    t, d = html.escape(title), html.escape(desc)
    # كل درس له صورته لما ينرسل رابطه بالواتساب
    og = f'og-{fname(slug)[:-5]}.jpg'
    if not os.path.exists(f'{ROOT}/src/static/{og}'): og = 'og.jpg'
    return f'''<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>{t}</title>
    <meta name="description" content="{d}">{'<meta name="robots" content="noindex,nofollow">' if slug == 'admin' else ''}
    <meta name="theme-color" content="#1E0B45">
    <meta property="og:type" content="website">
    <meta property="og:locale" content="ar_KW">
    <meta property="og:site_name" content="أكاديمية العادات">
    <meta property="og:title" content="{t}">
    <meta property="og:description" content="{d}">
    <meta property="og:url" content="{url}">
    <link rel="canonical" href="{url}">
    <meta property="og:image" content="{SITE}/{og}">
    <meta property="og:image:type" content="image/jpeg">
    <meta property="og:image:width" content="1200">
    <meta property="og:image:height" content="630">
    <meta property="og:image:alt" content="{t}">
    <meta name="twitter:card" content="summary_large_image">
    <meta name="twitter:title" content="{t}">
    <meta name="twitter:description" content="{d}">
    <meta name="twitter:image" content="{SITE}/{og}">
    <link rel="icon" type="image/png" sizes="64x64" href="favicon.png">
    <link rel="manifest" href="manifest.webmanifest">
    <link rel="apple-touch-icon" href="icon-512.png">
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
{INAPP if slug != 'admin' else ''}
{NAV_SCRIPT}
<{'main' if slug in ('home', 'my-habits', 'about') else 'div'} id="root"></{'main' if slug in ('home', 'my-habits', 'about') else 'div'}>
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
                         % ', '.join(json.dumps(x) for x in [jsx, f'{ROOT}/src/shared.jsx', f'{ROOT}/build.py'] + [f'{ROOT}/src/{m}.jsx' for m in ('curve', 'step', 'ice', 'loop', 'law1', 'law2', 'law3', 'law4', 'law5') if slug in ('home', 'index', 'khitta', 'first-law', 'second-law', 'third-law', 'fourth-law', 'advanced-tactics')]))
    subprocess.run(['npx', 'tailwindcss', '-c', cfg, '-i', inp, '-o', f'{ROOT}/build/{slug}.css', '--minify'], cwd=ROOT, check=True, capture_output=True)
    css = open(f'{ROOT}/build/{slug}.css', encoding='utf-8').read()
    if theme == 'light':
        used = set(re.findall(r'[\w:/\-\[\]#.]+', open(jsx, encoding='utf-8').read() + open(f'{ROOT}/src/shared.jsx', encoding='utf-8').read() + (open(f'{ROOT}/src/curve.jsx', encoding='utf-8').read() if slug in ('home', 'index') else '')))
        css += '\n' + dark_css(used)
    js = open(f'{ROOT}/build/{slug}.js', encoding='utf-8').read().replace('</script', '<\\/script')
    open(f'{OUT}/{fname(slug)}', 'w', encoding='utf-8').write(with_csp(page_html(slug, title, desc, theme, css, js)))
    print(slug, os.path.getsize(f'{OUT}/{fname(slug)}') // 1024, 'KB')


# ---------- static assets ----------
import shutil as _sh
for _f in os.listdir(f'{ROOT}/src/static'):
    _sh.copy(f'{ROOT}/src/static/{_f}', f'{OUT}/{_f}')

# ---------- 404.html: صفحة الرابط الغلط (قبل كانت صفحة GitHub بالإنجليزي) ----------
_P404 = '''<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>هالصفحة مو موجودة | أكاديمية العادات</title>
    <meta name="robots" content="noindex">
    <meta name="theme-color" content="#1E0B45">
    <link rel="icon" type="image/png" sizes="64x64" href="/favicon.png">
    <link href="https://fonts.googleapis.com/css2?family=Tajawal:wght@500;900&display=swap" rel="stylesheet">
    <style>
    body{margin:0;min-height:100vh;display:grid;place-items:center;background:radial-gradient(110% 80% at 50% 20%,#6D28D9 0%,#4C1D95 45%,#1E0B45 100%);color:#EDE9FE;font-family:'Tajawal',sans-serif;text-align:center;line-height:1.7}
    main{padding:32px 24px;max-width:420px}
    img{width:112px;height:112px;border-radius:50%}
    h1{margin:18px 0 6px;font-size:34px;font-weight:900;line-height:1.3;color:#fff}
    p{margin:0 0 26px;font-size:18px;font-weight:500}
    a{display:flex;align-items:center;justify-content:center;min-height:54px;margin-top:12px;border-radius:16px;font-size:18px;font-weight:900;text-decoration:none}
    .a{background:#fff;color:#2E1065}.b{border:2px solid rgba(255,255,255,.4);color:#fff}
    a:focus-visible{outline:3px solid #FCD34D;outline-offset:3px}
    </style>
</head>
<body><main>
    <img src="/logo.webp" alt="" width="112" height="112">
    <h1>هالصفحة مو موجودة</h1>
    <p>يمكن الرابط ناقص أو تغيّر مكانه. عاداتك واللي كتبته محفوظين مثل ما هم.</p>
    <a class="a" href="/index.html">الصفحة الرئيسية</a>
    <a class="b" href="/my-habits.html">عاداتي</a>
</main></body>
</html>
'''
open(f'{OUT}/404.html', 'w', encoding='utf-8').write(with_csp(_P404))

# ---------- robots.txt + sitemap.xml (عشان قوقل يلقى الصفحات) ----------
import datetime as _dt
_today = _dt.date.today().isoformat()
_urls = [(f'{SITE}/' if p[0] == 'home' else f'{SITE}/{fname(p[0])}') for p in PAGES]
with open(f'{OUT}/sitemap.xml', 'w', encoding='utf-8') as _f:
    _f.write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n')
    for _u in _urls:
        _f.write(f'  <url><loc>{_u}</loc><lastmod>{_today}</lastmod></url>\n')
    _f.write('</urlset>\n')
with open(f'{OUT}/robots.txt', 'w', encoding='utf-8') as _f:
    _f.write(f'User-agent: *\nAllow: /\nDisallow: /admin.html\n\nSitemap: {SITE}/sitemap.xml\n')


# ---------- PWA files ----------
import shutil
manifest = {
    "name": "أكاديمية العادات", "short_name": "العادات", "lang": "ar", "dir": "rtl",
    "description": "دورة تفاعلية باللهجة الكويتية لبناء العادات، مع لوحة يومية لمتابعة عاداتك.",
    "start_url": "index.html", "scope": "./", "display": "standalone",
    "background_color": "#1E0B45", "theme_color": "#1E0B45",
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
sw = open(f'{ROOT}/src/sw.js', encoding='utf-8').read().replace('__VERSION__', ver).replace('__PAGES__', json.dumps(pages + ['./', 'manifest.webmanifest', 'icon-192.png', 'logo.webp']))
open(f'{OUT}/sw.js', 'w', encoding='utf-8').write(sw)
print('pwa files ok, cache', ver)
