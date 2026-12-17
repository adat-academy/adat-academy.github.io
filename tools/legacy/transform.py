"""Turn each original page into a module that uses the shared lesson shell, with bug and content fixes."""
import re, sys

SRC = '/home/claude/site/src/pages/'
GHURAR = 'تصنيف غرر الحكم ودرر الكلم'


def rep(s, old, new, count=1, page=''):
    n = s.count(old)
    if n != count:
        sys.exit(f'[{page}] expected {count} x {old[:70]!r}, found {n}')
    return s.replace(old, new)


def common(s, page, persist, layout_call, quiz_name='QUIZ'):
    # header
    s = rep(s, "const { useState, useEffect } = React;", '', page=page)
    # remove nav state + handlers
    start = s.index('const [activeModule, setActiveModule] = useState(1);')
    end = s.index('};', s.index('const handlePrev')) + 2
    s = s[:start] + s[end:]
    # persisted state
    for name in persist:
        pat = re.compile(r'const \[' + name + r', (set\w+)\] = useState\(')
        if not pat.search(s):
            sys.exit(f'[{page}] state {name} not found')
        s = pat.sub(lambda m: f"const [{name}, {m.group(1)}] = useP('{name}', ", s, count=1)
    # layout -> shell
    i = s.index('            return (\n                <div className="max-w-6xl')
    j = s.index('        const root = ReactDOM.createRoot')
    s = s[:i] + '            return ' + layout_call + ';\n        };\n\n' + s[j:]
    s = re.sub(r"        const root = ReactDOM\.createRoot\(document\.getElementById\('root'\)\);\s*root\.render\(<App />\);\s*$",
               "createRoot(document.getElementById('root')).render(<App />);\n", s)
    # decorative external textures
    s = re.sub(r"\s*<div className=\"absolute inset-0 opacity-10 bg-\[url\('https://www\.transparenttextures\.com/patterns/[a-z-]+\.png'\)\]( pointer-events-none)?\"></div>", '', s)
    s = s.replace("bg-[url('https://www.transparenttextures.com/patterns/stardust.png')] opacity-20 ", 'opacity-0 ')
    if 'transparenttextures' in s:
        sys.exit(f'[{page}] texture left')
    return s


def header(page):
    return (
        "import React, { useState, useEffect } from 'react';\n"
        "import { createRoot } from 'react-dom/client';\n"
        "import { makePersist, LessonShell, ShareCard, Hadith, burst } from '../shared.jsx';\n"
        f"import {{ QUIZ }} from './quiz-{page}.js';\n\n"
        f"const useP = makePersist('{page}');\n"
    )


def shell(page, badge, nxt, label, finish, extra=''):
    return (f"<LessonShell page=\"{page}\" badge=\"{badge}\" modules={{modules}} "
            f"render={{(id) => [null, renderModule1, renderModule2, renderModule3, renderModule4, renderModule5][id]()}} "
            f"quiz={{QUIZ}} next={{{{ href: '{nxt}', label: '{label}' }}}} finishTitle=\"{finish}\"{extra} />")


def print_button_to_share(s, page, share_jsx):
    m = re.search(r'\n(\s*)<div className="(?:no-print )?mt-12 text-center relative z-10">\s*<button onClick=\{\(\) => window\.print\(\)\}.*?</button>\s*</div>', s, re.S)
    if not m:
        sys.exit(f'[{page}] print button not found')
    ind = m.group(1)
    return s[:m.start()] + f'\n{ind}<div className="no-print mt-12 relative z-10">\n{ind}    {share_jsx}\n{ind}</div>' + s[m.end():]


# ======================= FIRST LAW =======================
p = 'first-law'
s = open(SRC + p + '.orig.jsx', encoding='utf-8').read()
s = common(s, p, ['habits', 'intention', 'stacking', 'env'],
           shell(p, 'القانون الأول: خلها واضحة', 'second-law.html', 'القانون الثاني', 'القانون الأول'))
s = rep(s, '(غرر الحكم ص٣٢٢ ح٧٤٧٧)', f'({GHURAR}، ح٧٤٧٧)', page=p)
s = rep(s, '(غرر الحكم ص٩٢ ح١٦٠٢)', f'({GHURAR}، ح١٦٠٢)', page=p)
s = rep(s, '(غرر الحكم ص٣٢٢ ح٧٤٨٤)', f'({GHURAR}، ح٧٤٨٤)', page=p)
s = rep(s, 'الكاتب يقول: <strong className="text-white">"البيئة دايماً تغلب الإرادة"</strong>.', 'فكرة الكاتب: <strong className="text-white">"البيئة أقوى من الإرادة"</strong>.', page=p)
s = rep(s, 'القانون يقول: اجعل إشارة العادة الزينة بارزة، والشينة مخفية!', 'القانون يقول: خل إشارة العادة الزينة بارزة، والشينة مخفية!', page=p)
s = rep(s, 'اجعلها واضحة وبارزة!', 'خلها واضحة وبارزة!', page=p)
s = rep(s, 'اجعلها مخفية وصعبة!', 'خلها مخفية وصعبة!', page=p)
s = rep(s, "'[أكتب العادة]'", "'[اكتب العادة]'", page=p)
s = rep(s, 'أنت طبقت القانون الأول (اجعلها واضحة) باحترافية.', 'أنت طبقت القانون الأول (خلها واضحة) باحترافية.', page=p)
s = rep(s, "setHabits([...habits, { id: Date.now(), text: newHabit, type: '=' }]);", "setHabits([...habits, { id: Date.now(), text: newHabit.trim(), type: '=' }]);", page=p)
s = print_button_to_share(s, p, '''<ShareCard theme="indigo" fileName="wathiqat-al-taghyeer" title="وثيقة التغيير 📜" subtitle="القانون الأول: خلها واضحة"
                                lines={[
                                    { label: 'أمر البرمجة', value: intention.action ? `راح ${intention.action}${intention.time ? ` الساعة ${intention.time}` : ''}${intention.location ? ` في ${intention.location}` : ''}` : '' },
                                    { label: 'نظام اللزقة', value: stacking.current && stacking.newAction ? `بعد ما ${stacking.current}، سيدة راح ${stacking.newAction}` : '' },
                                    { label: 'العادة الزينة (واضحة وبارزة)', value: env.goodCue },
                                    { label: 'العادة الشينة (مخفية وصعبة)', value: env.badCue },
                                ]}
                                disabled={!intention.action && !stacking.newAction && !env.goodCue && !env.badCue}
                                disabledHint="عبّ الخانات بالخطوات اللي طافت عشان تطلع بطاقتك." />''')
open(SRC + p + '.jsx', 'w', encoding='utf-8').write(header(p) + s)

# ======================= SECOND LAW =======================
p = 'second-law'
s = open(SRC + p + '.orig.jsx', encoding='utf-8').read()
s = common(s, p, ['dopamine', 'activityName', 'dopamineMsg', 'bundle', 'friends', 'mindset'],
           shell(p, 'القانون الثاني: خلها جذابة', 'third-law.html', 'القانون الثالث', 'القانون الثاني'))
s = rep(s, '(غرر الحكم ص٢٧٧ ح٨٤٩٧، وص٣٨٤ ح٨٧٥، وص٢٥٢ ح٥٢٨٣)', f'({GHURAR}، ح٨٤٩٧ وح٨٧٥١ وح٥٢٨٣)', page=p)
s = rep(s, '"نحن نقلد عادات اللي نقعد معاهم.', '"إحنا نقلد عادات اللي نقعد معاهم.', page=p)
s = rep(s, "useP('dopamineMsg', 'طق على زر عشان تفحص استجابة مخك!')", "useP('dopamineMsg', 'طق على أي نشاط عشان تفحص استجابة مخك!')", page=p)
s = rep(s, 'كفو عليك! طبقت القانون الثاني (اجعلها جذابة).', 'كفو عليك! طبقت القانون الثاني (خلها جذابة).', page=p)
s = print_button_to_share(s, p, '''<ShareCard theme="pink" fileName="methaq-al-jathbiya" title="ميثاق الجاذبية 📜" subtitle="القانون الثاني: خلها جذابة"
                                lines={[
                                    { label: 'خلطة الدوبامين', value: bundle.need ? `راح أخلص ${bundle.need}${bundle.want ? ` وبعدها أكافئ نفسي بـ ${bundle.want}` : ''}` : '' },
                                    { label: 'درع الشلة', value: 'بقعد أكثر مع الناس اللي يخلون العادات الزينة شي طبيعي' },
                                    { label: 'غسيل المخ الإيجابي', value: mindset.chore && mindset.benefit ? `أنا مو مجبور ${mindset.chore}، أنا عندي فرصة ${mindset.benefit}` : '' },
                                ]}
                                disabled={!bundle.need && !mindset.chore}
                                disabledHint="عبّ خلطتك وماكينة الأفكار عشان تطلع بطاقتك." />''')
open(SRC + p + '.jsx', 'w', encoding='utf-8').write(header(p) + s)

# ======================= THIRD LAW =======================
p = 'third-law'
s = open(SRC + p + '.orig.jsx', encoding='utf-8').read()
s = common(s, p, ['actions', 'score', 'friction', 'bigGoal', 'smallGoal', 'autoTools'],
           shell(p, 'القانون الثالث: خلها سهلة', 'fourth-law.html', 'القانون الرابع', 'القانون الثالث'))
s = rep(s, 'fa-thought-bubble', 'fa-cloud', page=p)
s = rep(s, "const goal = bigGoal.toLowerCase();",
        "const norm = (w) => w.replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').toLowerCase();\n                    const goal = norm(bigGoal);\n                    const has = (w) => goal.indexOf(norm(w)) !== -1;", page=p)
s = re.sub(r"goal\.includes\(", 'has(', s)
s = rep(s, "has('اركض')) result", "has('اركض') || has('مشي')) result", page=p)
s = rep(s, "const autoScore = autoTools.filter(t => t.checked).length;",
        "const autoScore = autoTools.filter(t => t.checked).length;\n            const rank = autoScore === 0 ? { emoji: '😴', label: 'عادي (تعتمد على المزاج)', color: 'text-slate-500' } : autoScore <= 2 ? { emoji: '👍', label: 'مبتدئ ذكي', color: 'text-emerald-400' } : autoScore <= 4 ? { emoji: '🔥', label: 'محترف أتمتة', color: 'text-amber-400' } : { emoji: '👾', label: 'هكر العادات الأعظم!', color: 'text-violet-400 animate-pulse' };", page=p)
s = rep(s, "{autoScore === 0 ? '😴' : autoScore <= 2 ? '👍' : autoScore <= 4 ? '🔥' : '👾'}", '{rank.emoji}', page=p)
s = rep(s, "${autoScore === 0 ? 'text-slate-500' : autoScore <= 2 ? 'text-emerald-400' : autoScore <= 4 ? 'text-amber-400' : 'text-violet-400 animate-pulse'}", '${rank.color}', page=p)
s = rep(s, "{autoScore === 0 ? 'عادي (تعتمد على المزاج)' : autoScore <= 2 ? 'مبتدئ ذكي' : autoScore <= 4 ? 'محترف أتمتة' : 'هكر العادات الأعظم!'}", '{rank.label}', page=p)
s = rep(s, "رتبتك: {autoScore >= 4 ? 'هكر أعظم 👾' : autoScore >= 2 ? 'محترف 🔥' : 'مبتدئ 👍'}", 'رتبتك: {rank.label} {rank.emoji}', page=p)
s = rep(s, '>وعن حبة العرني قال<', '>عن حبّة العرني قال<', page=p)
s = rep(s, '(وسائل الشيعة ج١٦ ص٥٠٨ ح٤)', '(المحاسن، للبرقي، ج٢ ص٤٠٩)', page=p)
s = rep(s, '«ذلّلوا أنفسكم بترك العادات وقودوها إلى أفضل الطاعات.»', '«ذلّلوا أنفسكم بترك العادات، وقودوها إلى فعل الطاعات، وحمّلوها أعباء المغارم، وحلّوها بفعل المكارم، وصونوها عن دنس المآثم.»', page=p)
s = rep(s, '(غرر الحكم ص٢٣٨ ح٤٧٩٧)', f'({GHURAR}، ح٤٧٩٧)', page=p)
s = rep(s, 'دعوة إلى أن يُذلّل الإنسان نفسه (أي يُسهّلها ويُلينها) بترك العادات المذمومة، ثم يقودها بعد ذلك إلى أفضل الطاعات، فالتذليل هنا تمهيد النفس للانقياد إلى الخير.',
        'دعوة إلى أن يُذلّل الإنسان نفسه (أي يُليّنها ويُسهّل انقيادها) بترك العادات المذمومة، ثم يقودها إلى فعل الطاعات، ويحمّلها تبعات البذل والعطاء، ويزيّنها بفعل المكارم، ويصونها عن الذنوب؛ فالتذليل تمهيد النفس للانقياد إلى الخير.', page=p)
s = rep(s, 'أنت طبقت القانون الثالث (اجعلها سهلة) باحترافية. هذي خطتك الجاهزة للتنفيذ غداً:', 'أنت طبقت القانون الثالث (خلها سهلة) باحترافية. هذي خطتك الجاهزة للتنفيذ من باجر:', page=p)
s = print_button_to_share(s, p, '''<ShareCard theme="sky" fileName="wathiqat-al-suhoola" title="وثيقة السهولة 📜" subtitle="القانون الثالث: خلها سهلة"
                                lines={[
                                    { label: 'بسهّل العادة الزينة', value: friction.good },
                                    { label: 'وبصعّب العادة الشينة', value: friction.bad },
                                    { label: 'قاعدة الدقيقتين', value: smallGoal },
                                    { label: `رتبتي كهكر: ${rank.label}`, value: autoTools.filter(t => t.checked).map(t => t.text.replace(/\\s*\\S+$/, '')).join(' • ') },
                                ]}
                                disabled={!friction.good && !friction.bad && !smallGoal && autoScore === 0}
                                disabledHint="عبّ الخطوات اللي طافت عشان تطلع بطاقتك." />''')
open(SRC + p + '.jsx', 'w', encoding='utf-8').write(header(p) + s)

# ======================= FOURTH LAW =======================
p = 'fourth-law'
s = open(SRC + p + '.orig.jsx', encoding='utf-8').read()
s = common(s, p, ['timeChoice', 'trackerName', 'days', 'recovery', 'contract', 'isSigned'],
           shell(p, 'القانون الرابع: خلها مشبعة', 'advanced-tactics.html', 'التكتيكات المتقدمة', 'القانون الرابع'))
s = rep(s, "Array.from({length: 14}, (_, i) => ({ id: i + 1, checked: false }))", "Array.from({length: 30}, (_, i) => ({ id: i + 1, checked: false }))", page=p)
s = rep(s, "const progressPercent = (streakCount / 14) * 100;",
        "const progressPercent = (streakCount / 30) * 100;\n            const bestStreak = days.reduce((acc, d) => { const run = d.checked ? acc.run + 1 : 0; return { run, best: Math.max(acc.best, run) }; }, { run: 0, best: 0 }).best;", page=p)
s = rep(s, "{ id: 2, title: 'تحدي الـ 14 يوم', subtitle: 'متعقب متطور', icon: 'fa-fire-flame-curved' },", "{ id: 2, title: 'تحدي الـ 30 يوم', subtitle: 'متعقب متطور', icon: 'fa-fire-flame-curved' },", page=p)
s = rep(s, 'تحدي الـ 14 يوم 🔥 (المتعقب المتطور)', 'تحدي الـ 30 يوم 🔥 (المتعقب المتطور)', page=p)
s = rep(s, 'تعال نتحدى بعض بـ (تحدي الـ 14 يوم) بالصفحة الياية.', 'تعال نتحدى بعض بـ (تحدي الـ 30 يوم) بالصفحة الياية.', page=p)
s = rep(s, 'grid grid-cols-7 gap-2 md:gap-4 mb-10 max-w-3xl mx-auto', 'grid grid-cols-5 sm:grid-cols-6 md:grid-cols-10 gap-2 md:gap-3 mb-10 max-w-3xl mx-auto', page=p)
s = rep(s, "scale-[1.15] glow-fire z-10", "scale-[1.08] glow-fire z-10", page=p)
s = rep(s, "{streakCount === 0 ? '🧊' : streakCount < 3 ? '🔥' : streakCount < 7 ? '🥉' : streakCount < 14 ? '🥇' : '💎'}",
        "{streakCount === 0 ? '🧊' : streakCount < 3 ? '🔥' : streakCount < 7 ? '🥉' : streakCount < 14 ? '🥈' : streakCount < 21 ? '🥇' : streakCount < 30 ? '🏆' : '💎'}", page=p)
s = rep(s, 'الستريك: <span className="text-amber-500">{streakCount}</span> / 14', 'أيامك: <span className="text-amber-500">{streakCount}</span> / 30', page=p)
s = rep(s, "${streakCount === 14 ? 'text-emerald-400", "${streakCount === 30 ? 'text-emerald-400", page=p)
s, nsub = re.subn(r"\{streakCount === 0 \? 'ناطرك تبدأ التحدي! دوس ولا توقف\.'.*?أنت أسطورة وأثبت إنك تقدر!'\}", lambda m: """{streakCount === 0 ? 'ناطرك تبدأ التحدي! دوس ولا توقف.' :
                                     streakCount < 3 ? 'حلوة البداية، كمل لا تكسر السلسلة!' :
                                     streakCount < 7 ? 'بداية نارية! 🥉 الدوبامين قاعد يرتفع.' :
                                     streakCount < 14 ? 'أسبوع بطل! 🥈 كمل على هالنفس.' :
                                     streakCount < 21 ? 'أسبوعين! 🥇 العادة قاعدة تثبت فيك.' :
                                     streakCount < 30 ? 'وحش! 🏆 هانت، ما بقى إلا شوي.' :
                                     'ختمت الـ 30 يوم! 💎 أنت أسطورة وأثبت إنك تقدر!'}""", s, flags=re.S)
assert nsub == 1, 'streak msgs'
s = rep(s, """                                </p>
                            </div>
                        </div>

                        <div className="mt-8 bg-amber-50""", """                                </p>
                                <p className="text-slate-400 text-sm md:text-base font-bold mt-4">أطول سلسلة ورا بعض: <span className="text-amber-400">{bestStreak}</span> يوم 🔗</p>
                                {streakCount > 0 && <button type="button" onClick={() => setDays(days.map(d => ({ ...d, checked: false })))} className="mt-4 text-slate-400 hover:text-white text-xs font-bold bg-white/5 px-4 py-2 rounded-lg"><i className="fa-solid fa-rotate-right ml-1"></i> صفّر التحدي</button>}
                            </div>
                        </div>

                        <div className="mt-8 bg-amber-50""", page=p)
s = rep(s, "setFlashEffect(choice === 'bad' ? 'flash-red' : 'flash-green');", "setFlashEffect(choice);", page=p)
s = rep(s, '"اللي نتيجته فورية يتكرر، واللي نتيجته متأخرة ينترك"', '"اللي مكافأته فورية يتكرر، واللي عقابه فوري ينترك"', page=p)
s = rep(s, '«وعوّد نفسك الصبر على المكروه ونعم الخلق التصبّر في الحق.»', '«وعوّد نفسك التصبّر على المكروه، ونِعمَ الخُلُق التصبّر في الحق.»', page=p)
s = rep(s, '(نهج البلاغة ج١٦ ص٦٤)', '(نهج البلاغة، الكتاب ٣١)', page=p)
s = rep(s, '(غرر الحكم ص٤٤٥ ح١٠٨٤)', f'({GHURAR}، ح١٠١٨٤)', page=p)
s = rep(s, "onChange={e => setContract({...contract, amount: e.target.value})}", "onChange={e => setContract({...contract, amount: Number(e.target.value)})}", page=p)
s = rep(s, """                        {!isSigned && (
                            <div className="flex justify-center relative z-10 w-full">""", """                        {isSigned && (
                            <div className="flex justify-center relative z-30 w-full -mt-2">
                                <button type="button" onClick={() => setIsSigned(false)} className="text-violet-700 bg-violet-50 border border-violet-200 hover:bg-violet-100 px-5 py-2 rounded-full font-bold text-sm"><i className="fa-solid fa-pen ml-1"></i> عدّل العقد</button>
                            </div>
                        )}

                        {!isSigned && (
                            <div className="flex justify-center relative z-10 w-full">""", page=p)
s = rep(s, 'ألف مبروك! طبقت القانون الرابع (اجعلها مشبعة) وبجذي قفلت قوانين العادات الأربعة. هذي خطتك الجاهزة:', 'ألف مبروك! طبقت القانون الرابع (خلها مشبعة) وبجذي قفلت قوانين العادات الأربعة. هذي خطتك الجاهزة:', page=p)
s = rep(s, "راح أتعقب عادتي ({trackerName || 'اللي اخترتها'}) لـ 14 يوم.", "راح أتعقب عادتي ({trackerName || 'اللي اخترتها'}) لـ 30 يوم.", page=p)
s = rep(s, '«خيركم من أطاب الكلام، وأطعم الطعام، وصلّى بالليل والناس نيّام.»', '«أصعب السياسات نقل العادات.»', page=p)
s = rep(s, '>عن النبي (صلى الله عليه وآله وسلم)<', '>عن الإمام علي (عليه السلام)<', page=p)
s = rep(s, '(البحار ج٧١ ص٣٨٣ ح٩٣)', f'({GHURAR}، ح٧٤٧٩)', page=p)
s = rep(s, 'بيان أن من خيار الناس من جمع بين ثلاث خلال: طيب الكلام (حسنه ولينه)، وإطعام الطعام (بذله للناس)، وصلاة الليل في وقت غفلة الناس عن العبادة، فهذه الخلال الثلاث من علامات الخيرية.',
        'بيان أن أصعب أنواع التدبير والسياسة هو نقل العادات وتغييرها، لأن العادة إذا رسخت صارت كالطبع الثاني، فتغييرها يحتاج صبراً ومجاهدة وتدرّجاً؛ ومن نجح في ذلك فقد أتقن أصعب التدبير.', page=p)
s = print_button_to_share(s, p, '''<ShareCard theme="rose" fileName="wathiqat-al-khitam" title="وثيقة الختام الذهبية 🏆" subtitle="القانون الرابع: خلها مشبعة"
                                lines={[
                                    { label: 'تحدي الـ 30 يوم', value: trackerName ? `${trackerName} — أنجزت ${streakCount} من 30 يوم` : '' },
                                    { label: 'قاعدتي', value: 'عادي أطيح مرة، بس مستحيل أخربها مرتين ورا بعض' },
                                    { label: 'عقد التوريط', value: contract.habit && contract.partner ? `ألتزم بـ ${contract.habit}، وإذا ما التزمت أدفع ${contract.amount} د.ك حق ${contract.partner}` : '' },
                                ]}
                                disabled={!trackerName && !contract.habit}
                                disabledHint="عبّ التحدي والعقد عشان تطلع بطاقتك." />''')
open(SRC + p + '.jsx', 'w', encoding='utf-8').write(header(p) + s)

# ======================= ADVANCED TACTICS =======================
p = 'advanced-tactics'
s = open(SRC + p + '.orig.jsx', encoding='utf-8').read()
# confetti effect that depended on activeModule
a = s.index('            // Confetti Trigger on Module 5')
b = s.index('}, [activeModule]);') + len('}, [activeModule]);')
s = s[:a] + s[b:]
s = common(s, p, ['vibe', 'difficulty', 'reps', 'isFocused', 'isShattered', 'review', 'purgeDone', 'matrixText'],
           shell(p, 'مرحلة الوحش (التكتيكات المتقدمة)', 'summary.html', 'الملخص ومختبر العادات', 'التكتيكات المتقدمة', ' brandIcon="fa-crown" dark'))
s = rep(s, 'fa-radar', 'fa-satellite-dish', page=p)
s = rep(s, """                setIsPurging(true);
                let count = 0;""", """                setIsPurging(true);
                setMatrixText('');
                let count = 0;""", page=p)
s = rep(s, '(غرر الحكم ص٣٢٢ ح٧٤٧٦، وص١٩٩ ح٣٩٤٧)', f'({GHURAR}، ح٧٤٧٦ وح٣٩٤٧)', page=p)
# remove duplicated (and incomplete) narration in module 3
m = re.search(r'\n\s*<div className="my-2 p-6 md:p-10 border-t-2 border-b-2 border-double border-amber-500/40 bg-stone-900/60 relative">\s*<div[^>]*>❋ مِن أقوالِ أهلِ البيت ❋</div>\s*<p[^>]*>\s*«غالبوا أنفسكم على ترك العادات وجاهدوا أهواءكم تملكوها\.».*?</div>', s, re.S)
if not m:
    sys.exit('[advanced] duplicate hadith not found')
s = s[:m.start()] + s[m.end():]
s = rep(s, '(غرر الحكم ودرر الكلم، حكمة رقم ٦٤٠٤)', f'({GHURAR}، ح٤٩٣٤)', page=p)
s = rep(s, '"غالبوا أنفسكم على ترك العادات تغلبوها وجاهدوا أهواءكم تملكوها."', '"غالبوا أنفسكم على ترك العادات تغلبوها، وجاهدوا أهواءكم تملكوها."', page=p)
s = rep(s, "const today = new Date().toLocaleDateString('ar-KW', { year: 'numeric', month: 'long', day: 'numeric' });",
        "const today = new Date().toLocaleDateString('ar-KW', { year: 'numeric', month: 'long', day: 'numeric' });\n            const [certName, setCertName] = useP('certName', '');", page=p)
s = rep(s, """            const renderModule5 = () => (
                <div className="animate-in zoom-in-95 duration-700 space-y-6 print-container">""", """            const renderModule5 = () => (
                <div className="animate-in zoom-in-95 duration-700 space-y-6 print-container">
                    <ConfettiOnce />""", page=p)
s = rep(s, """                            <div className="text-center mb-12">
                                <h3 className="font-black text-3xl md:text-4xl text-white mb-4 tracking-wide drop-shadow-md">الخلاصة الذهبية للماستر:</h3>""", """                            <div className="text-center mb-10">
                                <label htmlFor="certName" className="block text-amber-300 font-bold mb-3">اكتب اسمك عشان ينطبع على الشهادة:</label>
                                <input id="certName" type="text" maxLength={40} placeholder="اسمك هني..." value={certName} onChange={e => setCertName(e.target.value)} className="w-full max-w-md mx-auto block p-4 rounded-xl border-2 border-amber-500/40 bg-slate-950/60 text-center text-white font-black text-xl outline-none focus:border-amber-400" />
                                {certName && <p className="mt-4 text-3xl md:text-4xl font-black text-transparent bg-clip-text bg-gradient-to-b from-yellow-100 to-amber-400">{certName}</p>}
                            </div>
                            <div className="text-center mb-12">
                                <h3 className="font-black text-3xl md:text-4xl text-white mb-4 tracking-wide drop-shadow-md">الخلاصة الذهبية للماستر:</h3>""", page=p)
s = print_button_to_share(s, p, '''<ShareCard theme="amber" fileName="shahadat-al-master" title={certName ? `شهادة الماستر 🎓 — ${certName}` : 'شهادة الماستر 🎓'} subtitle={`تخرج من أكاديمية العادات • ${today}`}
                                label="صوّر شهادتك وشاركها 🎓"
                                lines={[
                                    { label: 'العب بملعبك', value: 'بختار العادات اللي تناسب طبيعتي' },
                                    { label: 'وزنية جولديلوكس', value: 'تحدياتي دايماً على حافة قدراتي' },
                                    { label: 'الممارسة المتعمدة', value: 'براجع أخطائي وأعدلها بتركيز' },
                                    { label: 'نظف نظامك', value: review.drop ? `بحذف: ${review.drop}` : 'كل فترة بسوي جرد حق عاداتي' },
                                ]} />''')
s = s.replace("const useP = makePersist('advanced-tactics');", '')
open(SRC + p + '.jsx', 'w', encoding='utf-8').write(
    header(p) + "\nconst ConfettiOnce = () => { useEffect(() => { burst(['#fbbf24', '#f59e0b', '#d97706']); }, []); return null; };\n" + s)

# ======================= SUMMARY =======================
p = 'summary'
s = open(SRC + p + '.orig.jsx', encoding='utf-8').read()
s = rep(s, "const { useState, useEffect } = React;", '', page=p)
s = rep(s, "const [activeTab, setActiveTab] = useState('quotes');", "const [activeTab, setActiveTab] = useP('activeTab', 'quotes');", page=p)
s = rep(s, "const [good, setGood] = useState(", "const [good, setGood] = useP('good', ", page=p)
s = rep(s, "const [bad, setBad] = useState(", "const [bad, setBad] = useP('bad', ", page=p)
s = rep(s, "Object.values(good).filter(v => v.trim() !== '')", "Object.values(good).filter(v => String(v || '').trim() !== '')", page=p)
s = rep(s, "Object.values(bad).filter(v => v.trim() !== '')", "Object.values(bad).filter(v => String(v || '').trim() !== '')", page=p)
# quotes
s = rep(s, '"النجاح هو نتاج عادات يومية، وليس تحولات تحدث مرة واحدة."', '"النجاح نتاج عادات يومية، لا تحوّلات تحدث مرة واحدة في العمر."', page=p)
s = rep(s, '"أفعل طريقة لتغيير عاداتك هي التركيز على منو تبي تصير، مو على شنو تبي تحقق."', '"أنجح طريقة لتغيير عاداتك هي أن تركّز على من تريد أن تصبح، لا على ما تريد أن تحققه."', page=p)
s = rep(s, '"الوقت يُكبّر الفرق بين النجاح والفشل، ويضخّم أي شي تغذّيه فيه."', '"الوقت يُكبّر الفارق بين النجاح والفشل، ويضاعف كل ما تغذّيه به."', page=p)
s = rep(s, '"الأهداف زينة عشان تحدد الاتجاه، بس الأنظمة هي اللي تحقق التقدم الفعلي."', '"الأهداف جيدة لتحديد الاتجاه، لكن الأنظمة هي الأفضل لتحقيق التقدم."', page=p)
# narrations
s = rep(s, 'text: "تخيّر لنفسك من كل خلق أحسنه فإن الخير عادة، وتجنّب من كلّ خلق أسوأه وجاهد نفسك على تجنّبه فإن الشرّ لحاجة."',
        'text: "تخيّر لنفسك من كل خلق أحسنه فإن الخير عادة، وتجنّب من كل خلق أسوأه وجاهد نفسك على تجنّبه فإن الشرّ لَجاجة."', page=p)
s = rep(s, 'source: "غرر الحكم ص٣٦١ ح٥٥٩٤، وص٣٤٣ ح٤٩١٢"', f'source: "{GHURAR}، ح٥٣٥٢ وح٤٩١٢"', page=p)
s = rep(s, 'meaning: "يدعو الإمام إلى أن يختار الإنسان لنفسه من بين الأخلاق كلّها أحسنها فتصير عادة ملازمة له، وأن يتجنّب من بينها أسوأها ويجاهد نفسه على الإبعاد عنه؛ لأن فعل الشرّ لا يكون إلا عن حاجة تدعو إليه لا عن طبع أصيل."',
        'meaning: "يدعو الإمام إلى أن يختار الإنسان لنفسه أحسن الأخلاق، لأن الخير إذا تكرّر صار عادة سهلة ملازمة له، وأن يجاهد نفسه على تجنّب أسوئها، لأن الشرّ لَجاجة: أي إصرار وعناد يتمادى فيه صاحبه كلما استرسل معه."', page=p)
s = rep(s, 'source: "غرر الحكم ص٢٣١ ح٤٦١٨"', f'source: "{GHURAR}، ح٤٦١٨"', page=p)
s = rep(s, '{ text: "عوّدوا أنفسكم الحلم.", speaker: "عن الإمام علي (عليه السلام)", source: "تحف العقول ص٢٢٤", meaning: "أمرٌ بأن يعتاد الإنسان الحلم، وهو ضبط النفس عند الغضب والصبر على ما يسوء، حتى يصير ذلك سجيّة راسخة فيه لا تكلّفاً عارضاً." }',
        f'{{ text: "خير الحلم التحلّم.", speaker: "عن الإمام علي (عليه السلام)", source: "{GHURAR}، ح٦٤٣٤", meaning: "أفضل الحلم ما يتكلّفه الإنسان ويروّض نفسه عليه حتى يصير له عادة وطبعاً، فالحلم يُكتسب بالتعوّد والتمرين، لا يولد مع الإنسان فقط." }}', page=p)
s = rep(s, 'source: "غرر الحكم ص٤٣٥ ح٩٩٤٦"', f'source: "{GHURAR}، ح٩٩٤٦"', page=p)
s = rep(s, '{ text: "عوّد أُذنك حسن الاستماع.", speaker: "عن الإمام علي (عليه السلام)", source: "غرر الحكم ص٣١٥ ح٤٢١١", meaning: "أمرٌ بأن يعتاد الإنسان حسن الاستماع لمن يتحدّث إليه، وهو الإنصات وحسن التلقّي، فإن ذلك من مكارم الأخلاق." }',
        f'{{ text: "عوّد أذنك حسن الاستماع، ولا تُصغِ إلى ما لا يزيد في صلاحك استماعه، فإن ذلك يُصدئ القلوب ويوجب المذام.", speaker: "عن الإمام علي (عليه السلام)", source: "{GHURAR}، ح٤٢١١", meaning: "أمرٌ بأن يعتاد الإنسان حسن الاستماع والإنصات لمن يتحدّث إليه، وألّا يشغل سمعه بما لا ينفعه، لأن الاستماع لما لا يُصلح يُصدئ القلب ويجلب الذم." }}', page=p)
s = rep(s, 'source: "غرر الحكم ص٣١٠ ح٤٠٥٥"', f'source: "{GHURAR}، ح٤٠٥٥"', page=p)
s = rep(s, '{ text: "بغلبة العادات الوصول إلى شرف المقامات.", speaker: "عن الإمام علي (عليه السلام)", source: "غرر الحكم ص٣٢٢ ح٧٤٨١"',
        f'{{ text: "بغلبة العادات الوصول إلى أشرف المقامات.", speaker: "عن الإمام علي (عليه السلام)", source: "{GHURAR}، ح٧٤٨١"', page=p)
s = rep(s, 'source: "غرر الحكم ص٣٢٢ ح٧٤٨٢"', f'source: "{GHURAR}، ح٧٤٨٢"', page=p)
# Kuwaiti wording
s = rep(s, 'كل قوانين بناء وتدمير العادات ملخصة بصفحة وحدة لتسهيل التطبيق.', 'كل قوانين بناء وتدمير العادات ملخصة بصفحة وحدة عشان يسهل عليك التطبيق.', page=p)
s = rep(s, '<i className="fa-solid fa-hammer"></i> كيف تبني عادة إيجابية؟', '<i className="fa-solid fa-hammer"></i> شلون تبني عادة زينة؟', page=p)
s = rep(s, '<i className="fa-solid fa-bomb"></i> كيف تدمر عادة سيئة؟', '<i className="fa-solid fa-bomb"></i> شلون تدمر عادة شينة؟', page=p)
s = rep(s, 'الغِ حفظ بطاقاتك البنكية', 'ألغِ حفظ بطاقاتك البنكية', page=p)
s = rep(s, '<p className="text-slate-400">الخطة الرسمية القابلة للطباعة.</p>', '<p className="text-slate-400">خطتك الرسمية جاهزة للطباعة والمشاركة.</p>', page=p)
s = rep(s, '<li><strong>الهوية:</strong> سأثبت هويتي كـ ({good.identity}).</li>', '<li><strong>الهوية:</strong> راح أثبت هويتي كـ ({good.identity}).</li>', page=p)
s = rep(s, '<li><strong>اللزقة والبيئة:</strong> بعد ({good.anchor}) سأبدأ. ومجهز بيئتي بـ ({good.env}).</li>', '<li><strong>اللزقة والبيئة:</strong> بعد ({good.anchor}) راح أبدأ. ومجهز بيئتي بـ ({good.env}).</li>', page=p)
s = rep(s, '<li><strong>عقد التوريط:</strong> إذا فشلت، سأدفع', '<li><strong>عقد التوريط:</strong> إذا فشلت، راح أدفع', page=p)
s = rep(s, 'لم تكتمل خطة (البناء). ارجع للمحرك وعبئ البيانات.', 'خطة (البناء) للحين ما كملت. ارجع لمحرك البناء وعبّ البيانات.', page=p)
s = rep(s, 'لم تكتمل خطة (التدمير). ارجع للمحرك وعبئ البيانات.', 'خطة (التدمير) للحين ما كملت. ارجع لمحرك التدمير وعبّ البيانات.', page=p)
# clipboard fallback
s = rep(s, """                if (navigator.clipboard) {
                    navigator.clipboard.writeText(text).then(() => {
                        setCopyMsg(type);
                        setTimeout(() => setCopyMsg(''), 2000);
                    });
                }""", """                const done = () => { setCopyMsg(type); setTimeout(() => setCopyMsg(''), 2000); };
                const fallback = () => {
                    const ta = document.createElement('textarea');
                    ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
                    document.body.appendChild(ta); ta.select();
                    try { document.execCommand('copy'); done(); } catch (e) { /* ignore */ }
                    ta.remove();
                };
                if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(done).catch(fallback);
                else fallback();""", page=p)
# share cards next to copy buttons
s = rep(s, """                                    {goodReady && (
                                        <button onClick={() => copyToClipboard(contractText, 'good')}""", """                                    {goodReady && (
                                        <div className="mt-6"><ShareCard theme="emerald" fileName="ahd-al-binaa" title="عهدي لبناء عادة 💪" subtitle={`أنا ${good.identity}`}
                                            lines={[
                                                { label: 'العادة', value: `${good.target} — الساعة ${good.time} في ${good.location}` },
                                                { label: 'اللزقة', value: `بعد ما ${good.anchor}` },
                                                { label: 'نسخة الدقيقتين', value: good.twoMin },
                                                { label: 'البيئة', value: good.env },
                                                { label: 'المكافأة', value: good.reward },
                                            ]} /></div>
                                    )}
                                    {goodReady && (
                                        <button onClick={() => copyToClipboard(contractText, 'good')}""", page=p)
s = rep(s, """                                    {badReady && (
                                        <button onClick={() => copyToClipboard(contractText, 'bad')}""", """                                    {badReady && (
                                        <div className="mt-6"><ShareCard theme="rose" fileName="brotocol-al-tadmeer" title="بروتوكول التدمير 💣" subtitle={`بنسف عادة: ${bad.target}`}
                                            lines={[
                                                { label: 'بخفيها', value: bad.hide },
                                                { label: 'تركي لها فرصة عشان', value: bad.mindset },
                                                { label: 'بصعّبها', value: bad.hard },
                                                { label: 'عقد التوريط', value: `إذا سويتها أدفع ${bad.penalty} د.ك حق ${bad.partner}` },
                                            ]} /></div>
                                    )}
                                    {badReady && (
                                        <button onClick={() => copyToClipboard(contractText, 'bad')}""", page=p)
s = rep(s, 'main className="flex-1 print-area md:h-screen overflow-y-auto', 'main className="flex-1 print-area md:h-[calc(100vh-53px)] overflow-y-auto', page=p)
s = re.sub(r"        const root = ReactDOM\.createRoot\(document\.getElementById\('root'\)\);.*$", "createRoot(document.getElementById('root')).render(<App />);\n", s, flags=re.S)
head = ("import React, { useState, useEffect } from 'react';\n"
        "import { createRoot } from 'react-dom/client';\n"
        "import { makePersist, ShareCard, burst } from '../shared.jsx';\n\n"
        "const useP = makePersist('summary');\nconst confetti = (opts) => burst(opts && opts.colors);\n")
open(SRC + p + '.jsx', 'w', encoding='utf-8').write(head + s)
print('ok')
