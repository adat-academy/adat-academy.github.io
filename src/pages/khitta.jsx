import React, { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { makePersist, store, seen, dayStr, burst, clockOf, atTime, inPlace, wrapLines, ShareCard } from '../shared.jsx';
import { Chips } from '../step.jsx';
import { LessonsCard } from '../lessons-card.jsx';
import { planOff } from '../plan-strip.jsx';
import { Guy, WhenScene, StackScene, HideScene, badKind, cut } from '../law1.jsx';
import { Room, Shade, Cost, Swap } from '../law2.jsx';
import { Tiny, Wall } from '../law3.jsx';
import { Reward } from '../law4.jsx';
import { find, TINY, ANY_TINY, GIFTS, ANY_GIFT, PLANS, ANY_PLAN, QUITS, ANY_QUIT, WANTS_QUIT, willDo, giftOf, emojiOf, isPrayer } from '../ideas.js';

// خمس أسئلة وتطلع خطة: وحدة حق اللي يبني عادة، ووحدة حق اللي يترك عادة (#tark). حق اللي جاي من ريل وما عنده وقت يبدأ الدورة الحين
const useP = makePersist('khitta');
const T = (v) => String(v || '').trim();
const HABITS = ['أقرا كل يوم', 'أمشي كل يوم', 'أصلي أول الوقت', 'أقرا صفحة قرآن', 'أنام مبجر', 'أدرس كل يوم'];
const QUIT_HABITS = ['أسهر على التلفون', 'أطلب مطعم كل يوم', 'أأجل شغلي لآخر دقيقة', 'ألعب سوني وايد', 'أشرب غازي كل يوم', 'أصرف وايد'];
const EMPTY_Q = { habit: '', hide: '', lose: '', hard: '', swap: '' };
const BAD_ICON = [['🚬', /دخ|زقار|سجاير|فيب|شيش/], ['🎮', /سوني|لعب|قيم/], ['💸', /فلوس|أصرف|شراء|أشتري/], ['🍩', /حلا|سكر|أكل|آكل|مطعم|شيبس|بيبسي|غازي/], ['📱', /سهر|تلفون|تيك|انستا|سناب|تطبيق|سوشال/], ['😴', /أجل|كسل/]];
const badIcon = (t) => (BAD_ICON.find(([, re]) => re.test(t)) || ['🚫'])[0];
const EMPTY = { habit: '', me: '', time: '', place: '', stack: '', tiny: '', gift: '' };
const MINE = (pray) => ['منو بصير', 'متى ووين', 'بعد شنو بسويها', pray ? 'أتجهّز لها' : 'إذا كنت تعبان', 'مكافأتي بعدها']; // بالصورة اهو اللي يتكلم
const O = (k) => store.get(k, {}) || {};
const V = (k) => T(store.get(k, ''));
const nb = (t) => T(t).replace(/ /g, '\u00A0'); // «9 بالليل» ما تنقسم على سطرين

// اللي مجاوب بالدروس قبل يلقى أجوبته جاهزة
const fromLessons = () => {
    const it = O('first-law:intention'), st = O('first-law:stacking'), habit = T(it.action) || V('index:firstHabit');
    return habit && !WANTS_QUIT.test(habit) ? { habit, me: T(O('index:identityData').identity), time: T(it.time), place: T(it.location), stack: T(st.current), tiny: V('third-law:smallGoal').replace(/^راح\s+/, '').replace(/\.$/, ''), gift: T(O('fourth-law:reward').gift) } : EMPTY;
};

const Gem = ({ on, w = 16 }) => <svg width={w} height={Math.round(w * 1.3)} viewBox="0 0 30 39" aria-hidden="true"><path d="M15 2 L28 19.5 L15 37 L2 19.5 Z" fill={on ? '#FCD34D' : 'none'} stroke={on ? '#FCD34D' : '#C4B5FD'} strokeWidth="3" strokeLinejoin="round" /></svg>;
const Say = ({ me }) => (
    <Room label={me ? `يقول: أنا ${me}` : 'يفكر منو يبي يصير'}>
        <g key={me} className="kh-say"><rect x="28" y="30" width="196" height="62" rx="18" fill="#fff" /><path d="M196 88 h26 l10 24Z" fill="#fff" /><text x="126" y="69" textAnchor="middle" fill="#4330B8" style={{ fontSize: me && me.length > 13 ? 18 : 22, fontWeight: 900 }}>{me ? cut(`أنا ${me}`, 24) : 'أنا ...'}</text></g>
        <Shade x={262} /><Guy x={262} y={198} s={1.02} mood={me ? 'happy' : 'look'} to={[-4, -3]} />
    </Room>
);

// صورة الخطة: مقاس الستوري
const drawPlan = async ({ name, rows }) => {
    const W = 1080, H = 1920, cv = document.createElement('canvas'), c = cv.getContext('2d'); cv.width = W; cv.height = H;
    try { await Promise.all(['900 60px Tajawal', '700 40px Tajawal'].map((f) => document.fonts.load(f))); } catch (e) { /* نكمل بالخط الافتراضي */ }
    const logo = await new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = 'icon-512.png'; });
    const g = c.createRadialGradient(W * 0.6, H * 0.24, 0, W * 0.6, H * 0.24, H * 0.8); g.addColorStop(0, '#5B21B6'); g.addColorStop(0.5, '#3B0F86'); g.addColorStop(1, '#1E0B45'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 72; i++) { const a = (i / 72) * Math.PI * 2, k = 0.5 + 0.5 * Math.cos(a * 2 + 0.7); c.globalAlpha = 0.08 + 0.4 * k; c.fillStyle = '#C4B5FD'; c.beginPath(); c.arc(90 + 460 * Math.cos(a), 150 + 460 * Math.sin(a), 2 + 5 * k * k, 0, 7); c.fill(); }
    c.globalAlpha = 1; c.direction = 'rtl'; c.textAlign = 'right'; c.textBaseline = 'middle';
    const F = (w, s) => `${w} ${s}px Tajawal, Tahoma, sans-serif`, R = W - 96, gem = (x, y, s) => { c.fillStyle = '#FCD34D'; c.beginPath(); c.moveTo(x, y - s * 1.35); c.lineTo(x + s, y); c.lineTo(x, y + s * 1.35); c.lineTo(x - s, y); c.fill(); };
    if (logo) { c.save(); c.beginPath(); c.arc(R - 34, 268, 34, 0, 7); c.clip(); c.drawImage(logo, R - 68, 234, 68, 68); c.restore(); }
    c.fillStyle = '#EDE9FE'; c.font = F(700, 38); c.fillText('أكاديمية العادات', R - 88, 272);
    c.fillStyle = '#FCD34D'; c.font = F(900, 52); c.fillText('خطة عادتي', R, 390);
    let z = 116; c.font = F(900, z); while (z > 72 && wrapLines(c, name, W - 192).length > 1) { z -= 4; c.font = F(900, z); }
    c.fillStyle = '#fff'; let y = 400 + z * 0.95; wrapLines(c, name, W - 192).slice(0, 2).forEach((l) => { c.fillText(l, R, y); y += z * 1.2; });
    y += 14; const top = y, room = 1610 - top; let s = 66, all;
    const lay = () => rows.map(([l, v]) => { c.font = F(900, s); return [l, wrapLines(c, v, W - 270).slice(0, 3)]; }), tall = (x) => x.reduce((n, r) => n + 54 + r[1].length * s * 1.32 + 52, 0);
    for (all = lay(); s > 36 && tall(all) > room; all = lay()) s -= 2;
    all.forEach(([l, v], i) => { gem(R - 16, y + 20, 15); if (i < all.length - 1) { c.strokeStyle = 'rgba(252,211,77,.35)'; c.lineWidth = 4; c.beginPath(); c.moveTo(R - 16, y + 52); c.lineTo(R - 16, y + 54 + v.length * s * 1.32 + 34); c.stroke(); } c.fillStyle = '#C4B5FD'; c.font = F(700, 40); c.fillText(l, R - 62, y + 24); y += 54; c.fillStyle = '#fff'; c.font = F(900, s); v.forEach((t) => { c.fillText(t, R - 62, y + s * 0.72); y += s * 1.32; }); y += 52; });
    c.textAlign = 'center'; c.fillStyle = '#FCD34D'; c.beginPath(); if (c.roundRect) c.roundRect(W / 2 - 330, 1690, 660, 96, 48); else c.rect(W / 2 - 330, 1690, 660, 96); c.fill();
    c.fillStyle = '#1E0B45'; c.font = F(900, 42); c.direction = 'ltr'; c.fillText('adat-academy.github.io', W / 2, 1742);
    return cv;
};

// الاختيار يمشي بروحه للسؤال اللي بعده، عشان ما يضغط مرتين. والكتابة تنطر زر «الياي»
const useFlow = (key, total) => {
    const [q, setQ] = useP(key, 0), [back, setBack] = useState(false), timer = useRef(0);
    const stop = () => clearTimeout(timer.current);
    const go = (n) => { stop(); setBack(false); setQ(n); };
    const edit = (n) => { stop(); setQ(n); setBack(true); };
    const next = () => { stop(); if (back) { setBack(false); setQ(total); } else setQ(q + 1); };
    const soon = () => { stop(); timer.current = setTimeout(next, 450); };
    useEffect(() => stop, []);
    return { q: Math.min(Math.max(0, Number(q) || 0), total), back, go, edit, next, soon, stop, setQ };
};
const Head = ({ title, on }) => <header className="kh-top"><h1>{title}</h1><p className="kh-gems" role="img" aria-label={`جاوبت ${on.filter(Boolean).length} من ${on.length}`}>{on.map((x, i) => <Gem key={i} on={!!x} />)}</p></header>;
const Modes = ({ mode, set }) => <div className="kh-modes" role="group" aria-label="شنو تبي؟">{[['good', 'أبني عادة'], ['bad', 'أترك عادة']].map(([k, l]) => <button key={k} type="button" aria-pressed={mode === k} onClick={() => set(k)}>{l}</button>)}</div>;
// أول ما يصير عنده أهم سؤالين، يقدر يحفظ على طول. والباجي يكمله إذا يبي
const Now = ({ text, more, label, onSave }) => <div className="kh-now"><p><b>{text}</b><small>{more}</small></p><button type="button" className="lx-btn" onClick={onSave}>{label}</button></div>;
const PlanCard = ({ eb, icon, name, rows, edit, head }) => (
    <article className="kh-plan" aria-labelledby="kh-t">
        <p className="kh-eb">{eb}</p>
        <h2 id="kh-t" ref={head} tabIndex={-1}><span aria-hidden="true">{icon}</span> {name}</h2>
        <ol>{rows.map(([l, v, to], i) => <li key={l} style={{ '--i': i }}><button type="button" onClick={() => edit(to)} aria-label={`${l}: ${v || 'ما كتبتها'}. غيّرها`}><Gem on={!!v} w={18} /><span><small>{l}</small><b>{v || 'كمّلها'}</b></span><i className="fa-solid fa-pen" aria-hidden="true"></i></button></li>)}</ol>
    </article>
);
const useHead = (q, back) => {
    const head = useRef(null), first = useRef(true);
    useEffect(() => { if (first.current) { first.current = false; return; } window.scrollTo({ top: 0 }); if (head.current) head.current.focus({ preventScroll: true }); if (q === 5 && !back) burst(['#FCD34D', '#C4B5FD', '#6D28D9']); }, [q]);
    return head;
};
const Pick = ({ list, value, onPick, onType, label, ph, max = 60 }) => (
    <>
        <Chips items={list.map((x) => [x, x])} value={value} onPick={onPick} />
        <label className="kh-own">{label}<input type="text" maxLength={max} placeholder={ph} value={list.includes(value) ? '' : value} onChange={(e) => onType(e.target.value)} /></label>
    </>
);

// ================= أبني عادة =================
const Build = ({ setMode, toQuit }) => {
    const [d, setD] = useP('draft', () => ((store.get('my-habits:habits', []) || []).length ? EMPTY : { ...EMPTY, ...fromLessons() }));
    const f = useFlow('q', 5), { q, back, go, edit, next, soon } = f, [full, setFull] = useState(false), head = useHead(q, back);
    const name = seen(T(d.habit)), P = find(PLANS, name, ANY_PLAN), base = name.replace(/\s*(كل يوم|يومياً)$/, '');
    const pray = isPrayer(name), tiny = find(TINY, name, ANY_TINY), gifts = find(GIFTS, name, ANY_GIFT), quit = WANTS_QUIT.test(name);
    const me = T(d.me) || P.me[0]; // اقتراح حسب العادة، ويقدر يغيره من الخطة
    const type = (k) => (v) => { f.stop(); setD({ ...d, [k]: v }); };
    const pick = (k, ok = () => true) => (v) => { const x = { ...d, [k]: seen(T(d[k])) === v ? '' : v }; setD(x); if (x[k] && ok(x)) soon(); else f.stop(); };
    const same = T(d.time) === 'أول ما يأذن', when = [T(d.time) && nb(atTime(d.time)), T(d.place) && nb(inPlace(d.place))].filter(Boolean).join(' ');
    const whenTxt = when && `${willDo(same ? base.replace(/\s*أول الوقت$/, '') : name)} ${when}`;
    const rows = [
        ['منو بتصير', name && `أنا ${me}`, 0],
        ['متى ووين', whenTxt, 1],
        ['بعد شنو بتسويها', T(d.stack) && `بعد ما ${T(d.stack)}، ${willDo(base)}`, 2],
        [pray ? 'تتجهّز لها' : 'إذا كنت تعبان', T(d.tiny), 3],
        ['مكافأتك بعدها', giftOf(name, d.gift), 4],
    ];
    const QS = [
        { law: 5, t: back ? 'إذا ثبتت معاك، منو بتصير؟' : 'شنو العادة اللي تبيها؟', i: back ? 'لما تشوف نفسك اللي يسوي هالعادة، يسهل عليك تسويها.' : 'اختار وحدة بس. وحدة تثبت، أحسن من خمس توقف عنهم.', art: <Say me={name ? me : ''} />, ok: !!name, body: back ? <><label className="lx-line">أنا<input type="text" maxLength={30} value={T(d.me) ? d.me : me} onChange={(e) => type('me')(e.target.value)} /></label><Chips items={P.me.map((x) => [x, x])} value={me} onPick={pick('me')} /></>
            : <Pick list={HABITS} value={name} onPick={pick('habit')} onType={type('habit')} label="أو اكتب عادتك" ph="مثال: أستغفر بعد الصلاة" /> },
        { law: 1, t: 'متى ووين بتسويها؟', i: 'حدد الساعة والمكان، ولما يصير وقتها ما تحتاج تفكر.', art: <WhenScene time={T(d.time)} place={T(d.place)} />, ok: T(d.time) || T(d.place), body: <>
            <p><b>متى؟</b></p><Chips items={P.time.map((x) => [x, x])} value={T(d.time)} onPick={pick('time', (x) => T(x.place))} />
            <label className="lx-line kh-own">أو<input type="text" maxLength={30} aria-label="اكتب الوقت" placeholder="مثال: 8 بالليل" value={P.time.includes(T(d.time)) ? '' : d.time} onChange={(e) => type('time')(e.target.value)} /></label>
            <p className="kh-gap"><b>ووين؟</b></p><Chips items={P.place.map((x) => [x, x])} value={T(d.place)} onPick={pick('place', (x) => T(x.time))} />
            <label className="lx-line kh-own">أو<input type="text" maxLength={30} aria-label="اكتب المكان" placeholder="مثال: الصالة" value={P.place.includes(T(d.place)) ? '' : d.place} onChange={(e) => type('place')(e.target.value)} /></label>
        </> },
        { law: 1, t: 'بعد شنو بتسويها؟', i: 'اختار شي تسويه كل يوم من قبل. أول ما تخلصه، تتذكر عادتك.', art: <StackScene a={T(d.stack)} b={name} />, ok: T(d.stack), body: <><p><b>بعد ما...</b></p><Pick list={P.stack} value={seen(T(d.stack))} onPick={pick('stack')} onType={type('stack')} label="أو اكتب شي تسويه كل يوم" ph="مثال: أركب السيارة" /></> },
        pray ? { law: 3, t: 'شنو يجهّزك لها؟', i: 'خطوة صغيرة تسويها قبل الأذان، وتخليك جاهز أول ما يأذن.', art: <Tiny on={!!T(d.tiny)} />, ok: T(d.tiny), body: <Pick list={tiny} value={seen(T(d.tiny))} onPick={pick('tiny')} onType={type('tiny')} label="أو اكتب شي يجهّزك" ph="مثال: أرجع البيت قبل الأذان" /> }
            : { law: 3, t: 'وإذا كنت تعبان؟', i: 'اختار شي أصغر، ياخذ دقيقتين بس. تسويه باليوم الصعب، وعادتك ما توقف.', art: <Tiny on={!!T(d.tiny)} />, ok: T(d.tiny), body: <Pick list={tiny} value={seen(T(d.tiny))} onPick={pick('tiny')} onType={type('tiny')} label="أو اكتب شي أصغر" ph="مثال: أسوي أول خطوة منها" /> },
        { law: 4, t: 'شنو مكافأتك بعدها؟', i: /نام|نوم/.test(name) ? 'شي بسيط تحبه، يكون ناطرك الصبح لما تقعد مرتاح.' : 'شي بسيط تحبه، تاخذه على طول. وباجر تحب ترجع لها.', art: <Reward on={!!T(d.gift)} />, ok: T(d.gift), body: <Pick list={gifts} value={seen(T(d.gift))} onPick={pick('gift')} onType={type('gift')} label="أو اكتب مكافأتك" ph="مثال: أشرب شاي وأرتاح" /> },
    ];

    // العادة تنضاف بعاداتي. وأجوبته توصل للدروس، إلا إذا عنده بالدروس خطة حق عادة ثانية
    const it = O('first-law:intention'), was = T(it.action) || V('index:firstHabit'), mineToo = !was || seen(was) === name;
    const toLessons = (own) => {
        if (!mineToo) return;
        store.set('index:firstHabit', own);
        if (!T(O('index:identityData').identity) || T(d.me)) store.set('index:identityData', { outcome: '', process: '', ...O('index:identityData'), identity: me });
        store.set('first-law:intention', { action: own, time: T(d.time) || T(it.time), location: T(d.place) || T(it.location) });
        if (T(d.stack)) store.set('first-law:stacking', { current: T(d.stack), newAction: own });
        if (T(d.tiny)) { store.set('third-law:bigGoal', own); store.set('third-law:smallGoal', T(d.tiny)); store.set('fourth-law:comeback', T(d.tiny)); }
        if (T(d.gift)) store.set('fourth-law:reward', { ...O('fourth-law:reward'), habit: own, gift: T(d.gift) });
    };
    const save = () => {
        const hs = store.get('my-habits:habits', []) || [], at = hs.findIndex((h) => h && seen(T(h.name)) === name), old = hs[at] || {}, own = T(old.name) || T(d.habit); // الاسم اللي عنده من قبل ما يتغير
        const nh = { ...old, name: own, emoji: old.emoji || emojiOf(name), identity: T(d.me) || T(old.identity) || me, place: T(d.place) || T(old.place), stack: T(d.stack) ? `بعد ما ${T(d.stack)}` : T(old.stack), time: clockOf(d.time) || T(old.time), twoMin: T(d.tiny) || T(old.twoMin), reward: T(d.gift) || T(old.reward), days: old.days || [0, 1, 2, 3, 4, 5, 6], id: old.id || Date.now().toString(36), created: old.created || dayStr(), remAsked: true };
        if (at < 0 && hs.length >= 5) { setFull(true); return; }
        store.set('my-habits:habits', at < 0 ? [...hs, nh] : hs.map((h, i) => (i === at ? nh : h)));
        toLessons(own);
        store.set('khitta:q', 0, true); store.set('khitta:draft', EMPTY, true); planOff('good');
        window.location.href = `my-habits.html#tab=today&new=${nh.id}`;
    };
    const plan = q === 5 && name, n = plan ? 5 : Math.min(q, 4), s = QS[n];
    useEffect(() => { if (q === 5 && !name) go(0); }, [q, name]);
    const fullNote = full && <p role="alert" className="lx-hint">عندك 5 عادات بعاداتي، وهذا الحد. شيل وحدة منهم وارجع سجّلها. <a href="my-habits.html#tab=today">روح لعاداتي</a></p>;
    return (
        <main className="kh">
            <Head title="خطة عادتك بدقيقة" on={plan ? rows.map((r) => r[1]) : [name, when, T(d.stack), T(d.tiny), T(d.gift)]} />
            {!plan ? (<>
                {n === 0 && !back && <Modes mode="good" set={setMode} />}
                {n > 1 && !back && <Now text={whenTxt || name} more="سجّلها الحين، أو كمّل الأسئلة عشان تثبت أكثر." label="سجّلها" onSave={save} />}
                {n > 1 && !back && fullNote}
                <article key={`${n}${back}`} className={`lx lx-${s.law} kh-q`}>
                    <h2 ref={head} tabIndex={-1}>{s.t}</h2><p className="kh-i">{s.i}</p>
                    <div className="lx-art">{s.art}</div>
                    <div className="lx-try">{s.body}</div>
                    <div className="kh-nav">
                        {n === 0 && !back && quit ? <>
                            <p className="lx-hint" role="status">هذي عادة تبي تتركها، ولها أسئلة ثانية تناسبها.</p>
                            <button type="button" className="lx-btn" onClick={() => { setD(EMPTY); toQuit(name.replace(/^(راح\s+|أبي\s+|ابي\s+)?(أ|ا)?(ترك|بطل|بطّل|وقف|وقّف|هد|هدّ|قطع|قلع)\s+|^(ما|أقلل|اقلل|أخفف|اخفف)\s+/, '')); }}>سو خطة تركها</button>
                            <button type="button" className="kh-back" onClick={next}>لا، أبي أبنيها</button>
                        </> : <button type="button" className="lx-btn" disabled={n === 0 && !s.ok} onClick={next}>{back ? 'احفظ وارجع لخطتك' : n === 4 ? 'طلّع خطتي' : s.ok ? 'الياي' : n === 0 ? 'اختار عادتك أول' : 'طوّف هالسؤال'}</button>}
                        {n > 0 && !back && <button type="button" className="kh-back" onClick={() => go(n - 1)}>ارجع</button>}
                    </div>
                </article>
            </>) : (
                <>
                    <PlanCard eb="هذي خطتك" icon={emojiOf(name)} name={name} rows={rows} edit={edit} head={head} />
                    <div className="lx lx-5 kh-act">
                        <button type="button" className="lx-btn" onClick={save}>سجّلها بعاداتي وابدأ اليوم</button>
                        {fullNote}
                        <LessonsCard ready={mineToo} onGo={() => toLessons(T(d.habit))} />
                        <ShareCard draw={() => drawPlan({ name, rows: rows.map((r, i) => [MINE(pray)[i], r[1]]).filter((r) => r[1]) })} fileName="khitta" label="نزّلها صورة" title="خطة عادتي" shareText="هذي خطة عادتي. سو خطتك: adat-academy.github.io/khitta.html" note="نزّلها بالستوري، أو خلها خلفية لتلفونك." className="su-cam kh-cam" />
                        <button type="button" className="kh-back" onClick={() => { planOff('good'); setD(EMPTY); go(0); }}>ابدأ خطة من يديد</button>
                    </div>
                </>
            )}
        </main>
    );
};

// ================= أترك عادة =================
const Quit = ({ setMode, start }) => {
    const [d, setD] = useP('quit', () => ({ ...EMPTY_Q, habit: T(O('first-law:invert').habit) }));
    const f = useFlow('qq', 5), { q, back, go, edit, next, soon } = f, [full, setFull] = useState(false), head = useHead(q, back);
    useEffect(() => { if (start) { setD({ ...EMPTY_Q, habit: start }); go(1); } }, []);
    const name = T(d.habit), P = find(QUITS, name, ANY_QUIT), kind = badKind(name).kind;
    const type = (k) => (v) => { f.stop(); setD({ ...d, [k]: v }); };
    const pick = (k) => (v) => { const x = { ...d, [k]: T(d[k]) === v ? '' : v }; if (k === 'habit' && x.habit !== d.habit) Object.assign(x, { hide: '', lose: '', hard: '', swap: '' }); setD(x); if (x[k]) soon(); else f.stop(); };
    const rows = [['شلون تبعدها عن عينك', T(d.hide), 1], ['شنو تخسر منها', T(d.lose), 2], ['شلون تصعّبها عليك', T(d.hard), 3], ['شنو تسوي بدالها', T(d.swap), 4]];
    const QS = [
        { law: 5, t: 'شنو العادة اللي تبي تتركها؟', i: 'اختار وحدة بس، وابدأ فيها.', art: <HideScene kind={kind} />, ok: !!name, body: <Pick list={QUIT_HABITS} value={name} onPick={pick('habit')} onType={type('habit')} label="أو اكتبها" ph="مثال: آكل حلاو بالليل" /> },
        { law: 1, t: 'شلون تبعدها عن عينك؟', i: 'اللي ما تشوفه ما تشتهيه.', art: <HideScene shut={!!T(d.hide)} kind={kind} />, ok: T(d.hide), body: <Pick list={P.hide} value={T(d.hide)} onPick={pick('hide')} onType={type('hide')} label="أو اكتب شي ثاني" ph="مثال: أحطه بغرفة ثانية" /> },
        { law: 2, t: 'شنو تخسر منها؟', i: 'إذا شفت خسارتها جدامك، تخف رغبتك فيها.', art: <Cost kind={kind} costs={T(d.lose) ? [T(d.lose)] : []} />, ok: T(d.lose), body: <Pick list={P.lose} value={T(d.lose)} onPick={pick('lose')} onType={type('lose')} label="أو اكتب شي ثاني" ph="مثال: وقتي ويا أهلي" /> },
        { law: 3, t: 'شلون تصعّبها عليك؟', i: 'كل خطوة زيادة بينك وبينها، تخليك تسويها أقل.', art: <Wall n={T(d.hard) ? 3 : 0} kind={kind} />, ok: T(d.hard), body: <Pick list={P.hard} value={T(d.hard)} onPick={pick('hard')} onType={type('hard')} label="أو اكتب شي ثاني" ph="مثال: أخليها بعيد عني" /> },
        { law: 4, t: 'شنو تسوي بدالها؟', i: 'العادة ما تروح وتخلي مكانها فاضي. حط بدالها شي يعطيك نفس الراحة.', art: <Swap kind={kind} on={!!T(d.swap)} />, ok: T(d.swap), body: <Pick list={P.swap} value={T(d.swap)} onPick={pick('swap')} onType={type('swap')} label="أو اكتب شي ثاني" ph="مثال: أتمشى شوي" /> },
    ];
    const i1 = O('first-law:invert'), mineToo = !T(i1.habit) || T(i1.habit) === name;
    const toLessons = () => {
        if (!mineToo) return; // نفس العادة يلقاها جاهزة بالدروس
        store.set('first-law:invert', { cue: '', ...i1, habit: name, hide: T(d.hide) || T(i1.hide) });
        if (T(d.lose) && !T(O('second-law:invert').c1)) store.set('second-law:invert', { c2: '', c3: '', ...O('second-law:invert'), habit: name, c1: T(d.lose) });
        if (T(d.swap) && !T(O('second-law:swap').alt)) store.set('second-law:swap', { why: '', ...O('second-law:swap'), alt: T(d.swap) });
        if (T(d.hard) && !T(O('third-law:friction').bad)) { store.set('third-law:friction', { good: '', ...O('third-law:friction'), bad: T(d.hard) }); store.set('third-law:invert', { devices: [T(d.hard)], own: '', habit: name }); }
    };
    const save = () => {
        const bs = store.get('my-habits:bad', []) || [], at = bs.findIndex((b) => b && T(b.name) === name), old = bs[at] || {};
        if (at < 0 && bs.length >= 3) { setFull(true); return; }
        const nb1 = { cost: '', unsatisfying: '', slips: [], started: dayStr(), id: Date.now().toString(36), emoji: badIcon(name), ...old, name, invisible: T(d.hide) || T(old.invisible), unattractive: T(d.lose) || T(old.unattractive), difficult: T(d.hard) || T(old.difficult), instead: T(d.swap) || T(old.instead) };
        store.set('my-habits:bad', at < 0 ? [...bs, nb1] : bs.map((b, i) => (i === at ? nb1 : b)));
        toLessons();
        store.set('khitta:qq', 0, true); store.set('khitta:quit', EMPTY_Q, true); planOff('bad');
        window.location.href = `my-habits.html#tab=bad&newbad=${nb1.id}`;
    };
    const plan = q === 5 && name, n = plan ? 5 : Math.min(q, 4), s = QS[n];
    useEffect(() => { if (q === 5 && !name) go(0); }, [q, name]);
    const fullNote = full && <p role="alert" className="lx-hint">عندك 3 عادات تتركها، وهذا الحد. خلص وحدة منهم أول. <a href="my-habits.html#tab=bad">شوفها</a></p>;
    return (
        <main className="kh">
            <Head title="خطة ترك العادة" on={[name, d.hide, d.lose, d.hard, d.swap].map(T)} />
            {!plan ? (<>
                {n === 0 && <Modes mode="bad" set={setMode} />}
                {n > 1 && !back && <Now text={`أترك: ${name}`} more="ابدأ الحين، أو كمّل الأسئلة عشان تصير أسهل." label="ابدأ العداد" onSave={save} />}
                {n > 1 && !back && fullNote}
                <article key={n} className={`lx lx-${s.law} kh-q`}>
                    <h2 ref={head} tabIndex={-1}>{s.t}</h2><p className="kh-i">{s.i}</p>
                    <div className="lx-art">{s.art}</div>
                    <div className="lx-try">{s.body}</div>
                    <div className="kh-nav">
                        <button type="button" className="lx-btn" disabled={n === 0 && !s.ok} onClick={next}>{back ? 'احفظ وارجع لخطتك' : n === 4 ? 'طلّع خطتي' : s.ok ? 'الياي' : n === 0 ? 'اختار العادة أول' : 'طوّف هالسؤال'}</button>
                        {n > 0 && !back && <button type="button" className="kh-back" onClick={() => go(n - 1)}>ارجع</button>}
                    </div>
                </article>
            </>) : (
                <>
                    <PlanCard eb="خطة تركها" icon={badIcon(name)} name={name} rows={rows} edit={edit} head={head} />
                    <div className="lx lx-5 kh-act">
                        <button type="button" className="lx-btn" onClick={save}>ابدأ العداد من اليوم</button>
                        {fullNote}
                        <LessonsCard quit ready={mineToo} onGo={toLessons} />
                        <button type="button" className="kh-back" onClick={() => { planOff('bad'); setD(EMPTY_Q); go(0); }}>ابدأ خطة من يديد</button>
                    </div>
                    <a className="kh-more" href="summary.html#tark"><span><b>شلون تركها جاسم؟</b><small>مثال واحد كان يسهر على التلفون، خطوة خطوة.</small></span><i className="fa-solid fa-chevron-left" aria-hidden="true"></i></a>
                </>
            )}
        </main>
    );
};

const App = () => {
    const [mode, setM] = useState(() => (/tark/.test(window.location.hash) ? 'bad' : 'good')), [start, setStart] = useState('');
    const setMode = (m) => { setM(m); try { history.replaceState(null, '', m === 'bad' ? '#tark' : window.location.pathname); } catch (e) { /* */ } };
    useEffect(() => { const h = () => setM(/tark/.test(window.location.hash) ? 'bad' : 'good'); window.addEventListener('hashchange', h); return () => window.removeEventListener('hashchange', h); }, []);
    return mode === 'bad' ? <Quit setMode={setMode} start={start} /> : <Build setMode={setMode} toQuit={(t) => { setStart(t); setMode('bad'); }} />;
};
createRoot(document.getElementById('root')).render(<App />);
