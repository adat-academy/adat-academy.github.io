import React, { useMemo } from 'react';
import { createRoot } from 'react-dom/client';
import { store, dayStr, addDays } from '../shared.jsx';

// ===== بيانات المستخدم (كلها من جهازه) =====
const LESSONS = [
    { page: 'index', href: 'intro.html', title: 'المقدمة', sub: 'سحر الـ ١٪ والهوية', icon: 'fa-seedling', steps: 7 },
    { page: 'first-law', href: 'first-law.html', title: 'القانون الأول', sub: 'خلها واضحة', icon: 'fa-eye', steps: 7 },
    { page: 'second-law', href: 'second-law.html', title: 'القانون الثاني', sub: 'خلها جذابة', icon: 'fa-wand-magic-sparkles', steps: 7 },
    { page: 'third-law', href: 'third-law.html', title: 'القانون الثالث', sub: 'خلها سهلة', icon: 'fa-bolt', steps: 7 },
    { page: 'fourth-law', href: 'fourth-law.html', title: 'القانون الرابع', sub: 'خلها مشبعة', icon: 'fa-gift', steps: 7 },
    { page: 'advanced-tactics', href: 'advanced-tactics.html', title: 'التكتيكات المتقدمة', sub: 'من جيد لممتاز', icon: 'fa-mountain-sun', steps: 6 },
];
const wd = (d) => new Date(`${d}T12:00:00`).getDay();
const isDue = (h, d) => (Array.isArray(h.days) && h.days.length ? h.days : [0, 1, 2, 3, 4, 5, 6]).includes(wd(d));
const between = (a, b) => { let n = 0, d = a; while (d < b && n < 5000) { d = addDays(d, 1); n += 1; } return n; };

const useData = () => useMemo(() => {
    const today = dayStr();
    const lessons = LESSONS.map((l) => {
        const done = store.get(`done:${l.page}`, false) === true;
        const seen = (store.get(`${l.page}:visited`, []) || []).length;
        return { ...l, done, pct: done ? 100 : Math.min(95, Math.round((seen / l.steps) * 100)) };
    });
    const habits = store.get('my-habits:habits', []) || [];
    const checks = store.get('my-habits:checks', {}) || {};
    const due = habits.filter((h) => isDue(h, today));
    const doneToday = due.filter((h) => (checks[h.id] || {})[today]).length;
    const votes = habits.reduce((n, h) => n + Object.values(checks[h.id] || {}).filter(Boolean).length, 0);
    const bads = store.get('my-habits:bad', []) || [];
    const clean = bads.length ? Math.min(...bads.map((b) => { const last = (b.slips || []).map((x) => x.d).sort().slice(-1)[0]; return between(last || b.started || today, today); })) : null;
    const prog = store.get('my-habits:program', {}) || {};
    const progDay = prog.start ? Math.min(30, between(prog.start, today) + 1) : 0;
    const progDone = Object.keys(prog.done || {}).length;
    const review = store.get('review', {}) || {};
    const dueCards = Object.values(review).filter((c) => c && c.due <= today).length;
    const night = new Date().getHours() < 4 ? addDays(today, -1) : today;
    const muhDone = !!(store.get('my-habits:muhasaba', {}) || {})[night];
    const identity = ((store.get('index:identityData', {}) || {}).identity || '').trim();
    const lessonsDone = lessons.filter((l) => l.done).length;
    const started = habits.length > 0 || bads.length > 0 || !!prog.start; // اللي بدا عاداته قبل لا ننقفلها
    const unlocked = lessonsDone === LESSONS.length || started;
    // نقاط المنحنى: كل درس = ٣ نقاط، وكل مرة تسوي عادة = نقطة (لين ٣٠)
    const points = Math.min(30, lessonsDone * 3 + Math.min(12, votes) + (progDone ? Math.min(6, Math.ceil(progDone / 5)) : 0));
    return { unlocked, started, today, lessons, habits, due, doneToday, votes, bads, clean, progDay, progDone, prog, dueCards, muhDone, identity, lessonsDone, points };
}, []);

// ===== التوقيع: منحنى الـ ١٪ =====
const N = 30;
const curvePts = Array.from({ length: N }, (_, i) => {
    const t = i / (N - 1);
    const x = 24 + t * 552;
    const y = 196 - ((Math.exp(3.1 * t) - 1) / (Math.exp(3.1) - 1)) * 168;
    return { x, y, r: 3.2 + t * 7.5 };
});
const pathD = `M${curvePts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' L')}`;

const Curve = ({ lit }) => (
    <svg viewBox="0 0 600 220" className="w-full h-auto" role="img" aria-label={`منحنى تقدمك: ${lit} من ${N} نقطة`} dir="ltr">
        <defs>
            <linearGradient id="hc-gold" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stopColor="#E8A317" /><stop offset="1" stopColor="#FCD97A" /></linearGradient>
            <filter id="hc-glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="5" /></filter>
        </defs>
        {[50, 100, 150, 200].map((y) => <line key={y} x1="0" x2="600" y1={y} y2={y} stroke="#EDE9FE" strokeWidth="1" />)}
        <path d={pathD} className="hc-path" fill="none" stroke="#C4B5FD" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" pathLength="1" />
        {curvePts.map((p, i) => {
            const on = i < lit, head = lit > 0 && i === lit - 1;
            return (
                <g key={i} className="hc-dot" style={{ '--i': i }}>
                    {head && <circle cx={p.x} cy={p.y} r={p.r + 9} fill="#FCD97A" opacity=".55" filter="url(#hc-glow)" className="hc-pulse" />}
                    <circle cx={p.x} cy={p.y} r={p.r} fill={on ? 'url(#hc-gold)' : '#FFFFFF'} stroke={on ? '#B7791F' : '#C4B5FD'} strokeWidth={on ? 1 : 1.6} />
                </g>
            );
        })}
    </svg>
);

// ===== بطاقة =====
const Tile = ({ href, icon, title, sub, stat, tone = 'violet', i = 0, onClick, big }) => {
    const Tag = href ? 'a' : 'button';
    return (
        <Tag href={href} onClick={onClick} type={href ? undefined : 'button'} style={{ '--i': i }}
            className={`hm-rise group relative text-right flex flex-col gap-3 bg-white rounded-[1.4rem] border border-violet-100 p-4 md:p-5 shadow-[0_1px_0_#EDE9FE,0_8px_24px_-12px_rgba(76,29,149,.25)] hover:-translate-y-1 hover:border-violet-300 hover:shadow-[0_14px_34px_-14px_rgba(76,29,149,.45)] focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-violet-500 transition-all duration-300 ${big ? 'sm:col-span-2' : ''}`}>
            <span className={`w-11 h-11 rounded-2xl flex items-center justify-center text-lg transition-transform duration-300 group-hover:rotate-[-8deg] group-hover:scale-110 ${tone === 'gold' ? 'bg-amber-50 text-amber-600' : tone === 'night' ? 'bg-violet-950 text-amber-300' : tone === 'rose' ? 'bg-rose-50 text-rose-500' : 'bg-violet-50 text-violet-700'}`}>
                <i className={`fa-solid ${icon}`} aria-hidden="true"></i>
            </span>
            <span className="block">
                <span className="block font-black text-violet-950 text-base md:text-lg leading-tight">{title}</span>
                {sub && <span className="block text-violet-900/55 text-xs md:text-sm font-bold mt-1">{sub}</span>}
            </span>
            {stat && <span className="mt-auto inline-flex self-start items-center gap-1.5 text-xs font-black text-violet-700 bg-violet-50 rounded-full px-2.5 py-1">{stat}</span>}
            <i className="fa-solid fa-arrow-left absolute top-5 left-5 text-violet-300 group-hover:text-violet-600 group-hover:-translate-x-1 transition-all" aria-hidden="true"></i>
        </Tag>
    );
};

const greet = () => { const h = new Date().getHours(); return h < 4 ? 'سهرانين؟' : h < 12 ? 'صباح الخير' : h < 17 ? 'هلا والله' : 'مساء الخير'; };

const App = () => {
    const d = useData();
    const next = d.lessons.find((l) => !l.done);
    const hour = new Date().getHours();
    // أهم خطوة الحين
    let cta;
    if (!d.unlocked && next) cta = { href: next.href, eyebrow: d.lessonsDone ? 'كمّل الدورة' : 'ابدأ من هني', title: next.title, sub: `${next.sub}${next.pct ? ` · وصلت ${next.pct}٪` : ''}` };
    else if (d.due.length && d.doneToday < d.due.length) cta = { href: 'my-habits.html#tab=today', eyebrow: 'عادات اليوم', title: `باقيلك ${d.due.length - d.doneToday} من ${d.due.length}`, sub: 'سجّلها وخل السلسلة تكمل 🔥' };
    else if (d.habits.length && !d.muhDone && (hour >= 20 || hour < 4)) cta = { href: 'my-habits.html#tab=today', eyebrow: 'قبل النوم', title: 'حاسب نفسك الليلة', sub: 'دقيقة وحدة: شنو سويت زين، وشنو تسوي باجر أحسن 🌙' };
    else if (d.dueCards) cta = { href: 'my-habits.html#tab=review', eyebrow: 'مراجعة', title: `${d.dueCards} بطاقة تنطرك`, sub: 'دقيقتين وتثبت اللي تعلمته 🧠' };
    else if (next) cta = { href: next.href, eyebrow: d.lessonsDone ? 'كمّل الدورة' : 'ابدأ من هني', title: next.title, sub: `${next.sub}${next.pct ? ` · وصلت ${next.pct}٪` : ''}` };
    else cta = { href: 'my-habits.html#tab=today', eyebrow: 'خلصت الدورة', title: 'يومك بعاداتك', sub: 'الحين وقت التطبيق كل يوم 💪' };

    return (
        <div className="hm min-h-screen bg-white" dir="rtl">
            <style>{`
                .hm{--ink:#2E1065;background:radial-gradient(1200px 520px at 85% -10%,#F3EEFF 0%,rgba(255,255,255,0) 60%),radial-gradient(800px 420px at -10% 20%,#F7F3FF 0%,rgba(255,255,255,0) 55%),#fff}
                .hm-kufi{font-family:'Tajawal',sans-serif;font-weight:900;letter-spacing:-.01em}
                .hm-one-d{font-size:1.22em;-webkit-text-stroke:.09em currentColor;paint-order:stroke fill;padding:0 .08em}
                .hm-one-p{font-size:.85em}
                @keyframes hmRise{from{opacity:0;transform:translateY(18px)}to{opacity:1;transform:none}}
                .hm-rise{opacity:0;animation:hmRise .7s cubic-bezier(.2,.8,.2,1) forwards;animation-delay:calc(var(--i,0)*70ms + 450ms)}
                @keyframes hcDraw{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}
                .hc-path{stroke-dasharray:1;stroke-dashoffset:1;animation:hcDraw 1.6s cubic-bezier(.6,0,.2,1) .15s forwards}
                @keyframes hcPop{0%{opacity:0;transform:scale(.2)}70%{transform:scale(1.15)}100%{opacity:1;transform:scale(1)}}
                .hc-dot{transform-box:fill-box;transform-origin:center;opacity:0;animation:hcPop .45s ease-out forwards;animation-delay:calc(var(--i)*45ms + .3s)}
                @keyframes hcPulse{0%,100%{opacity:.25}50%{opacity:.75}}
                .hc-pulse{animation:hcPulse 2.2s ease-in-out infinite 1.8s}
                @keyframes hmFloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}
                .hm-float{animation:hmFloat 6s ease-in-out infinite}
                @media (prefers-reduced-motion:reduce){.hm-rise,.hc-dot{opacity:1;animation:none}.hc-path{stroke-dashoffset:0;animation:none}.hc-pulse,.hm-float{animation:none}}
            `}</style>

            <div className="max-w-5xl mx-auto px-4 md:px-8 pt-8 md:pt-14 pb-20">
                {/* ===== الواجهة ===== */}
                <header className="grid md:grid-cols-[1fr_1.15fr] gap-6 md:gap-10 items-center">
                    <div className="hm-rise" style={{ '--i': -6 }}>
                        <p className="text-violet-700 font-black text-sm md:text-base mb-2">{greet()}{d.identity ? ` يا ${d.identity}` : ''} 👋</p>
                        <h1 className="hm-kufi text-violet-950 leading-[1.15] text-[3.1rem] md:text-[4.6rem]">
                            كل يوم أحسن<br />بـ <span className="hm-one inline-flex items-baseline gap-0.5 text-violet-600" aria-label="واحد بالمية"><span className="hm-one-d" aria-hidden="true">١</span><span className="hm-one-p" aria-hidden="true">٪</span></span>
                        </h1>
                        <p className="mt-4 inline-flex items-center gap-2 text-violet-800 font-black text-sm md:text-base bg-violet-50 border border-violet-100 rounded-full px-3.5 py-1.5"><i className="fa-solid fa-arrow-trend-up" aria-hidden="true"></i> ١٪ كل يوم = أحسن بـ ٣٧ مرة بعد سنة</p>
                        <p className="text-violet-900/65 font-bold text-base md:text-lg mt-3 leading-relaxed max-w-md">أكاديمية العادات: تتعلم الكتاب خطوة خطوة، وتطبقه كل يوم بعاداتك ومحاسبتك.</p>
                    </div>
                    <div className="hm-rise relative bg-white/70 backdrop-blur border border-violet-100 rounded-[2rem] p-4 md:p-6 shadow-[0_20px_60px_-30px_rgba(76,29,149,.45)]" style={{ '--i': -4 }}>
                        <div className="flex items-baseline justify-between mb-2">
                            <span className="hm-kufi text-violet-950 text-lg">منحنى تقدمك</span>
                            <span className="text-xs font-black text-violet-700 bg-violet-50 rounded-full px-2.5 py-1">{d.points} / {N}</span>
                        </div>
                        <Curve lit={d.points} />
                        <p className="text-[11px] md:text-xs font-bold text-violet-900/50 mt-1">كل درس تخلصه وكل عادة تسجلها تنوّر نقطة. التغيير بطيء بالبداية، وبعدين يطير.</p>
                    </div>
                </header>

                {/* ===== أهم خطوة الحين ===== */}
                <a href={cta.href} className="hm-rise group mt-8 md:mt-10 flex items-center gap-4 md:gap-6 bg-gradient-to-l from-violet-700 via-violet-600 to-fuchsia-600 text-white rounded-[1.8rem] p-5 md:p-7 shadow-[0_24px_50px_-22px_rgba(109,40,217,.8)] hover:shadow-[0_30px_60px_-20px_rgba(109,40,217,.9)] focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-4 focus-visible:outline-violet-500 transition-shadow" style={{ '--i': -2 }}>
                    <span className="hm-float w-14 h-14 md:w-16 md:h-16 shrink-0 rounded-2xl bg-white/15 border border-white/25 flex items-center justify-center text-2xl"><i className="fa-solid fa-play" aria-hidden="true"></i></span>
                    <span className="flex-1 min-w-0">
                        <span className="block text-violet-100 font-black text-xs md:text-sm">{cta.eyebrow}</span>
                        <span className="block hm-kufi text-2xl md:text-3xl leading-tight">{cta.title}</span>
                        <span className="block text-violet-100/90 font-bold text-sm md:text-base mt-1">{cta.sub}</span>
                    </span>
                    <i className="fa-solid fa-arrow-left text-xl group-hover:-translate-x-1.5 transition-transform" aria-hidden="true"></i>
                </a>

{d.unlocked ? (<>
                {/* ===== يومك ===== */}
                <section className="mt-12 md:mt-16" aria-labelledby="h-day">
                    <h2 id="h-day" className="hm-kufi text-violet-950 font-bold text-2xl md:text-3xl mb-1">يومك</h2>
                    <p className="text-violet-900/55 font-bold text-sm mb-5">{d.unlocked ? 'اختار وين تبي تروح.' : `تنفتح لما تخلص الدورة. باقيلك ${6 - d.lessonsDone} ${6 - d.lessonsDone === 1 ? 'درس' : 'دروس'} 🔒`}</p>
                    <div className={`relative grid grid-cols-2 sm:grid-cols-3 gap-3 md:gap-4 ${d.unlocked ? '' : 'pointer-events-none select-none opacity-45 grayscale-[.4]'}`} aria-hidden={d.unlocked ? undefined : 'true'} inert={d.unlocked ? undefined : ''}>
                        <Tile i={0} href="my-habits.html#tab=today" icon="fa-calendar-check" title="عادات اليوم" sub="سجّل وشوف سلسلتك" stat={d.due.length ? `${d.doneToday}/${d.due.length} اليوم` : d.habits.length ? 'يوم راحة' : 'ضيف أول عادة'} />
                        <Tile i={1} href="my-habits.html#tab=today" icon="fa-moon" tone="night" title="محاسبة النفس" sub="قبل النوم" stat={d.muhDone ? '✓ حاسبت الليلة' : 'الليلة'} />
                        <Tile i={2} href="my-habits.html#tab=bad" icon="fa-ban" tone="rose" title="أتركها" sub="عادات تبي تتخلص منها" stat={d.clean !== null ? `${d.clean} يوم بدونها` : null} />
                        <Tile i={3} href="my-habits.html#tab=program" icon="fa-route" tone="gold" title="برنامج ٣٠ يوم" sub="فكرة وتطبيق كل يوم" stat={d.prog.start ? `اليوم ${d.progDay} · خلصت ${d.progDone}` : 'ابدأ اليوم'} />
                        <Tile i={4} href="my-habits.html#tab=review" icon="fa-brain" title="مراجعتي" sub="الأسبوع والبطاقات" stat={d.dueCards ? `${d.dueCards} بطاقة تنطرك` : null} />
                        <Tile i={5} href="my-habits.html#tab=plan" icon="fa-map" title="خطتي" sub="خطتك وشهادتك" />
                    </div>
                </section>

                {/* ===== الدورة ===== */}
                <section className="mt-12 md:mt-16" aria-labelledby="h-course">
                    <div className="flex items-end justify-between gap-3 mb-5">
                        <div>
                            <h2 id="h-course" className="hm-kufi text-violet-950 font-bold text-2xl md:text-3xl mb-1">الدورة</h2>
                            <p className="text-violet-900/55 font-bold text-sm">٦ دروس بالترتيب، كل درس فيه اختبار.</p>
                        </div>
                        <span className="text-sm font-black text-violet-700">{d.lessonsDone} / 6</span>
                    </div>
                    <ol className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3 md:gap-4">
                        {d.lessons.map((l, i) => (
                            <li key={l.page} className="hm-rise" style={{ '--i': 6 + i }}>
                                <a href={l.href} className="group flex items-center gap-4 bg-white rounded-[1.4rem] border border-violet-100 p-4 hover:border-violet-300 hover:-translate-y-1 hover:shadow-[0_14px_34px_-14px_rgba(76,29,149,.4)] focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-violet-500 transition-all duration-300 h-full">
                                    <span className="relative w-14 h-14 shrink-0">
                                        <svg viewBox="0 0 56 56" className="w-14 h-14 -rotate-90" aria-hidden="true">
                                            <circle cx="28" cy="28" r="24" fill="none" stroke="#EDE9FE" strokeWidth="5" />
                                            <circle cx="28" cy="28" r="24" fill="none" stroke={l.done ? '#E8A317' : '#7C3AED'} strokeWidth="5" strokeLinecap="round" strokeDasharray={2 * Math.PI * 24} strokeDashoffset={2 * Math.PI * 24 * (1 - l.pct / 100)} style={{ transition: 'stroke-dashoffset 1s ease .8s' }} />
                                        </svg>
                                        <span className={`absolute inset-0 flex items-center justify-center text-lg ${l.done ? 'text-amber-600' : 'text-violet-700'}`}><i className={`fa-solid ${l.done ? 'fa-check' : l.icon}`} aria-hidden="true"></i></span>
                                    </span>
                                    <span className="flex-1 min-w-0">
                                        <span className="block text-[11px] font-black text-violet-500">{i === 0 ? 'البداية' : i === 5 ? 'الختام' : `القانون ${'١٢٣٤'[i - 1]}`}</span>
                                        <span className="block font-black text-violet-950 text-base md:text-lg leading-tight">{l.title}</span>
                                        <span className="block text-violet-900/55 text-xs md:text-sm font-bold">{l.sub}{l.done ? ' · خلصته' : l.pct ? ` · ${l.pct}٪` : ''}</span>
                                    </span>
                                </a>
                            </li>
                        ))}
                    </ol>
                </section>

</>) : (<>
                {/* ===== الدورة ===== */}
                <section className="mt-12 md:mt-16" aria-labelledby="h-course">
                    <div className="flex items-end justify-between gap-3 mb-5">
                        <div>
                            <h2 id="h-course" className="hm-kufi text-violet-950 font-bold text-2xl md:text-3xl mb-1">الدورة</h2>
                            <p className="text-violet-900/55 font-bold text-sm">٦ دروس بالترتيب، كل درس فيه اختبار.</p>
                        </div>
                        <span className="text-sm font-black text-violet-700">{d.lessonsDone} / 6</span>
                    </div>
                    <ol className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3 md:gap-4">
                        {d.lessons.map((l, i) => (
                            <li key={l.page} className="hm-rise" style={{ '--i': 6 + i }}>
                                <a href={l.href} className="group flex items-center gap-4 bg-white rounded-[1.4rem] border border-violet-100 p-4 hover:border-violet-300 hover:-translate-y-1 hover:shadow-[0_14px_34px_-14px_rgba(76,29,149,.4)] focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-violet-500 transition-all duration-300 h-full">
                                    <span className="relative w-14 h-14 shrink-0">
                                        <svg viewBox="0 0 56 56" className="w-14 h-14 -rotate-90" aria-hidden="true">
                                            <circle cx="28" cy="28" r="24" fill="none" stroke="#EDE9FE" strokeWidth="5" />
                                            <circle cx="28" cy="28" r="24" fill="none" stroke={l.done ? '#E8A317' : '#7C3AED'} strokeWidth="5" strokeLinecap="round" strokeDasharray={2 * Math.PI * 24} strokeDashoffset={2 * Math.PI * 24 * (1 - l.pct / 100)} style={{ transition: 'stroke-dashoffset 1s ease .8s' }} />
                                        </svg>
                                        <span className={`absolute inset-0 flex items-center justify-center text-lg ${l.done ? 'text-amber-600' : 'text-violet-700'}`}><i className={`fa-solid ${l.done ? 'fa-check' : l.icon}`} aria-hidden="true"></i></span>
                                    </span>
                                    <span className="flex-1 min-w-0">
                                        <span className="block text-[11px] font-black text-violet-500">{i === 0 ? 'البداية' : i === 5 ? 'الختام' : `القانون ${'١٢٣٤'[i - 1]}`}</span>
                                        <span className="block font-black text-violet-950 text-base md:text-lg leading-tight">{l.title}</span>
                                        <span className="block text-violet-900/55 text-xs md:text-sm font-bold">{l.sub}{l.done ? ' · خلصته' : l.pct ? ` · ${l.pct}٪` : ''}</span>
                                    </span>
                                </a>
                            </li>
                        ))}
                    </ol>
                </section>

                {/* ===== يومك ===== */}
                <section className="mt-12 md:mt-16" aria-labelledby="h-day">
                    <h2 id="h-day" className="hm-kufi text-violet-950 font-bold text-2xl md:text-3xl mb-1">يومك</h2>
                    <p className="text-violet-900/55 font-bold text-sm mb-5">{d.unlocked ? 'اختار وين تبي تروح.' : `تنفتح لما تخلص الدورة. باقيلك ${6 - d.lessonsDone} ${6 - d.lessonsDone === 1 ? 'درس' : 'دروس'} 🔒`}</p>
                    <div className={`relative grid grid-cols-2 sm:grid-cols-3 gap-3 md:gap-4 ${d.unlocked ? '' : 'pointer-events-none select-none opacity-45 grayscale-[.4]'}`} aria-hidden={d.unlocked ? undefined : 'true'} inert={d.unlocked ? undefined : ''}>
                        <Tile i={0} href="my-habits.html#tab=today" icon="fa-calendar-check" title="عادات اليوم" sub="سجّل وشوف سلسلتك" stat={d.due.length ? `${d.doneToday}/${d.due.length} اليوم` : d.habits.length ? 'يوم راحة' : 'ضيف أول عادة'} />
                        <Tile i={1} href="my-habits.html#tab=today" icon="fa-moon" tone="night" title="محاسبة النفس" sub="قبل النوم" stat={d.muhDone ? '✓ حاسبت الليلة' : 'الليلة'} />
                        <Tile i={2} href="my-habits.html#tab=bad" icon="fa-ban" tone="rose" title="أتركها" sub="عادات تبي تتخلص منها" stat={d.clean !== null ? `${d.clean} يوم بدونها` : null} />
                        <Tile i={3} href="my-habits.html#tab=program" icon="fa-route" tone="gold" title="برنامج ٣٠ يوم" sub="فكرة وتطبيق كل يوم" stat={d.prog.start ? `اليوم ${d.progDay} · خلصت ${d.progDone}` : 'ابدأ اليوم'} />
                        <Tile i={4} href="my-habits.html#tab=review" icon="fa-brain" title="مراجعتي" sub="الأسبوع والبطاقات" stat={d.dueCards ? `${d.dueCards} بطاقة تنطرك` : null} />
                        <Tile i={5} href="my-habits.html#tab=plan" icon="fa-map" title="خطتي" sub="خطتك وشهادتك" />
                    </div>
                </section>

</>)}
                {/* ===== المزيد ===== */}
                <section className="mt-12 md:mt-16 grid grid-cols-2 sm:grid-cols-3 gap-3 md:gap-4" aria-label="المزيد">
                    <Tile i={12} href="summary.html" icon="fa-book-open" title="الملخص" sub="الكتاب كله بصفحة" />
                    <Tile i={13} href="about.html" icon="fa-circle-info" title="المراجع" sub="مصادر الأحاديث والخصوصية" />
                    <Tile i={14} onClick={() => { const b = document.getElementById('fb-open'); if (b) b.click(); }} icon="fa-comment-dots" title="عندك اقتراح؟" sub="أرسل لنا ملاحظتك" />
                </section>

                <footer className="mt-16 text-center">
                    <p className="hm-kufi text-violet-950/70 font-bold text-lg">«العادة طبعٌ ثان»</p>
                    <p className="text-violet-900/45 font-bold text-xs mt-1">الإمام علي (عليه السلام) — تصنيف غرر الحكم، ح٧٤٧٧</p>
                    <p className="mt-6 inline-flex items-center gap-2 text-xs font-bold text-emerald-700 bg-emerald-50 rounded-full px-3 py-1.5"><i className="fa-solid fa-lock" aria-hidden="true"></i> كل اللي تكتبه محفوظ على جهازك، وما يشوفه أحد غيرك</p>
                </footer>
            </div>
        </div>
    );
};

createRoot(document.getElementById('root')).render(<App />);
