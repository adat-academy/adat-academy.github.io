import React, { useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { store, dayStr, addDays, burst, sparkle, CelLogo } from '../shared.jsx';

// ===== بيانات المستخدم (كلها من جهازه) =====
const LESSONS = [
    { page: 'index', href: 'intro.html', eyebrow: 'البداية', title: 'المقدمة', sub: 'سحر الـ ⁦1%⁩ والهوية', icon: 'fa-seedling', steps: 7, tone: 'violet' },
    { page: 'first-law', href: 'first-law.html', eyebrow: 'القانون الأول', title: 'خلها واضحة', sub: 'صيد روحك، برمجة المخ، اللصقة', icon: 'fa-eye', steps: 7, tone: 'sky' },
    { page: 'second-law', href: 'second-law.html', eyebrow: 'القانون الثاني', title: 'خلها جذابة', sub: 'الدوبامين، الإغراءات، الشلة', icon: 'fa-wand-magic-sparkles', steps: 7, tone: 'rose' },
    { page: 'third-law', href: 'third-law.html', eyebrow: 'القانون الثالث', title: 'خلها سهلة', sub: 'الفعل، الاحتكاك، الدقيقتين', icon: 'fa-bolt', steps: 7, tone: 'emerald' },
    { page: 'fourth-law', href: 'fourth-law.html', eyebrow: 'القانون الرابع', title: 'خلها مشبعة', sub: 'المكافأة، السلسلة، العقد', icon: 'fa-gift', steps: 7, tone: 'amber' },
    { page: 'advanced-tactics', href: 'advanced-tactics.html', eyebrow: 'الختام', title: 'التكتيكات المتقدمة', sub: 'من جيد لممتاز', icon: 'fa-mountain-sun', steps: 6, tone: 'indigo' },
];
// لون كل قانون (نفس ألوان المنهج)
const TONE = {
    violet: { text: 'text-violet-700', bar: 'bg-violet-600', soft: 'bg-violet-50', ring: 'border-violet-300', btn: 'bg-violet-600 hover:bg-violet-700', hex: '#7C3AED' },
    sky: { text: 'text-sky-700', bar: 'bg-sky-600', soft: 'bg-sky-50', ring: 'border-sky-300', btn: 'bg-sky-600 hover:bg-sky-700', hex: '#0284C7' },
    rose: { text: 'text-rose-700', bar: 'bg-rose-600', soft: 'bg-rose-50', ring: 'border-rose-300', btn: 'bg-rose-600 hover:bg-rose-700', hex: '#E11D48' },
    emerald: { text: 'text-emerald-700', bar: 'bg-emerald-600', soft: 'bg-emerald-50', ring: 'border-emerald-300', btn: 'bg-emerald-600 hover:bg-emerald-700', hex: '#059669' },
    amber: { text: 'text-amber-700', bar: 'bg-amber-500', soft: 'bg-amber-50', ring: 'border-amber-300', btn: 'bg-amber-600 hover:bg-amber-700', hex: '#D97706' },
    indigo: { text: 'text-indigo-700', bar: 'bg-indigo-600', soft: 'bg-indigo-50', ring: 'border-indigo-300', btn: 'bg-indigo-600 hover:bg-indigo-700', hex: '#4F46E5' },
};
const PRAYERS = { fajr: 'الفجر', dhuhrain: 'الظهرين', ishaain: 'العشائين', dhuhr: 'الظهر', asr: 'العصر', maghrib: 'المغرب', isha: 'العشاء' };
const wd = (d) => new Date(`${d}T12:00:00`).getDay();
const daysOf = (h) => (Array.isArray(h.days) && h.days.length ? h.days : [0, 1, 2, 3, 4, 5, 6]);
const isDue = (h, d) => daysOf(h).includes(wd(d));
const between = (a, b) => { let n = 0, d = a; while (d < b && n < 5000) { d = addDays(d, 1); n += 1; } return n; };
const fmtTime = (t) => {
    if (!t) return '';
    const [h, m] = t.split(':').map(Number);
    const ap = h < 4 ? 'بالليل' : h < 12 ? 'الصبح' : h < 16 ? 'الظهر' : h < 19 ? 'العصر' : 'بالليل';
    return `${((h + 11) % 12) + 1}:${String(m).padStart(2, '0')} ${ap}`;
};
// السلسلة الحالية لعادة (نفس حسبة صفحة عاداتي)
const curStreak = (c, h, today) => {
    const first = Object.keys(c).filter((k) => c[k]).sort()[0];
    const created = [h.created || today, first || today].sort()[0];
    let cur = 0, d = today;
    if (!(isDue(h, d) && c[d])) d = addDays(d, -1);
    for (let g = 0; g < 800 && d >= created; g++) { if (isDue(h, d)) { if (c[d]) cur += 1; else break; } d = addDays(d, -1); }
    return cur;
};

const readData = () => {
    const today = dayStr();
    const lessons = LESSONS.map((l) => {
        const done = store.get(`done:${l.page}`, false) === true;
        const seen = Math.min(l.steps, (store.get(`${l.page}:visited`, []) || []).length);
        return { ...l, done, seen, pct: done ? 100 : Math.min(95, Math.round((seen / l.steps) * 100)) };
    });
    const habits = store.get('my-habits:habits', []) || [];
    const checks = store.get('my-habits:checks', {}) || {};
    const bads = store.get('my-habits:bad', []) || [];
    const prog = store.get('my-habits:program', {}) || {};
    const review = store.get('review', {}) || {};
    const dueCards = Object.values(review).filter((c) => c && c.due <= today).length;
    const night = new Date().getHours() < 4 ? addDays(today, -1) : today;
    const muhDone = !!(store.get('my-habits:muhasaba', {}) || {})[night];
    const identity = ((store.get('index:identityData', {}) || {}).identity || '').trim();
    const lessonsDone = lessons.filter((l) => l.done).length;
    const started = habits.length > 0 || bads.length > 0 || !!prog.start; // اللي بدا عاداته قبل لا ننقفلها
    const unlocked = !!(lessons.find((l) => l.page === 'first-law') || {}).done || started; // تنفتح بعد القانون الأول
    const touched = lessons.some((l) => l.done || l.seen > 1) || !!store.get('index:active', null);
    const votes = habits.reduce((n, h) => n + Object.values(checks[h.id] || {}).filter(Boolean).length, 0);
    const progDone = Object.keys(prog.done || {}).length;
    const points = Math.min(30, lessonsDone * 3 + Math.min(12, votes) + (progDone ? Math.min(6, Math.ceil(progDone / 5)) : 0));
    return { today, lessons, habits, checks, bads, dueCards, muhDone, identity, lessonsDone, unlocked, started, isNew: !touched && !started, points };
};

// ===== منحنى الـ ١٪ (تقدمك) =====
const N = 30;
const curvePts = Array.from({ length: N }, (_, i) => {
    const t = i / (N - 1);
    return { x: 24 + t * 552, y: 196 - ((Math.exp(3.1 * t) - 1) / (Math.exp(3.1) - 1)) * 168, r: 3.2 + t * 7.5 };
});
const pathD = `M${curvePts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' L')}`;
const Curve = ({ lit }) => (
    <svg viewBox="0 0 600 220" className="w-full h-auto" role="img" aria-label={`منحنى تقدمك: ${lit} من ${N} نقطة`} dir="ltr">
        <defs>
            <linearGradient id="hc-gold" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stopColor="#E8A317" /><stop offset="1" stopColor="#FCD97A" /></linearGradient>
            <filter id="hc-glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="5" /></filter>
        </defs>
        {[50, 100, 150, 200].map((y) => <line key={y} x1="0" x2="600" y1={y} y2={y} className="hm-grid" strokeWidth="1" />)}
        <path d={pathD} className="hc-path" fill="none" stroke="#C4B5FD" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" pathLength="1" />
        {curvePts.map((p, i) => {
            const on = i < lit, head = lit > 0 && i === lit - 1;
            return (
                <g key={i} className="hc-dot" style={{ '--i': i }}>
                    {head && <circle cx={p.x} cy={p.y} r={p.r + 9} fill="#FCD97A" opacity=".55" filter="url(#hc-glow)" className="hc-pulse" />}
                    <circle cx={p.x} cy={p.y} r={p.r} fill={on ? 'url(#hc-gold)' : 'var(--hm-dot)'} stroke={on ? '#B7791F' : '#C4B5FD'} strokeWidth={on ? 1 : 1.6} />
                </g>
            );
        })}
    </svg>
);

// ===== حلقة اليوم =====
const Ring = ({ value, total, size = 76 }) => {
    const r = size / 2 - 7, c = 2 * Math.PI * r, p = total ? value / total : 0;
    return (
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="shrink-0" dir="ltr" role="img" aria-label={`خلصت ${value} من ${total} اليوم`}>
            <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgba(255,255,255,.22)" strokeWidth="8" />
            <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#FCD34D" strokeWidth="8" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - p)} transform={`rotate(-90 ${size / 2} ${size / 2})`} style={{ transition: 'stroke-dashoffset .6s' }} />
            <text x="50%" y="54%" textAnchor="middle" dominantBaseline="middle" fill="#fff" fontWeight="900" fontSize={size / 4.2}>{total ? `${value}/${total}` : '—'}</text>
        </svg>
    );
};

const greet = () => { const h = new Date().getHours(); return h < 4 ? 'سهرانين؟' : h < 12 ? 'صباح الخير' : h < 17 ? 'هلا والله' : 'مساء الخير'; };
const Gem = ({ on = true, s = 14, c = '#FCD34D' }) => <svg width={s} height={Math.round(s * 1.3)} viewBox="0 0 30 39" aria-hidden="true" style={{ display: 'inline-block', verticalAlign: '-2px' }}><path d="M15 2 L28 19.5 L15 37 L2 19.5 Z" fill={on ? c : 'none'} stroke={on ? c : '#fff'} strokeWidth="2.6" strokeLinejoin="round" opacity={on ? 1 : 0.35} /></svg>;
const daysWord = (n) => (n === 1 ? 'يوم' : n === 2 ? 'يومين' : n <= 10 ? 'أيام' : 'يوم');
const STYLE = `
    .hm{--hm-dot:#fff;background:radial-gradient(1100px 480px at 85% -10%,#F3EEFF 0%,rgba(255,255,255,0) 60%),#F8F7FC}
    html.dark .hm{--hm-dot:#1e1b4b;background:radial-gradient(1100px 480px at 85% -10%,rgba(76,29,149,.35) 0%,rgba(2,6,23,0) 60%),#020617}
    .hm-grid{stroke:#EDE9FE} html.dark .hm-grid{stroke:#1e1b4b}
    .hm-kufi{font-family:'Tajawal',sans-serif;font-weight:900;letter-spacing:-.01em}
    .hm .hm-kufi{line-height:1.4}
    @keyframes hmRise{from{opacity:0;transform:translateY(18px)}to{opacity:1;transform:none}}
    .hm-rise{opacity:0;animation:hmRise .7s cubic-bezier(.2,.8,.2,1) forwards;animation-delay:calc(var(--i,0)*70ms + 120ms)}
    @keyframes hcDraw{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}
    .hc-path{stroke-dasharray:1;stroke-dashoffset:1;animation:hcDraw 1.6s cubic-bezier(.6,0,.2,1) .15s forwards}
    @keyframes hcPop{0%{opacity:0;transform:scale(.3)}60%{transform:scale(1.2)}100%{opacity:1;transform:scale(1)}}
    .hc-dot{transform-box:fill-box;transform-origin:center;opacity:0;animation:hcPop .45s ease-out forwards;animation-delay:calc(var(--i)*45ms + .3s)}
    .hc-pop{animation:hcPop .5s cubic-bezier(.2,.9,.3,1.4) both}
    @keyframes hcPulse{0%,100%{opacity:.25}50%{opacity:.75}}
    .hc-pulse{animation:hcPulse 2.2s ease-in-out infinite 1.8s}
    @keyframes hmFloat{0%,100%{transform:translateY(0) rotate(0)}50%{transform:translateY(-8px) rotate(-6deg)}}
    .hm-float{animation:hmFloat 6s ease-in-out infinite}
    .hc-ring{position:absolute;inset:-3px;border-radius:9999px;border:3px solid #A78BFA;animation:hcRing .9s ease-out forwards;pointer-events:none}
    @keyframes hcRing{from{opacity:.9;transform:scale(1)}to{opacity:0;transform:scale(1.5)}}
    input.hm-range.hm-down::-webkit-slider-thumb{background:#64748B;box-shadow:0 0 10px rgba(100,116,139,.4)}input.hm-range.hm-down::-moz-range-thumb{background:#64748B}
    @media (prefers-reduced-motion:reduce){.hm-rise,.hc-dot{opacity:1;animation:none}.hc-path{stroke-dashoffset:0;animation:none}.hc-pulse,.hm-float,.hc-ring,.hc-pop{animation:none}}
`;

// ===================================================================
// الزاير اليديد
// ===================================================================
const LAWS = [
    { n: '1', eb: 'القانون الأول', t: 'خلها واضحة', s: 'راح تتعلم شلون تصمم عاداتك وتحط لها وقت ومكان واضح.', e: '👀', c: 'sky' },
    { n: '2', eb: 'القانون الثاني', t: 'خلها جذابة', s: 'تربط العادة بشي تحبه، وتختار ناس يشجعونك.', e: '✨', c: 'rose' },
    { n: '3', eb: 'القانون الثالث', t: 'خلها سهلة', s: 'عادات سهلة بدقيقتين.', e: '⚡', c: 'emerald' },
    { n: '4', eb: 'القانون الرابع', t: 'خلها مشبعة', s: 'تكافئ نفسك على طول، وتشوف سلسلتك تكبر.', e: '🎁', c: 'amber' },
];
const LAW_BOX = {
    sky: 'bg-sky-50 border-sky-200', rose: 'bg-rose-50 border-rose-200', emerald: 'bg-emerald-50 border-emerald-200', amber: 'bg-amber-50 border-amber-200',
};
const HOW = [
    ['📖', 'اقرا الدرس', 'كل درس مقسّم على خطوات، وكل خطوة راح تاخذ دقايق وفيها تمرين.'],
    ['✍️', 'طبّقها على نفسك', 'تصمم عادتك وتحدد وقتها ومكانها.'],
    ['🔥', 'تابع يومك', 'تسجل عاداتك وتشوف سلسلتك تكبر.'],
];
const START = 'intro.html';

// نفس خلفية أيقونة الموقع
const HERO_BG = 'radial-gradient(110% 95% at 50% 28%, #6D28D9 0%, #4C1D95 45%, #1E0B45 100%)';

// تحسنك وتراجعك: كل واحد بطاقة لحاله، وشريط لحاله
const CurveCard = ({ up, id, small }) => {
    const [days, setDays] = useState(1);
    const W = 400, H = 150, P = 12, base = up ? 1.01 : 0.99;
    const f = (k) => Math.pow(base, k), top = up ? f(365) : 1, low = up ? 1 : 0;
    const X = (k) => P + (W - 2 * P) * k / 365, Y = (v) => H - P - (H - 2 * P) * (v - low) / (top - low);
    const line = (d) => Array.from({ length: 61 }, (_, i) => d * i / 60).map((k) => `${X(k).toFixed(1)},${Y(f(k)).toFixed(1)}`).join(' ');
    const when = days === 1 ? 'اليوم الأول' : days === 2 ? 'بعد يومين' : `بعد ${days} ${daysWord(days)}`;
    const v = f(days), c = up ? '#7C3AED' : '#64748B';
    return (
        <div className={`rounded-2xl p-4 ${up ? 'bg-violet-50' : 'bg-slate-100'}`}>
            <div className="flex items-center justify-between gap-3">
                <h3 className={`font-black text-base ${up ? 'text-violet-800' : 'text-slate-700'}`}><i className={`fa-solid ${up ? 'fa-arrow-trend-up' : 'fa-arrow-trend-down'} -scale-x-100 ml-2`} aria-hidden="true"></i>{up ? 'تحسنك' : 'تراجعك'} ⁦1%⁩ كل يوم</h3>
                <p className={`hm-kufi tabular-nums ${small ? 'text-3xl' : 'text-4xl'} ${up ? 'text-violet-800' : 'text-slate-600'}`} dir="ltr">×{v >= 10 ? v.toFixed(1) : v.toFixed(2)}</p>
            </div>
            <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto -scale-x-100 my-2" dir="ltr" aria-hidden="true">
                <line x1={P} x2={W - P} y1={Y(1)} y2={Y(1)} stroke={up ? '#C4B5FD' : '#CBD5E1'} strokeWidth="2" strokeDasharray="5 6" />
                <polyline points={line(365)} fill="none" stroke={c} strokeWidth="3" strokeLinecap="round" opacity=".18" />
                <polyline points={line(days)} fill="none" stroke={c} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
                <circle cx={X(days)} cy={Y(v)} r="8" fill={c} stroke="#fff" strokeWidth="3" />
            </svg>
            <label htmlFor={id} className={`block font-black mb-2 ${up ? 'text-violet-900' : 'text-slate-700'}`}><span className="tabular-nums">{when}</span></label>
            <input id={id} type="range" min="1" max="365" value={days} onChange={(e) => setDays(+e.target.value)} className={up ? 'hm-range' : 'hm-range hm-down'} aria-valuetext={`${when}: ${v.toFixed(2)} من مستواك اليوم`} />
        </div>
    );
};
const TryCurve = ({ small = false }) => {
    const k = small ? '-m' : '';
    return (
        <section className={`hm-rise bg-white border border-slate-200 rounded-3xl ${small ? 'p-5' : 'p-8'}`} style={{ '--i': 4 }} aria-labelledby={`try-t${k}`}>
            <div className={small ? 'space-y-8' : 'grid grid-cols-2 gap-8'}>
                <div>
                    <h2 id={`try-t${k}`} className={`hm-kufi text-violet-950 ${small ? 'text-2xl' : 'text-3xl'}`}>جرّب بنفسك: لو تحسّنت ⁦1%⁩؟</h2>
                    <p className="text-slate-500 font-bold mt-1 mb-4 [text-wrap:balance]">حرّك الشريط وشوف شنو يصير لو تحسّنت كل يوم ⁦1%⁩ بس.</p>
                    <CurveCard up id={`try-up${k}`} small={small} />
                </div>
                <div>
                    <h2 className={`hm-kufi text-violet-950 ${small ? 'text-2xl' : 'text-3xl'}`}>جرّب بنفسك: لو تراجعت ⁦1%⁩؟</h2>
                    <p className="text-slate-500 font-bold mt-1 mb-4 [text-wrap:balance]">حرّك الشريط وشوف شنو يصير لو تراجعت كل يوم ⁦1%⁩ بس.</p>
                    <CurveCard id={`try-down${k}`} small={small} />
                </div>
            </div>
        </section>
    );
};

// كرت عادة تجريبي (تقدر تضغطه)
const DemoHabit = () => {
    const [done, setDone] = useState(false);
    return (
        <div className="relative bg-white text-slate-900 rounded-3xl p-3 pr-4 flex items-center gap-3 shadow-[0_24px_50px_-20px_rgba(30,10,80,.6)] w-[22rem] max-w-full">
            <span className="hm-float w-12 h-12 rounded-2xl bg-violet-50 flex items-center justify-center text-2xl" aria-hidden="true">📖</span>
            <span className="flex-1 min-w-0 text-right">
                <span className="block font-black">أقرا صفحتين</span>
                <span className="block text-xs font-bold text-slate-500">بعد المغرب · <span key={done} className="hc-pop inline-block text-orange-600">🔥 {done ? 7 : 6} أيام</span></span>
            </span>
            <button type="button" onClick={() => { setDone(!done); if (!done) burst(['#7C3AED', '#FCD34D', '#10B981']); }} aria-pressed={done} aria-label={done ? 'شيل التسجيل' : 'جرّب: سجّل العادة'}
                className={`relative w-14 h-14 rounded-full flex items-center justify-center text-xl transition-all duration-300 ${done ? 'bg-emerald-500 text-white' : 'border-[3px] border-violet-300 text-violet-300 hover:border-violet-500 hover:text-violet-500'}`}>
                <i className={`fa-solid fa-check ${done ? 'hc-pop' : ''}`} aria-hidden="true"></i>
                {done && <span className="hc-ring" aria-hidden="true"></span>}
            </button>
        </div>
    );
};

const Quote = ({ i }) => (
    <figure className="hm-rise text-center bg-white border border-amber-200/70 rounded-3xl px-6 py-8" style={{ '--i': i }}>
        <figcaption className="text-xs font-black text-amber-800 mb-2">من أقوال أهل البيت (عليهم السلام)</figcaption>
        <blockquote className="m-0 hm-kufi text-violet-950 text-2xl md:text-3xl">«العادة طبعٌ ثان.»</blockquote>
        <p className="text-slate-500 font-bold text-xs mt-2">عن الإمام علي (عليه السلام) · تصنيف غرر الحكم، ح7477</p>
    </figure>
);


// ===== جربها: جملة اللصقة تصير كرت عادة =====
const TryStack = ({ i = 1, wide = false }) => {
    const hid = wide ? 'stack-t2' : 'stack-t';
    const EX_A = 'أصلي الفجر', EX_B = 'أقرا صفحتين';
    const [after, setAfter] = useState(EX_A);
    const [act, setAct] = useState(EX_B);
    const [on, setOn] = useState(false);
    const A = after.trim() || 'أصلي الفجر', B = act.trim() || 'أقرا صفحتين';
    // اللي يكتبه هني يلقاه جاهز بخطوة اللصقة (إذا ما كتب هناك شي قبل)
    const free = React.useRef(null);
    const save = () => {
        if (free.current === null) { const st = store.get('first-law:stacking', null); free.current = !(st && (st.current || st.newAction)); }
        const mine = (after.trim() && after.trim() !== EX_A) || (act.trim() && act.trim() !== EX_B);
        if (mine && free.current) store.set('first-law:stacking', { current: after.trim(), newAction: act.trim() });
    };
    const tick = () => setOn(!on);
    return (
        <section className={`hm-rise bg-white rounded-3xl border border-slate-200 p-5 ${wide ? 'md:p-8' : ''}`} style={{ '--i': i }} aria-labelledby={hid}>
            <p className="text-xs font-black text-violet-700">تمرين من القانون الأول</p>
            <h2 id={hid} className={`hm-kufi text-slate-900 mt-1 ${wide ? 'text-3xl' : 'text-2xl'}`}>جرّب تمرين من الدورة</h2>
            <p className="text-slate-500 font-bold text-sm mt-1 mb-4">هذا مثال. غيّره لعادتك وشوف شلون تصير.</p>
            <div className={wide ? 'grid grid-cols-2 gap-8 items-start' : ''}>
                <div className="space-y-3">
                    <label className="block"><span className="block text-sm font-black text-slate-700 mb-1.5">بعد ما...</span>
                        <input type="text" maxLength={40} value={after} onChange={(e) => setAfter(e.target.value)} onBlur={save} placeholder="أصلي الفجر" className="w-full min-h-[52px] px-4 rounded-2xl border-2 border-slate-200 bg-slate-50 font-bold text-slate-900 outline-none focus:border-violet-500" /></label>
                    <label className="block"><span className="block text-sm font-black text-slate-700 mb-1.5">راح...</span>
                        <input type="text" maxLength={40} value={act} onChange={(e) => setAct(e.target.value)} onBlur={save} placeholder="أقرا صفحتين" className="w-full min-h-[52px] px-4 rounded-2xl border-2 border-slate-200 bg-slate-50 font-bold text-slate-900 outline-none focus:border-violet-500" /></label>
                </div>
                <div className={wide ? '' : 'mt-4'}>
                    <div className="rounded-2xl border border-slate-200 p-4 flex items-center gap-3 shadow-[0_18px_36px_-28px_rgba(30,27,58,.5)]" aria-live="polite">
                        <button type="button" onClick={tick} aria-pressed={on} aria-label={`${on ? 'شيل تسجيل' : 'سجّل'} ${B}`}
                            className={`relative shrink-0 w-12 h-12 rounded-full flex items-center justify-center transition-all duration-300 ${on ? 'bg-indigo-600 text-white' : 'border-[3px] border-slate-300 text-transparent'}`}>
                            <i className={`fa-solid fa-check ${on ? 'hc-pop' : ''}`} aria-hidden="true"></i>
                        </button>
                        <span className="flex-1 min-w-0"><span className="block font-black text-slate-900 truncate">{B}</span><span className="block text-xs font-bold text-slate-500 truncate">بعد ما {A}</span></span>
                        <span className={`text-sm font-black ${on ? 'text-amber-700' : 'text-slate-500'}`}>{on ? 'أول يوم' : 'اليوم'}</span>
                    </div>
                    <p className="text-sm font-bold text-slate-600 mt-3 leading-relaxed">«بعد ما <span className="text-violet-700">{A}</span>، راح <span className="text-violet-700">{B}</span>.»</p>
                </div>
            </div>
        </section>
    );
};

// ===== حقايق تخليه ما يفوت الموقع =====
const FACTS = [
    ['fa-gift', 'مجاني بالكامل', 'كل الدروس والأدوات'],
    ['fa-user-slash', 'بدون تسجيل', 'لا إيميل ولا رقم'],
    ['fa-comments', 'باللهجة الكويتية', 'كأن واحد من ربعك يشرح'],
    ['fa-mobile-screen', 'مثل التطبيق', 'تحطه بشاشة التلفون'],
];
const Facts = ({ i = 1, wide = false }) => (
    <section className="hm-rise" style={{ '--i': i }} aria-label="ليش هالموقع">
        <ul className={`grid gap-3 ${wide ? 'grid-cols-4' : 'grid-cols-2'}`}>
            {FACTS.map(([ic, t, s]) => (
                <li key={t} className="bg-white border border-slate-200 rounded-2xl p-4">
                    <i className={`fa-solid ${ic} text-violet-600 text-lg`} aria-hidden="true"></i>
                    <span className="block font-black text-slate-900 mt-2">{t}</span>
                    <span className="block text-xs font-bold text-slate-500 mt-0.5">{s}</span>
                </li>
            ))}
        </ul>
        <p className={`text-slate-600 font-bold text-sm leading-relaxed mt-3 ${wide ? 'text-center' : ''}`}>مبني على كتاب «العادات الذرية»، من أكثر كتب العادات مبيعاً بالعالم، مع أقوال أهل البيت (عليهم السلام).</p>
    </section>
);

const Landing = () => (
    <>
        {/* ===== التلفون والآيباد: بسيطة ===== */}
        <div className="lg:hidden max-w-xl mx-auto px-4 pt-4 pb-10 space-y-5">
            <header className="hm-rise relative overflow-hidden rounded-[2rem] p-6 sm:p-8 text-white shadow-[0_30px_60px_-30px_rgba(46,16,101,.9)]" style={{ '--i': 0, background: HERO_BG }}>
                <div className="flex items-center justify-between gap-3">
                    <p className="inline-flex text-xs font-black bg-white/15 border border-white/20 rounded-full px-3 py-1">دورة تفاعلية باللهجة الكويتية</p>
                    <span className="cel-solo shrink-0" style={{ width: 56 }} aria-hidden="true"><CelLogo size={56} /></span>
                </div>
                <h1 className="hm-kufi text-[2rem] sm:text-5xl leading-[1.3] mt-3">شلون نبني عادات تغيّر حياتنا بحيث نتحسن <span className="text-amber-300 whitespace-nowrap"><bdi dir="ltr">1%</bdi> كل يوم</span></h1>
                <p className="text-violet-100 font-bold text-base leading-relaxed mt-3">راح ندرس ونطبق منهج كتاب «العادات الذرية» اللي هدفه يغيّر عاداتنا أو يحسّنها أو يثبّتها بصورة يومية، على طريقة دورة تفاعلية.</p>
                <a href={START} className="mt-6 flex items-center justify-center gap-2 min-h-[56px] bg-white text-violet-900 font-black text-lg rounded-2xl hover:bg-violet-50">ابدأ الدورة <i className="fa-solid fa-chevron-left text-sm" aria-hidden="true"></i></a>
                <p className="text-center text-violet-100 text-sm font-bold mt-3"><i className="fa-solid fa-lock text-xs ml-1" aria-hidden="true"></i> كل شي محفوظ بجهازك</p>
            </header>

            <Facts i={1} />
            <section className="hm-rise" style={{ '--i': 2 }} aria-labelledby="learn-t">
                <h2 id="learn-t" className="hm-kufi text-violet-950 text-2xl">شنو بتتعلم؟</h2>
                <p className="text-slate-500 font-bold text-sm mb-3">أربع قوانين لفهم وتغيير وتحسين عاداتنا للأبد.</p>
                <ol className="space-y-2.5">
                    {LAWS.map((l) => (
                        <li key={l.n} className="flex items-start gap-3 bg-white rounded-2xl border border-slate-200 p-4">
                            <span className={`w-10 h-10 shrink-0 rounded-xl flex items-center justify-center font-black ${TONE[l.c].soft} ${TONE[l.c].text}`}>{l.n}</span>
                            <span><span className={`block text-xs font-black ${TONE[l.c].text}`}>{l.eb}</span><span className="block font-black text-slate-900 text-lg leading-snug">{l.t}</span><span className="block text-slate-500 font-bold text-sm mt-0.5">{l.s}</span></span>
                        </li>
                    ))}
                </ol>
            </section>

            <section className="hm-rise" style={{ '--i': 3 }} aria-labelledby="how-t">
                <h2 id="how-t" className="hm-kufi text-violet-950 text-2xl mb-3">شلون راح تمشي الدورة؟</h2>
                <ol className="space-y-3">
                    {HOW.map(([e, t, s], i) => (
                        <li key={t} className="flex items-start gap-3"><span className="w-9 h-9 shrink-0 rounded-full bg-violet-600 text-white font-black flex items-center justify-center">{i + 1}</span><span><span className="block font-black text-slate-900">{t}</span><span className="block text-slate-500 font-bold text-sm">{s}</span></span></li>
                    ))}
                </ol>
            </section>

            <TryStack i={4} />
            <TryCurve small />
            <Quote i={4} />
            <a href={START} className="hm-rise flex items-center justify-center gap-2 min-h-[56px] bg-violet-600 hover:bg-violet-700 text-white font-black text-lg rounded-2xl shadow-lg" style={{ '--i': 5 }}>ابدأ الدورة <i className="fa-solid fa-chevron-left text-sm" aria-hidden="true"></i></a>
        </div>

        {/* ===== الكمبيوتر: غنية ===== */}
        <div className="hidden lg:block max-w-6xl mx-auto px-8 pt-8 pb-16 space-y-16">
            <header className="hm-rise relative overflow-hidden rounded-[2.5rem] px-16 pt-16 pb-14 text-center text-white shadow-[0_40px_80px_-40px_rgba(46,16,101,.9)]" style={{ '--i': 0, background: HERO_BG }}>
                <span className="cel-solo relative mx-auto mb-5" style={{ width: 96 }} aria-hidden="true"><CelLogo size={96} /></span>
                <p className="relative inline-flex text-sm font-black bg-white/15 border border-white/20 rounded-full px-4 py-1.5">دورة تفاعلية باللهجة الكويتية</p>
                <h1 className="relative hm-kufi text-5xl xl:text-6xl leading-[1.3] mt-6">شلون نبني عادات تغيّر حياتنا<br />بحيث نتحسن <span className="text-amber-300 whitespace-nowrap"><bdi dir="ltr">1%</bdi> كل يوم</span></h1>
                <p className="relative text-violet-100 font-bold text-xl leading-relaxed mt-5 max-w-2xl mx-auto">راح ندرس ونطبق منهج كتاب «العادات الذرية» اللي هدفه يغيّر عاداتنا أو يحسّنها أو يثبّتها بصورة يومية، على طريقة دورة تفاعلية.</p>
                <a href={START} className="relative mt-8 inline-flex items-center gap-3 min-h-[60px] px-10 bg-white text-violet-900 font-black text-xl rounded-2xl hover:-translate-y-0.5 hover:shadow-[0_20px_40px_-15px_rgba(0,0,0,.5)] transition-all">ابدأ الدورة <i className="fa-solid fa-chevron-left text-base" aria-hidden="true"></i></a>
            </header>

            <div className="max-w-4xl mx-auto space-y-6 -mt-8"><Facts i={2} wide /></div>

            <section className="max-w-4xl mx-auto" aria-labelledby="learn-t2">
                <h2 id="learn-t2" className="hm-kufi text-violet-950 text-4xl">شنو بتتعلم؟</h2>
                <p className="text-slate-500 font-bold mt-1 mb-6">أربع قوانين لفهم وتغيير وتحسين عاداتنا للأبد.</p>
                <ol className="grid grid-cols-2 gap-4">
                    {LAWS.map((l, i) => (
                        <li key={l.n} className={`hm-rise group rounded-3xl border p-6 transition-transform hover:-translate-y-1 ${LAW_BOX[l.c]}`} style={{ '--i': 5 + i }}>
                            <span className={`w-11 h-11 mb-3 rounded-xl flex items-center justify-center font-black text-lg bg-white ${TONE[l.c].text}`} aria-hidden="true">{l.n}</span>
                            <span className={`block text-sm font-black ${TONE[l.c].text}`}>{l.eb}</span>
                            <span className="block hm-kufi text-slate-900 text-2xl mt-0.5">{l.t}</span>
                            <span className="block text-slate-600 font-bold mt-1">{l.s}</span>
                        </li>
                    ))}
                </ol>
            </section>

            <section className="max-w-4xl mx-auto" aria-labelledby="how-t2">
                <div>
                    <h2 id="how-t2" className="hm-kufi text-violet-950 text-4xl">شلون راح تمشي الدورة؟</h2>
                    <p className="text-slate-500 font-bold mt-1 mb-6 leading-relaxed">ما تحتاج حساب ولا تسجيل. تفتح الدرس، تقرا، تطبق، وكل شي ينحفظ على جهازك.</p>
                </div>
                <ol className="grid grid-cols-3 gap-4">
                    {HOW.map(([e, t, s], i) => (
                        <li key={t} className="hm-rise bg-white rounded-3xl border border-slate-200 p-6" style={{ '--i': 9 + i }}>
                            <span className="w-11 h-11 mb-3 rounded-full bg-violet-600 text-white flex items-center justify-center font-black text-lg" aria-hidden="true">{i + 1}</span>
                            <span><span className="block font-black text-slate-900 text-lg">{t}</span><span className="block text-slate-500 font-bold text-sm">{s}</span></span>
                        </li>
                    ))}
                </ol>
            </section>

            <div className="max-w-4xl mx-auto"><TryStack i={12} wide /></div>
            <div className="max-w-4xl mx-auto"><TryCurve /></div>
            <div className="max-w-4xl mx-auto"><Quote i={12} /></div>
            <div className="text-center">
                <a href={START} className="inline-flex items-center gap-3 min-h-[60px] px-12 bg-violet-600 hover:bg-violet-700 text-white font-black text-xl rounded-2xl shadow-[0_20px_40px_-18px_rgba(109,40,217,.9)] transition-colors">ابدأ الدورة <i className="fa-solid fa-chevron-left text-base" aria-hidden="true"></i></a>
                <p className="text-slate-500 font-bold text-sm mt-3"><i className="fa-solid fa-lock text-xs ml-1" aria-hidden="true"></i> كل شي محفوظ بجهازك</p>
            </div>
        </div>
    </>
);


// ===== «ضيفه على شاشتك» =====
const isStandalone = () => { try { return window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true; } catch (e) { return false; } };
const isIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const InstallHint = ({ i }) => {
    const [prompt, setPrompt] = useState(() => (typeof window !== 'undefined' ? window.adatInstall || null : null));
    const [hidden, setHidden] = useState(() => {
        if (isStandalone()) return true;
        const until = store.get('installHint', 0);
        return typeof until === 'number' && until > Date.now();
    });
    const [howTo, setHowTo] = useState(false);
    React.useEffect(() => {
        const on = () => setPrompt(window.adatInstall || null);
        window.addEventListener('adat-install', on);
        const done = () => { setHidden(true); store.set('installHint', Date.now() + 3650 * 864e5); };
        window.addEventListener('appinstalled', done);
        return () => { window.removeEventListener('adat-install', on); window.removeEventListener('appinstalled', done); };
    }, []);
    const ios = isIOS();
    if (hidden || (!prompt && !ios)) return null;
    const later = () => { setHidden(true); store.set('installHint', Date.now() + 30 * 864e5); };
    const add = async () => {
        if (prompt) { prompt.prompt(); try { const r = await prompt.userChoice; if (r && r.outcome === 'accepted') { setHidden(true); store.set('installHint', Date.now() + 3650 * 864e5); } } catch (e) { /* */ } window.adatInstall = null; setPrompt(null); }
        else setHowTo(!howTo);
    };
    return (
        <section className="hm-rise lg:hidden bg-white rounded-3xl border border-violet-200 p-4" style={{ '--i': i }} aria-labelledby="inst-t">
            <div className="flex items-center gap-3">
                <img src="icon-192.png" alt="" width="44" height="44" className="w-11 h-11 rounded-xl shrink-0" />
                <div className="flex-1 min-w-0">
                    <h2 id="inst-t" className="font-black text-slate-900">حطه على شاشة تلفونك</h2>
                    <p className="text-slate-500 font-bold text-xs">يفتح مثل التطبيق، وترجع لعاداتك بضغطة.</p>
                </div>
                <button type="button" onClick={later} className="shrink-0 w-11 h-11 rounded-xl text-slate-500 hover:bg-slate-100" aria-label="مو الحين"><i className="fa-solid fa-xmark" aria-hidden="true"></i></button>
            </div>
            <button type="button" onClick={add} aria-expanded={prompt ? undefined : howTo} className="mt-3 w-full min-h-[48px] rounded-2xl bg-violet-600 hover:bg-violet-700 text-white font-black flex items-center justify-center gap-2">
                <i className="fa-solid fa-mobile-screen-button" aria-hidden="true"></i> {prompt ? 'ضيفه على الشاشة' : 'شلون أضيفه؟'}
            </button>
            {howTo && !prompt && (
                <ol className="mt-3 space-y-2 text-sm font-bold text-slate-700">
                    <li className="flex items-center gap-2"><span className="w-6 h-6 rounded-full bg-violet-100 text-violet-700 flex items-center justify-center text-xs shrink-0">1</span>افتح الموقع من سفاري</li>
                    <li className="flex items-center gap-2"><span className="w-6 h-6 rounded-full bg-violet-100 text-violet-700 flex items-center justify-center text-xs shrink-0">2</span>اضغط زر المشاركة <i className="fa-solid fa-arrow-up-from-bracket text-violet-600" aria-label="(المربع اللي فيه سهم لفوق)"></i> تحت</li>
                    <li className="flex items-center gap-2"><span className="w-6 h-6 rounded-full bg-violet-100 text-violet-700 flex items-center justify-center text-xs shrink-0">3</span>اختار «إضافة إلى الشاشة الرئيسية»</li>
                </ol>
            )}
        </section>
    );
};

// ===================================================================
// اللي راجع
// ===================================================================
const Dashboard = ({ d0 }) => {
    const [checks, setChecksState] = useState(d0.checks);
    const d = { ...d0, checks };
    const today = d.today;
    const due = d.habits.filter((h) => isDue(h, today));
    const doneToday = due.filter((h) => (checks[h.id] || {})[today]).length;
    const best = d.habits.reduce((m, h) => Math.max(m, curStreak(checks[h.id] || {}, h, today)), 0);
    const next = d.lessons.find((l) => !l.done);
    const hour = new Date().getHours();
    const toggle = (h) => {
        const hc = { ...(checks[h.id] || {}) };
        if (hc[today]) delete hc[today]; else hc[today] = true;
        const nc = { ...checks, [h.id]: hc };
        if (hc[today] && due.every((x) => (nc[x.id] || {})[today])) sparkle();
        setChecksState(nc); store.set('my-habits:checks', nc);
    };
    const sortedDue = [...due].sort((x, y) => ((x.time || '99') < (y.time || '99') ? -1 : 1));
    const left = due.length - doneToday;
    const title = !d.habits.length ? (next ? 'كمّل رحلتك' : 'خلصت الدورة') : !due.length ? 'يوم راحة اليوم' : !left ? 'يومك كامل' : left === 1 ? 'باقي لك عادة وحدة اليوم' : left === 2 ? 'باقي لك عادتين اليوم' : `باقي لك ${left} ${left <= 10 ? 'عادات' : 'عادة'} اليوم`;
    const doneN = d.lessons.filter((l) => l.done).length;
    const nudges = [];
    if (d.habits.length && !d.muhDone && (hour >= 20 || hour < 4)) nudges.push({ href: 'my-habits.html#tab=today', icon: 'fa-moon', t: 'حاسب نفسك الليلة', s: 'دقيقة وحدة قبل النوم' });
    if (d.dueCards) nudges.push({ href: 'my-habits.html#tab=review', icon: 'fa-brain', t: `${d.dueCards} بطاقة مراجعة تنطرك`, s: 'دقيقتين وتثبت اللي تعلمته' });
    const tone = TONE.violet;

    return (
        <div className="max-w-5xl mx-auto px-4 md:px-8 pt-4 md:pt-10 pb-10">
            <div className="lg:grid lg:grid-cols-[1.25fr_1fr] lg:gap-8 lg:items-start space-y-4 lg:space-y-0">
                <div className="space-y-4 md:space-y-5">
                    {/* الترحيب */}
                    <header className="hm-rise relative overflow-hidden rounded-[1.75rem] p-5 md:p-7 text-white shadow-[0_24px_50px_-26px_rgba(46,16,101,.9)]" style={{ '--i': 0, background: 'radial-gradient(110% 95% at 70% 20%, #6D28D9 0%, #4C1D95 50%, #1E0B45 100%)' }}>
                        <svg width="260" height="260" className="absolute -top-[90px] -left-[90px] opacity-35 pointer-events-none" aria-hidden="true"><circle cx="130" cy="130" r="110" fill="none" stroke="#C4B5FD" strokeWidth="1.2" strokeDasharray="2 10" /></svg>
                        <div className="relative flex items-center gap-4">
                            <div className="flex-1 min-w-0">
                                <p className="text-violet-300 font-bold text-sm flex items-center gap-2"><img src="icon-192.png" alt="" width="26" height="26" className="lg:hidden w-[26px] h-[26px] rounded-full ring-1 ring-violet-300/30" />{greet()}{d.identity ? ` يا ${d.identity}` : ''}</p>
                                <h1 className="hm-kufi text-3xl md:text-4xl mt-0.5 leading-tight">{title}</h1>
                                {best > 0 ? <p className="text-violet-100 font-bold text-sm mt-1.5"><Gem /> أطول سلسلة عندك: <span className="tabular-nums">{best}</span> {daysWord(best)}</p>
                                    : <p className="text-violet-100 font-bold text-sm mt-1.5">⁦1%⁩ كل يوم = أحسن بـ 37 مرة بعد سنة</p>}
                            </div>
                            {due.length > 0 && <Ring value={doneToday} total={due.length} />}
                        </div>
                        <div className="relative mt-4 pt-3.5 border-t border-violet-300/20 flex items-center justify-between gap-3">
                            <span className="text-violet-300 font-bold text-sm">صقلت {doneN} من {d.lessons.length} دروس</span>
                            <span className="flex gap-1.5" aria-hidden="true">{d.lessons.map((l) => <Gem key={l.page} on={l.done} s={15} c="#FFFFFF" />)}</span>
                        </div>
                    </header>

                    {/* كمّل الدورة */}
                    {next ? (
                        <a href={next.href} className={`hm-rise group block bg-white rounded-3xl border-2 p-5 hover:-translate-y-0.5 transition-transform ${tone.ring}`} style={{ '--i': 1 }}>
                            <span className={`block text-xs font-black ${tone.text}`}>{next.seen > 1 ? 'كمّل من وين وقفت' : d.lessonsDone ? 'الدرس الياي' : 'ابدأ من هني'} · {next.eyebrow}</span>
                            <span className="block hm-kufi text-slate-900 text-2xl mt-1">{next.title}</span>
                            <span className="block h-1.5 rounded-full bg-slate-100 overflow-hidden mt-3"><span className={`block h-full rounded-full transition-all duration-700 ${tone.bar}`} style={{ width: `${next.pct}%` }}></span></span>
                            <span className="flex items-center justify-between gap-3 mt-3">
                                <span className="text-slate-500 font-bold text-sm">{next.seen > 1 ? `شفت ${next.seen} من ${next.steps} خطوات` : next.sub}</span>
                                <span className={`shrink-0 inline-flex items-center gap-2 min-h-[44px] px-5 rounded-xl text-white font-black ${tone.btn}`}>{next.seen > 1 ? 'كمّل' : 'ابدأ'} <i className="fa-solid fa-chevron-left text-xs group-hover:-translate-x-1 transition-transform" aria-hidden="true"></i></span>
                            </span>
                        </a>
                    ) : (
                        <a href="my-habits.html#tab=plan" className="hm-rise flex items-center gap-4 bg-white rounded-3xl border-2 border-violet-200 p-5" style={{ '--i': 1 }}>
                            <span className="w-12 h-12 rounded-2xl bg-violet-50 flex items-center justify-center" aria-hidden="true"><Gem s={20} c="#6D28D9" /></span>
                            <span className="flex-1"><span className="block hm-kufi text-slate-900 text-xl">خلصت الدورة!</span><span className="block text-slate-500 font-bold text-sm">شوف خطتك وشهادتك</span></span>
                            <i className="fa-solid fa-chevron-left text-violet-600" aria-hidden="true"></i>
                        </a>
                    )}

                    {/* عادات اليوم */}
                    {d.unlocked ? (
                        <section className="hm-rise bg-white rounded-3xl border border-slate-200 p-4 md:p-5" style={{ '--i': 2 }} aria-labelledby="h-today">
                            <div className="flex items-center justify-between mb-2">
                                <h2 id="h-today" className="hm-kufi text-slate-900 text-xl">عادات اليوم</h2>
                                <a href="my-habits.html#tab=today" className="min-h-[44px] inline-flex items-center gap-1 text-indigo-700 font-black text-sm">كل عاداتي <i className="fa-solid fa-chevron-left text-xs" aria-hidden="true"></i></a>
                            </div>
                            {!d.habits.length ? (
                                <a href="my-habits.html#tab=today" className="flex items-center gap-3 bg-violet-50 rounded-2xl p-4 font-black text-violet-800"><i className="fa-solid fa-plus" aria-hidden="true"></i><span className="flex-1">ضيف أول عادة لك</span><i className="fa-solid fa-chevron-left text-xs" aria-hidden="true"></i></a>
                            ) : !due.length ? (
                                <p className="text-slate-500 font-bold text-sm py-3">ما عليك عادات مجدولة اليوم. استانس.</p>
                            ) : (
                                <ul className="divide-y divide-slate-100">
                                    {sortedDue.map((h) => {
                                        const on = !!(checks[h.id] || {})[today];
                                        const cur = curStreak(checks[h.id] || {}, h, today);
                                        const meta = [PRAYERS[h.prayer] ? `بعد ${PRAYERS[h.prayer]}` : '', h.time ? fmtTime(h.time) : ''].filter(Boolean).join(' · ');
                                        return (
                                            <li key={h.id} className="flex items-center gap-3 py-2.5">
                                                <span className="w-11 h-11 shrink-0 rounded-2xl bg-violet-50 flex items-center justify-center text-2xl" aria-hidden="true">{h.emoji || '⭐'}</span>
                                                <span className="flex-1 min-w-0">
                                                    <span className="block font-black text-slate-900 truncate">{h.name}</span>
                                                    <span className="block text-xs font-bold text-slate-500 truncate">{meta || 'اليوم'}{cur > 0 && <span key={cur} className="hc-pop inline-block text-violet-700 mr-1.5"> · <Gem s={11} /> {cur} {daysWord(cur)}</span>}</span>
                                                </span>
                                                <button type="button" onClick={() => toggle(h)} aria-pressed={on} aria-label={`${on ? 'شيل تسجيل' : 'سجّل'} ${h.name}`}
                                                    className={`relative shrink-0 w-12 h-12 rounded-full flex items-center justify-center transition-all duration-300 ${on ? 'bg-violet-700 text-white shadow-[0_10px_20px_-8px_rgba(109,40,217,.8)]' : 'border-[3px] border-violet-300 text-violet-300 hover:border-violet-500 hover:text-violet-500 active:scale-95'}`}>
                                                    <i className={`fa-solid fa-check ${on ? 'hc-pop' : ''}`} aria-hidden="true"></i>
                                                    {on && <span className="hc-ring" aria-hidden="true"></span>}
                                                </button>
                                            </li>
                                        );
                                    })}
                                </ul>
                            )}
                        </section>
                    ) : (
                        <a href="my-habits.html" className="hm-rise flex items-center gap-3 bg-white rounded-3xl border border-dashed border-slate-300 p-4" style={{ '--i': 2 }}>
                            <span className="w-11 h-11 shrink-0 rounded-2xl bg-slate-100 flex items-center justify-center" aria-hidden="true"><i className="fa-solid fa-lock text-slate-500"></i></span>
                            <span className="flex-1"><span className="block font-black text-slate-800">عاداتي تنفتح بعد القانون الأول</span><span className="block text-slate-500 font-bold text-sm">خلصه وحط أول عادة وسجلها من نفس اليوم</span></span><i className="fa-solid fa-chevron-left text-slate-500 text-xs" aria-hidden="true"></i>
                        </a>
                    )}

                    <InstallHint i={3 + nudges.length} />

                    {nudges.map((n, i) => (
                        <a key={n.t} href={n.href} className="hm-rise flex items-center gap-3 bg-white rounded-2xl border border-slate-200 p-4 hover:border-violet-300" style={{ '--i': 3 + i }}>
                            <span className="w-10 h-10 shrink-0 rounded-xl bg-violet-50 text-violet-700 flex items-center justify-center" aria-hidden="true"><i className={`fa-solid ${n.icon}`}></i></span>
                            <span className="flex-1"><span className="block font-black text-slate-900">{n.t}</span><span className="block text-slate-500 font-bold text-xs">{n.s}</span></span>
                            <i className="fa-solid fa-chevron-left text-slate-500 text-xs" aria-hidden="true"></i>
                        </a>
                    ))}
                </div>

                <div className="space-y-4 md:space-y-5">
                    {/* المنحنى */}
                    <section className="hm-rise bg-white rounded-3xl border border-slate-200 p-4 md:p-5" style={{ '--i': 4 }} aria-labelledby="h-curve">
                        <div className="flex items-baseline justify-between mb-1">
                            <h2 id="h-curve" className="hm-kufi text-slate-900 text-lg">منحنى تقدمك</h2>
                            <span className="text-xs font-black text-violet-700 bg-violet-50 rounded-full px-2.5 py-1 tabular-nums" dir="ltr">{d.points} / {N}</span>
                        </div>
                        <Curve lit={d.points} />
                        <p className="text-xs font-bold text-slate-500 mt-1">كل درس تخلصه وكل عادة تسجلها تنوّر نقطة.</p>
                    </section>

                    {/* الدورة (الكمبيوتر بس، بالتلفون موجودة بقائمة الدروس) */}
                    <section className="hm-rise hidden lg:block bg-white rounded-3xl border border-slate-200 p-5" style={{ '--i': 5 }} aria-labelledby="h-course">
                        <div className="flex items-baseline justify-between mb-3"><h2 id="h-course" className="hm-kufi text-slate-900 text-lg">الدورة</h2><span className="text-sm font-black text-violet-700">خلصت {d.lessonsDone} من {LESSONS.length}</span></div>
                        <ol className="space-y-1">
                            {d.lessons.map((l) => (
                                <li key={l.page}>
                                    <a href={l.href} className="flex items-center gap-3 rounded-2xl px-2 py-2 hover:bg-slate-50">
                                        <span className={`w-9 h-9 shrink-0 rounded-xl flex items-center justify-center text-sm ${l.done ? 'bg-emerald-50 text-emerald-600' : `${TONE[l.tone].soft} ${TONE[l.tone].text}`}`}><i className={`fa-solid ${l.done ? 'fa-check' : l.icon}`} aria-hidden="true"></i></span>
                                        <span className="flex-1 min-w-0"><span className={`block text-[11px] font-black ${TONE[l.tone].text}`}>{l.eyebrow}</span><span className="block font-black text-slate-900 leading-tight">{l.title}</span></span>
                                        <span className="text-xs font-black text-slate-500">{l.done ? 'خلص' : l.seen > 1 ? `${l.seen}/${l.steps}` : ''}</span><i className="fa-solid fa-chevron-left text-slate-500 text-xs" aria-hidden="true"></i>
                                    </a>
                                </li>
                            ))}
                        </ol>
                    </section>
                </div>
            </div>

            <footer className="mt-10 text-center">
                <p className="hm-kufi text-slate-700 text-lg">«العادة طبعٌ ثان»</p>
                <p className="text-slate-500 font-bold text-xs mt-1">الإمام علي (عليه السلام) · تصنيف غرر الحكم، ح7477</p>
                <p className="mt-5 inline-flex items-center gap-2 text-xs font-bold text-emerald-700 bg-emerald-50 rounded-full px-3 py-1.5"><i className="fa-solid fa-lock" aria-hidden="true"></i> كل اللي تكتبه محفوظ على جهازك، وما يشوفه أحد غيرك</p>
            </footer>
        </div>
    );
};

const App = () => {
    const d = useMemo(readData, []);
    return (
        <div className="hm min-h-screen" dir="rtl">
            <style>{STYLE}</style>
            {d.isNew ? <Landing /> : <Dashboard d0={d} />}
        </div>
    );
};

createRoot(document.getElementById('root')).render(<App />);
