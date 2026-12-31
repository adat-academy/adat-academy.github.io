import React, { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { makePersist, store, seen, dayStr, burst, clockOf, atTime, inPlace, wrapLines, ShareCard } from '../shared.jsx';
import { Chips } from '../step.jsx';
import { Guy, WhenScene, StackScene, cut } from '../law1.jsx';
import { Room, Shade } from '../law2.jsx';
import { Tiny } from '../law3.jsx';
import { Reward } from '../law4.jsx';
import { find, TINY, ANY_TINY, GIFTS, ANY_GIFT, PLANS, ANY_PLAN, emojiOf, isPrayer } from '../ideas.js';

// خمس أسئلة وتطلع خطة عادة كاملة. حق اللي جاي من ريل وما عنده وقت يبدأ الدورة الحين
const useP = makePersist('khitta');
const T = (v) => String(v || '').trim();
const HABITS = ['أقرا كل يوم', 'أمشي كل يوم', 'أصلي أول الوقت', 'أقرا صفحة قرآن', 'أنام مبجر', 'أدرس كل يوم'];
const EMPTY = { habit: '', me: '', time: '', place: '', stack: '', tiny: '', gift: '' };
const MINE = (pray) => ['منو بصير', 'متى ووين', 'بعد شنو بسويها', pray ? 'أتجهّز لها' : 'إذا كنت تعبان', 'مكافأتي بعدها']; // بالصورة اهو اللي يتكلم
const O = (k) => store.get(k, {}) || {};
const V = (k) => T(store.get(k, ''));
const nb = (t) => T(t).replace(/ /g, '\u00A0'); // «9 بالليل» ما تنقسم على سطرين

// اللي مجاوب بالدروس قبل يلقى أجوبته جاهزة
const fromLessons = () => {
    const it = O('first-law:intention'), st = O('first-law:stacking'), habit = T(it.action) || V('index:firstHabit');
    return habit ? { habit, me: T(O('index:identityData').identity), time: T(it.time), place: T(it.location), stack: T(st.current), tiny: V('third-law:smallGoal').replace(/^راح\s+/, '').replace(/\.$/, ''), gift: T(O('fourth-law:reward').gift) } : EMPTY;
};

const Gem = ({ on, w = 16 }) => <svg width={w} height={Math.round(w * 1.3)} viewBox="0 0 30 39" aria-hidden="true"><path d="M15 2 L28 19.5 L15 37 L2 19.5 Z" fill={on ? '#FCD34D' : 'none'} stroke={on ? '#FCD34D' : '#C4B5FD'} strokeWidth="3" strokeLinejoin="round" /></svg>;
const Say = ({ me }) => (
    <Room label={me ? `يقول: أنا ${me}` : 'يفكر منو يبي يصير'}>
        <g key={me} className="kh-say"><rect x="28" y="30" width="196" height="62" rx="18" fill="#fff" /><path d="M196 88 h26 l10 24Z" fill="#fff" /><text x="126" y="69" textAnchor="middle" fill="#4330B8" style={{ fontSize: 22, fontWeight: 900 }}>{me ? cut(`أنا ${me}`, 18) : 'أنا ...'}</text></g>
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

const App = () => {
    const [d, setD] = useP('draft', () => ((store.get('my-habits:habits', []) || []).length ? EMPTY : { ...EMPTY, ...fromLessons() }));
    const [q, setQ] = useP('q', 0), [back, setBack] = useState(false), [full, setFull] = useState(false);
    const head = useRef(null), first = useRef(true), who = useRef(null);
    const up = (k) => (v) => setD({ ...d, [k]: d[k] === v ? '' : v }), type = (k) => (e) => setD({ ...d, [k]: e.target.value });
    const soft = () => (window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth');
    const choose = (v) => { const v2 = seen(d.habit) === v ? '' : v; setD({ ...d, habit: v2 }); if (v2 && !T(d.me)) setTimeout(() => who.current && who.current.scrollIntoView({ block: 'center', behavior: soft() }), 60); };
    const go = (n) => { setBack(false); setQ(n); }, edit = (n) => { setQ(n); setBack(true); };
    useEffect(() => { if (first.current) { first.current = false; return; } window.scrollTo({ top: 0 }); if (head.current) head.current.focus({ preventScroll: true }); if (q === 5 && !back) burst(['#FCD34D', '#C4B5FD', '#6D28D9']); }, [q]);

    const name = seen(T(d.habit)), P = find(PLANS, name, ANY_PLAN), base = name.replace(/\s*(كل يوم|يومياً)$/, '');
    const pray = isPrayer(name), tiny = find(TINY, name, ANY_TINY), gifts = find(GIFTS, name, ANY_GIFT);
    const pick = (k, list, label, ph, on) => (
        <>
            <Chips items={list.map((x) => [x, x])} value={seen(T(d[k]))} onPick={on || up(k)} />
            <label className="kh-own">{label}<input type="text" maxLength={60} placeholder={ph} value={list.includes(seen(T(d[k]))) ? '' : d[k]} onChange={type(k)} /></label>
        </>
    );
    const when = [T(d.time) && nb(atTime(d.time)), T(d.place) && nb(inPlace(d.place))].filter(Boolean).join(' ');
    const rows = [
        ['منو بتصير', T(d.me) && `أنا ${T(d.me)}`],
        ['متى ووين', when && `راح ${name} ${when}`],
        ['بعد شنو بتسويها', T(d.stack) && `بعد ما ${T(d.stack)}، راح ${base}`],
        [pray ? 'تتجهّز لها' : 'إذا كنت تعبان', T(d.tiny)],
        ['مكافأتك بعدها', T(d.gift)],
    ];

    const QS = [
        { law: 5, t: 'شنو العادة اللي تبيها؟', i: 'اختار وحدة بس. وحدة تثبت، أحسن من خمس توقف عنهم.', art: <Say me={T(d.me)} />, ok: !!name, body: <>
            {pick('habit', HABITS, 'أو اكتب عادتك', 'مثال: أستغفر بعد الصلاة', choose)}
            {name && <div className="kh-me" ref={who}><p><b>وإذا ثبتت معاك، منو بتصير؟</b></p><label className="lx-line">أنا<input type="text" maxLength={30} placeholder={P.me[0]} value={d.me} onChange={type('me')} /></label><Chips items={P.me.map((x) => [x, x])} value={T(d.me)} onPick={up('me')} /></div>}
        </> },
        { law: 1, t: 'متى ووين بتسويها؟', i: 'حدد الساعة والمكان، ولما يصير وقتها ما تحتاج تفكر.', art: <WhenScene time={T(d.time)} place={T(d.place)} />, ok: T(d.time) || T(d.place), body: <>
            <p><b>متى؟</b></p><Chips items={P.time.map((x) => [x, x])} value={T(d.time)} onPick={up('time')} />
            <label className="lx-line kh-own">أو<input type="text" maxLength={30} aria-label="اكتب الوقت" placeholder="مثال: 8 بالليل" value={P.time.includes(T(d.time)) ? '' : d.time} onChange={type('time')} /></label>
            <p className="kh-gap"><b>ووين؟</b></p><Chips items={P.place.map((x) => [x, x])} value={T(d.place)} onPick={up('place')} />
            <label className="lx-line kh-own">أو<input type="text" maxLength={30} aria-label="اكتب المكان" placeholder="مثال: الحوش" value={P.place.includes(T(d.place)) ? '' : d.place} onChange={type('place')} /></label>
        </> },
        { law: 1, t: 'بعد شنو بتسويها؟', i: 'اختار شي تسويه كل يوم أصلاً. تخلصه، فتتذكر عادتك.', art: <StackScene a={T(d.stack)} b={name} />, ok: T(d.stack), body: <><p><b>بعد ما...</b></p>{pick('stack', P.stack, 'أو اكتب شي تسويه كل يوم', 'مثال: أركب السيارة')}</> },
        pray ? { law: 3, t: 'شنو يجهّزك لها؟', i: 'خطوة صغيرة تسويها قبل الأذان، وتخليك جاهز أول ما يأذن.', art: <Tiny on={!!T(d.tiny)} />, ok: T(d.tiny), body: pick('tiny', tiny, 'أو اكتب شي يجهّزك', 'مثال: أرجع البيت قبل الأذان') }
            : { law: 3, t: 'وإذا كنت تعبان؟', i: 'خل لها نسخة صغيرة تاخذ دقيقتين. تسويها باليوم الصعب، وعادتك تتم ماشية.', art: <Tiny on={!!T(d.tiny)} />, ok: T(d.tiny), body: pick('tiny', tiny, 'أو اكتب نسختك', 'مثال: أسوي أول خطوة منها') },
        { law: 4, t: 'شنو مكافأتك بعدها؟', i: 'شي بسيط تحبه، تاخذه على طول. وباجر تحب ترجع لها.', art: <Reward on={!!T(d.gift)} />, ok: T(d.gift), body: pick('gift', gifts, 'أو اكتب مكافأتك', 'مثال: أشرب شاي وأرتاح') },
    ];

    // العادة تنضاف بعاداتي. وأجوبته توصل للدروس، إلا إذا عنده بالدروس خطة حق عادة ثانية
    const save = () => {
        const hs = store.get('my-habits:habits', []) || [], at = hs.findIndex((h) => h && seen(T(h.name)) === name), old = hs[at] || {}, own = T(old.name) || T(d.habit); // الاسم اللي عنده من قبل ما يتغير
        const nh = { ...old, name: own, emoji: old.emoji || emojiOf(name), identity: T(d.me) || T(old.identity), place: T(d.place) || T(old.place), stack: T(d.stack) ? `بعد ما ${T(d.stack)}` : T(old.stack), time: clockOf(d.time) || T(old.time), twoMin: T(d.tiny) || T(old.twoMin), reward: T(d.gift) || T(old.reward), days: old.days || [0, 1, 2, 3, 4, 5, 6], id: old.id || Date.now().toString(36), created: old.created || dayStr(), remAsked: true };
        if (at < 0 && hs.length >= 5) { setFull(true); return; }
        store.set('my-habits:habits', at < 0 ? [...hs, nh] : hs.map((h, i) => (i === at ? nh : h)));
        const it = O('first-law:intention'), was = T(it.action) || V('index:firstHabit');
        if (!was || seen(was) === name) {
            store.set('index:firstHabit', own);
            if (T(d.me)) store.set('index:identityData', { outcome: '', process: '', ...O('index:identityData'), identity: T(d.me) });
            store.set('first-law:intention', { action: own, time: T(d.time) || T(it.time), location: T(d.place) || T(it.location) });
            if (T(d.stack)) store.set('first-law:stacking', { current: T(d.stack), newAction: own });
            if (T(d.tiny)) { store.set('third-law:bigGoal', own); store.set('third-law:smallGoal', T(d.tiny)); store.set('fourth-law:comeback', T(d.tiny)); }
            if (T(d.gift)) store.set('fourth-law:reward', { ...O('fourth-law:reward'), habit: own, gift: T(d.gift) });
        }
        store.set('khitta:q', 0, true); store.set('khitta:draft', EMPTY, true);
        window.location.href = 'my-habits.html#tab=today';
    };

    const n = Math.min(Math.max(0, Number(q) || 0), 5), s = QS[n], plan = n === 5 && name;
    if (n === 5 && !name) return null;
    return (
        <main className="kh">
            <header className="kh-top"><h1>خطة عادتك بدقيقة</h1><p className="kh-gems" role="img" aria-label={plan ? 'خلصت الأسئلة الخمسة' : `سؤال ${n + 1} من 5`}>{[0, 1, 2, 3, 4].map((i) => <Gem key={i} on={plan || i <= n} />)}</p></header>
            {!plan ? (
                <article key={n} className={`lx lx-${s.law} kh-q`}>
                    <h2 ref={head} tabIndex={-1}>{s.t}</h2><p className="kh-i">{s.i}</p>
                    <div className="lx-art">{s.art}</div>
                    <div className="lx-try">{s.body}</div>
                    <div className="kh-nav">
                        <button type="button" className="lx-btn" disabled={n === 0 && !s.ok} onClick={() => (back ? setQ(5) : go(n + 1))}>{back ? 'احفظ وارجع لخطتك' : n === 4 ? 'طلّع خطتي' : s.ok ? 'الياي' : n === 0 ? 'اختار عادتك أول' : 'خلها بعدين'}</button>
                        {n > 0 && !back && <button type="button" className="kh-back" onClick={() => go(n - 1)}>ارجع</button>}
                    </div>
                </article>
            ) : (
                <>
                    <article className="kh-plan" aria-labelledby="kh-t">
                        <p className="kh-eb">هذي خطتك</p>
                        <h2 id="kh-t" ref={head} tabIndex={-1}><span aria-hidden="true">{emojiOf(name)}</span> {name}</h2>
                        <ol>{rows.map(([l, v], i) => <li key={l} style={{ '--i': i }}><button type="button" onClick={() => edit(i)} aria-label={`${l}: ${v || 'ما كتبتها'}. غيّرها`}><Gem on={!!v} w={18} /><span><small>{l}</small><b>{v || 'كمّلها'}</b></span><i className="fa-solid fa-pen" aria-hidden="true"></i></button></li>)}</ol>
                    </article>
                    <div className="lx lx-5 kh-act">
                        <button type="button" className="lx-btn" onClick={save}>سجّلها بعاداتي وابدأ اليوم</button>
                        {full && <p role="alert" className="lx-hint">عندك 5 عادات بعاداتي، وهذا الحد. شيل وحدة منهم وارجع سجّلها. <a href="my-habits.html#tab=today">روح لعاداتي</a></p>}
                        <ShareCard draw={() => drawPlan({ name, rows: rows.map((r, i) => [MINE(pray)[i], r[1]]).filter((r) => r[1]) })} fileName="khitta" label="نزّلها صورة" title="خطة عادتي" shareText="هذي خطة عادتي. سو خطتك: adat-academy.github.io/khitta.html" note="نزّلها بالستوري، أو خلها خلفية لتلفونك." className="su-cam kh-cam" />
                        <button type="button" className="kh-back" onClick={() => { setD(EMPTY); go(0); }}>ابدأ خطة من يديد</button>
                    </div>
                    <a className="kh-more" href="intro.html"><span><b>ليش هالأسئلة الخمسة؟</b><small>كل سؤال وراه درس قصير بالدورة. وأجوبتك بتلقاها جاهزة هناك.</small></span><i className="fa-solid fa-chevron-left" aria-hidden="true"></i></a>
                </>
            )}
        </main>
    );
};
createRoot(document.getElementById('root')).render(<App />);
