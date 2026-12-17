"""Insert the 'flip the law' step into the four law pages (runs after transform.py)."""
import sys, re
SRC = '/home/claude/site/src/pages/'

def rep(s, old, new, page):
    if s.count(old) != 1:
        sys.exit(f'[{page}] {s.count(old)} x {old[:80]!r}')
    return s.replace(old, new)

LAWS = {
    'first-law': dict(n=1, state="{ habit: '', cue: '', hide: '' }",
        doc="{ id: 5, title: 'وثيقة التغيير', subtitle: 'الخلاصة', icon: 'fa-file-signature' },",
        inv="{ id: 5, title: 'اقلب القانون', subtitle: 'خلها مخفية', icon: 'fa-eye-slash' },",
        bridge=('خل نجمع كل هالشغل الفخم بـ (الوثيقة النهائية)!', 'بس قبل لا نجمع الشغل بالوثيقة، تعال نقلب القانون عشان نكسر العادات الشينة!'),
        share=("{ label: 'العادة الشينة (مخفية وصعبة)', value: env.badCue },", "{ label: 'العادة الشينة (مخفية وصعبة)', value: env.badCue },\n                                    { label: 'خطة الكسر (خلها مخفية)', value: inv.habit && inv.hide ? `${inv.habit}: ${inv.hide}` : '' },")),
    'second-law': dict(n=2, state="{ habit: '', c1: '', c2: '', c3: '' }",
        doc="{ id: 5, title: 'ميثاق الجاذبية', subtitle: 'الخلاصة', icon: 'fa-star' },",
        inv="{ id: 5, title: 'اقلب القانون', subtitle: 'خلها منفّرة', icon: 'fa-face-grimace' },",
        bridge=('الحين صار وقت نوقع (الميثاق) عشان نثبت هالقانون الجبار بحياتنا.', 'باقي نقلب القانون عشان نخلي العادات الشينة منفّرة، وبعدها نوقع (الميثاق) ونثبت هالقانون الجبار بحياتنا.'),
        share=("{ label: 'غسيل المخ الإيجابي',", "{ label: 'خطة الكسر (خلها منفّرة)', value: inv.habit && inv.c1 ? `${inv.habit} تخسرني: ${[inv.c1, inv.c2, inv.c3].filter(Boolean).join('، ')}` : '' },\n                                    { label: 'غسيل المخ الإيجابي',")),
    'third-law': dict(n=3, state="{ devices: [], own: '' }",
        doc="{ id: 5, title: 'وثيقة السهولة', subtitle: 'الخلاصة', icon: 'fa-file-signature' },",
        inv="{ id: 5, title: 'اقلب القانون', subtitle: 'خلها صعبة', icon: 'fa-lock' },",
        bridge=('الحين صار وقت نوقع (وثيقة السهولة) ونختم القانون الثالث!', 'باقي نقلب القانون ونصعّب الشين، وبعدها نوقع (وثيقة السهولة) ونختم القانون الثالث!'),
        share=("{ label: 'قاعدة الدقيقتين', value: smallGoal },", "{ label: 'قاعدة الدقيقتين', value: smallGoal },\n                                    { label: 'أجهزة التزامي (خلها صعبة)', value: [...(inv.devices || []), inv.own].filter(Boolean).join(' • ') },")),
    'fourth-law': dict(n=4, state="{ habit: '', kd: '', mins: '', times: '' }",
        doc="{ id: 5, title: 'وثيقة الختام', subtitle: 'نهاية الرحلة', icon: 'fa-trophy' },",
        inv="{ id: 5, title: 'اقلب القانون', subtitle: 'خلها مو مشبعة', icon: 'fa-receipt' },",
        bridge=('وصلنا حق خط النهاية، تعال نصدر (الوثيقة الختامية) اللي تختصر الكتاب كله.', 'باقي خطوة وحدة: نقلب القانون ونخلي العادة الشينة مو مشبعة، وبعدها نصدر (الوثيقة الختامية) اللي تختصر الكتاب كله.'),
        share=("{ label: 'قاعدتي', value: 'عادي أطيح مرة، بس مستحيل أخربها مرتين ورا بعض' },", "{ label: 'قاعدتي', value: 'عادي أطيح مرة، بس مستحيل أخربها مرتين ورا بعض' },\n                                    { label: 'خطة الكسر (خلها مو مشبعة)', value: inv.habit && Number(inv.times) > 0 ? `${inv.habit} تكلفني ${Math.round((Number(inv.kd) || 0) * Number(inv.times) * 52)} د.ك بالسنة` : '' },")),
}

for page, c in LAWS.items():
    p = SRC + page + '.jsx'
    s = open(p, encoding='utf-8').read()
    if 'Invert' in s:
        continue
    n = c['n']
    s = rep(s, "import { makePersist, LessonShell, ShareCard, Hadith, burst } from '../shared.jsx';",
            "import { makePersist, LessonShell, ShareCard, Hadith, burst } from '../shared.jsx';\nimport { Invert%d, DiderotCard, PaperClipCard } from '../invert.jsx';" % n, page)
    s = rep(s, c['doc'], c['inv'] + '\n                ' + c['doc'].replace('id: 5', 'id: 6'), page)
    s = rep(s, '            const modules = [', f"            const [inv, setInv] = useP('invert', {c['state']});\n\n            const modules = [", page)
    s = rep(s, 'render={(id) => [null, renderModule1, renderModule2, renderModule3, renderModule4, renderModule5][id]()}',
            'render={(id) => [null, renderModule1, renderModule2, renderModule3, renderModule4, () => <Invert%d inv={inv} setInv={setInv} />, renderModule5][id]()}' % n, page)
    s = rep(s, c['bridge'][0], c['bridge'][1], page)
    s = rep(s, c['share'][0], c['share'][1], page)
    if page == 'second-law':
        s = rep(s, '🔗 الربط مع المفهوم الأخير:', '🔗 الربط مع المفهوم الياي:', page)
    if page == 'first-law':
        s = rep(s, """                        <div className="mt-8 bg-amber-50 border-r-4 border-amber-500 p-5 md:p-6 rounded-2xl flex gap-4 items-center shadow-sm">""",
                """                        <div className="mt-8"><DiderotCard /></div>

                        <div className="mt-8 bg-amber-50 border-r-4 border-amber-500 p-5 md:p-6 rounded-2xl flex gap-4 items-center shadow-sm">""", page)
    if page == 'fourth-law':
        s = rep(s, """                        <div className="mt-8 bg-amber-50 border-r-4 border-amber-500 p-5 rounded-xl flex gap-4 items-center text-right">""",
                """                        <PaperClipCard />

                        <div className="mt-8 bg-amber-50 border-r-4 border-amber-500 p-5 rounded-xl flex gap-4 items-center text-right">""", page)
    open(p, 'w', encoding='utf-8').write(s)
    print('wired', page)
