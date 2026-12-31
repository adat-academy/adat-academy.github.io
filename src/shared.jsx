import React, { useState, useEffect, useRef } from 'react';
import { markChanged } from './cloud.js';
import confetti from 'canvas-confetti';

// ================= التخزين (حفظ التقدم) =================
const NS = 'habits-v2';
export const store = {
    get(key, fallback) {
        try {
            const raw = window.localStorage.getItem(`${NS}:${key}`);
            return raw === null ? fallback : JSON.parse(raw);
        } catch (e) { return fallback; }
    },
    set(key, value, silent = false) {
        try {
            const k = `${NS}:${key}`, v = JSON.stringify(value);
            if (window.localStorage.getItem(k) === v) return; // ما تغير شي
            window.localStorage.setItem(k, v); if (!silent) markChanged();
        } catch (e) { /* التخزين مقفل — نكمل عادي */ }
    },
};

// اختيارات تغيرت كتابتها (القانون الثالث، وخطة بدقيقة): اللي حافظها تتم بتخزينه مثل ما هي، ونبين له الكتابة اليديدة بس
export const seen = (v) => String(v || '').replace(/(أحط الدفتر والقلم )\S(دامي)/g, '$1ج$2').replace(/^أنام أبكر$/, 'أنام مبجر');

// useState يحفظ نفسه بالمتصفح
export const makePersist = (page) => function usePersisted(key, initial) {
    const storageKey = `${page}:${key}`;
    const [value, setValue] = useState(() => {
        const fallback = typeof initial === 'function' ? initial() : initial;
        const saved = store.get(storageKey, undefined);
        if (saved === undefined || saved === null) return fallback;
        // لو شكل البيانات تغير (نسخة قديمة) نرجع للافتراضي
        if (Array.isArray(fallback) !== Array.isArray(saved)) return fallback;
        if (fallback && typeof fallback === 'object' && !Array.isArray(fallback)) return { ...fallback, ...saved };
        if (typeof fallback !== 'object' && fallback !== null && typeof saved !== typeof fallback) return fallback;
        return saved;
    });
    const firstWrite = useRef(true);
    // إذا تغيرت العادة بكل الدروس مرة وحدة، الصفحة المفتوحة تاخذ القيمة اليديدة
    useEffect(() => {
        const pull = (e) => { if ((e.detail || []).includes(storageKey)) setValue(store.get(storageKey, value)); };
        window.addEventListener('habit-sync', pull);
        return () => window.removeEventListener('habit-sync', pull);
    }, [storageKey, value]);
    useEffect(() => { store.set(storageKey, value, firstWrite.current); firstWrite.current = false; }, [storageKey, value]);
    return [value, setValue];
};

export const markDone = (page) => store.set(`done:${page}`, true);

// ================= التواريخ =================
export const dayStr = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const addDays = (str, n) => { const [y, m, d] = str.split('-').map(Number); return dayStr(new Date(y, m - 1, d + n)); };
export const REVIEW_GAPS = [1, 3, 7, 21, 60];

// تسجيل سؤال بالمراجعة المتباعدة أول ما ينجاوب
export const scheduleReview = (page, quiz, answers) => {
    const rev = store.get('review', {});
    let changed = false;
    Object.keys(answers).forEach((i) => {
        const key = `${page}:${i}`;
        if (!rev[key] && quiz[i]) {
            const correct = answers[i] === quiz[i].answer;
            const box = correct ? 1 : 0;
            rev[key] = { box, due: addDays(dayStr(), REVIEW_GAPS[box]) };
            changed = true;
        }
    });
    if (changed) store.set('review', rev);
};

// ================= كونفيتي =================
export const burst = (colors) => {
    try {
        const k = window.innerWidth < 768 ? 0.45 : 1; // أخف على التلفون
        const opts = { particleCount: Math.round(140 * k), spread: 90, disableForReducedMotion: true, startVelocity: 45, origin: { y: 0.6 }, zIndex: 10001, colors };
        confetti(opts);
        setTimeout(() => confetti({ ...opts, particleCount: Math.round(80 * k), angle: 60, origin: { x: 0, y: 0.7 } }), 250);
        setTimeout(() => confetti({ ...opts, particleCount: Math.round(80 * k), angle: 120, origin: { x: 1, y: 0.7 } }), 400);
    } catch (e) { /* ignore */ }
};

// لمعة هادية: لما يكمل كل عادات اليوم
export const sparkle = () => {
    try { confetti({ particleCount: 24, spread: 60, startVelocity: 24, scalar: 0.75, ticks: 120, shapes: ['star'], origin: { y: 0.35 }, zIndex: 10001, colors: ['#FFFFFF', '#FCD34D', '#C4B5FD'] }); } catch (e) { /* ignore */ }
};

// ================= بطاقة المشاركة (صورة) =================
export const wrapLines = (ctx, text, maxWidth) => {
    const words = String(text).split(/\s+/).filter(Boolean);
    const lines = [];
    let line = '';
    words.forEach((w) => {
        const test = line ? `${line} ${w}` : w;
        if (ctx.measureText(test).width > maxWidth && line) { lines.push(line); line = w; } else { line = test; }
    });
    if (line) lines.push(line);
    return lines.length ? lines : [''];
};

const THEMES = {
    indigo: ['#1e1b4b', '#4338ca', '#a5b4fc'],
    emerald: ['#022c22', '#047857', '#6ee7b7'],
    rose: ['#4c0519', '#be123c', '#fda4af'],
    sky: ['#082f49', '#0369a1', '#7dd3fc'],
    amber: ['#1c1917', '#b45309', '#fcd34d'],
    royal: ['#1e1340', '#5b21b6', '#fcd34d'],
    pink: ['#500724', '#9d174d', '#f9a8d4'],
};

export async function drawCard({ title, subtitle, lines, theme = 'indigo', badge = '' }) {
    const W = 1080, H = 1350, P = 80;
    const canvas = document.createElement('canvas');
    canvas.width = W; canvas.height = H;
    const ctx = canvas.getContext('2d');
    try {
        await Promise.all([
            document.fonts.load('900 60px Tajawal'),
            document.fonts.load('700 40px Tajawal'),
            document.fonts.load('500 30px Tajawal'),
        ]);
    } catch (e) { /* نكمل بالخط الافتراضي */ }
    const [c1, c2, accent] = THEMES[theme] || THEMES.indigo;
    const g = ctx.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, '#0f172a'); g.addColorStop(0.55, c1); g.addColorStop(1, c2);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    // دوائر ضوء
    const glow = (x, y, r, col) => { const rg = ctx.createRadialGradient(x, y, 0, x, y, r); rg.addColorStop(0, col); rg.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = rg; ctx.fillRect(0, 0, W, H); };
    glow(W - 120, 140, 420, 'rgba(255,255,255,0.10)');
    glow(120, H - 160, 480, 'rgba(255,255,255,0.08)');
    // إطار
    ctx.strokeStyle = 'rgba(255,255,255,0.18)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.roundRect ? ctx.roundRect(36, 36, W - 72, H - 72, 48) : ctx.rect(36, 36, W - 72, H - 72); ctx.stroke();

    ctx.direction = 'rtl'; ctx.textAlign = 'right'; ctx.textBaseline = 'top';
    const font = (w, s) => `${w} ${s}px Tajawal, "Segoe UI", Tahoma, sans-serif`;
    const X = W - P, maxW = W - P * 2;

    // الرأس
    ctx.fillStyle = accent; ctx.font = font(700, 30);
    ctx.fillText(`${badge} أكاديمية العادات`.trim(), X, 84);
    ctx.fillStyle = '#ffffff'; ctx.font = font(900, 64);
    let y = 140;
    wrapLines(ctx, title, maxW).forEach((l) => { ctx.fillText(l, X, y); y += 80; });
    if (subtitle) {
        ctx.fillStyle = 'rgba(255,255,255,0.72)'; ctx.font = font(500, 32);
        wrapLines(ctx, subtitle, maxW).forEach((l) => { ctx.fillText(l, X, y + 6); y += 46; });
    }
    y += 34;
    ctx.fillStyle = accent; ctx.fillRect(W - P - 140, y, 140, 6); y += 44;

    // نحسب حجم الخط المناسب عشان كل شي يدخل
    const items = lines.filter((l) => l && String(l.value || '').trim());
    const footerTop = H - 150;
    let scale = 1;
    const measure = (s) => {
        let h = 0;
        items.forEach((it) => {
            ctx.font = font(700, Math.round(28 * s)); h += Math.round(40 * s);
            ctx.font = font(900, Math.round(42 * s));
            h += wrapLines(ctx, it.value, maxW - 40).length * Math.round(56 * s) + Math.round(34 * s);
        });
        return h;
    };
    while (scale > 0.55 && y + measure(scale) > footerTop) scale -= 0.05;

    items.forEach((it) => {
        // شريط جانبي
        const startY = y;
        ctx.fillStyle = accent; ctx.font = font(700, Math.round(28 * scale));
        ctx.fillText(it.label, X, y); y += Math.round(40 * scale);
        ctx.fillStyle = '#ffffff'; ctx.font = font(900, Math.round(42 * scale));
        wrapLines(ctx, it.value, maxW - 40).forEach((l) => { ctx.fillText(l, X, y); y += Math.round(56 * scale); });
        ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.fillRect(X + 22, startY + 4, 5, y - startY - 10);
        y += Math.round(34 * scale);
    });

    // الذيل
    ctx.fillStyle = 'rgba(255,255,255,0.14)'; ctx.fillRect(P, H - 140, W - P * 2, 2);
    ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.font = font(700, 30);
    ctx.fillText('خطوة صغيرة كل يوم.. تفرق وايد 💪', X, H - 112);
    ctx.textAlign = 'left'; ctx.direction = 'ltr'; ctx.fillStyle = accent; ctx.font = font(700, 26);
    ctx.fillText('adat-academy.github.io', P, H - 108);
    return canvas;
}

// صورة الشهادة: كل شي بالنص، وشعار الموقع فوق
export async function drawCert({ name, line, date }) {
    const W = 1080, H = 1350, canvas = document.createElement('canvas'), ctx = canvas.getContext('2d');
    canvas.width = W; canvas.height = H;
    try { await Promise.all(['900 60px Tajawal', '700 40px Tajawal'].map((f) => document.fonts.load(f))); } catch (e) { /* نكمل بالخط الافتراضي */ }
    const logo = await new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = 'icon-512.png'; });
    const g = ctx.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#2E1065'); g.addColorStop(1, '#5B21B6');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    const box = (m, w, col) => { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(m, m, W - m * 2, H - m * 2, 44) : ctx.rect(m, m, W - m * 2, H - m * 2); ctx.stroke(); };
    box(40, 5, '#FCD34D'); box(60, 2, 'rgba(252,211,77,.45)');
    const C = W / 2, R = 125, cy = 245;
    if (logo) { ctx.save(); ctx.beginPath(); ctx.arc(C, cy, R, 0, 7); ctx.clip(); ctx.drawImage(logo, C - R, cy - R, R * 2, R * 2); ctx.restore(); }
    ctx.strokeStyle = '#FCD34D'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(C, cy, R + 3, 0, 7); ctx.stroke();
    ctx.direction = 'rtl'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const put = (t, y, w, s, col, max = 860) => { let z = s; ctx.font = `${w} ${z}px Tajawal, Tahoma, sans-serif`; while (z > 30 && ctx.measureText(t).width > max) { z -= 2; ctx.font = `${w} ${z}px Tajawal, Tahoma, sans-serif`; } ctx.fillStyle = col; ctx.fillText(t, C, y); };
    put('شهادة إتمام', 480, 900, 96, '#fff');
    put('أكاديمية العادات تعطي هالشهادة حق', 600, 700, 40, '#FDE68A');
    if (name) put(name, 720, 900, 88, '#fff');
    ctx.fillStyle = '#FCD34D'; ctx.fillRect(C - 260, 795, 520, 4);
    put('على إتمام دورة أكاديمية العادات كاملة', 875, 700, 44, '#FDE68A');
    if (line) put(`«${line}»`, 1000, 900, 52, '#fff');
    put(date, 1140, 700, 36, 'rgba(255,255,255,.85)');
    put('adat-academy.github.io', 1215, 700, 32, '#FCD34D');
    return canvas;
}

export const ShareCard = ({ draw, shareText = 'هذي خطتي من أكاديمية العادات 💪 adat-academy.github.io', note = 'نزلها ستوري أو دزها بالواتساب عشان تلزم نفسك جدام ربعك 😉', title, subtitle, lines, theme = 'indigo', fileName = 'habits-card', label = 'صوّر بطاقتي وشاركها 📸', className = '', disabled = false, disabledHint = '' }) => {
    const [open, setOpen] = useState(false);
    const [url, setUrl] = useState('');
    const [busy, setBusy] = useState(false);
    const [msg, setMsg] = useState('');
    const blobRef = useRef(null);

    const make = async () => {
        setBusy(true); setMsg('');
        try {
            const canvas = draw ? await draw() : await drawCard({ title, subtitle, lines, theme });
            const blob = await new Promise((res) => canvas.toBlob(res, 'image/png'));
            blobRef.current = blob;
            if (url) URL.revokeObjectURL(url);
            setUrl(URL.createObjectURL(blob));
            setOpen(true);
        } catch (e) { setMsg('ما قدرنا نسوي الصورة، جرب مرة ثانية.'); }
        setBusy(false);
    };

    const download = () => {
        const a = document.createElement('a');
        a.href = url; a.download = `${fileName}.png`;
        document.body.appendChild(a); a.click(); a.remove();
        setMsg('تم الحفظ ✅');
    };

    const share = async () => {
        try {
            const file = new File([blobRef.current], `${fileName}.png`, { type: 'image/png' });
            if (navigator.canShare && navigator.canShare({ files: [file] })) {
                await navigator.share({ files: [file], title: 'أكاديمية العادات', text: shareText });
            } else { download(); }
        } catch (e) { if (e && e.name !== 'AbortError') download(); }
    };

    const canNativeShare = typeof navigator !== 'undefined' && !!navigator.share;

    return (
        <>
            <div className="text-center">
                <button
                    type="button"
                    onClick={make}
                    disabled={busy || disabled}
                    className={`inline-flex items-center justify-center gap-3 bg-white text-slate-900 px-8 py-4 rounded-full font-black text-lg shadow-[0_0_40px_rgba(255,255,255,0.35)] hover:scale-105 transition-transform w-full md:w-auto border-4 border-white/60 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 ${className}`}
                >
                    {busy ? <i className="fa-solid fa-spinner fa-spin text-xl" aria-hidden="true"></i> : <i className="fa-solid fa-camera text-xl" aria-hidden="true"></i>}
                    {busy ? 'لحظة.. قاعدين نسويها' : label}
                </button>
                {disabled && disabledHint && <p className="mt-3 text-sm font-bold opacity-80">{disabledHint}</p>}
                {msg && !open && <p className="mt-3 text-sm font-bold">{msg}</p>}
            </div>
            {open && (
                <div className="fixed inset-0 z-[10000] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label="بطاقتك" onClick={() => setOpen(false)}>
                    <div className="bg-slate-900 border border-slate-700 rounded-3xl p-4 md:p-6 w-full max-w-md max-h-[92vh] overflow-y-auto text-center" onClick={(e) => e.stopPropagation()}>
                        <img src={url} alt="بطاقتك" className="w-full rounded-2xl shadow-2xl mb-4" />
                        <div className="flex flex-col sm:flex-row gap-3">
                            {canNativeShare && (
                                <button type="button" onClick={share} className="flex-1 bg-emerald-500 hover:bg-emerald-400 text-white font-black py-3 rounded-xl flex items-center justify-center gap-2">
                                    <i className="fa-solid fa-share-nodes" aria-hidden="true"></i> شاركها
                                </button>
                            )}
                            <button type="button" onClick={download} className="flex-1 bg-white hover:bg-slate-100 text-slate-900 font-black py-3 rounded-xl flex items-center justify-center gap-2">
                                <i className="fa-solid fa-download" aria-hidden="true"></i> حمّل الصورة
                            </button>
                            <button type="button" onClick={() => setOpen(false)} className="sm:w-auto px-5 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold py-3 rounded-xl">سكّر</button>
                        </div>
                        {msg && <p className="mt-3 text-emerald-300 text-sm font-bold">{msg}</p>}
                        <p className="mt-3 text-slate-500 text-xs font-medium">{note}</p>
                    </div>
                </div>
            )}
        </>
    );
};

// ================= الاختبار القصير =================
// ترتيب ثابت للخيارات لكل سؤال (عشان الجواب الصح ما يكون دايماً بنفس المكان)
// seed بالسؤال: إذا تغير نصه، يثبت ترتيب الأجوبة القديم
export const shuffleOrder = (n, seedText) => {
    let h = 2166136261;
    for (let k = 0; k < seedText.length; k++) { h ^= seedText.charCodeAt(k); h = Math.imul(h, 16777619) >>> 0; }
    const arr = Array.from({ length: n }, (_, k) => k);
    for (let k = n - 1; k > 0; k--) { h = Math.imul(h ^ (h >>> 15), 2246822519) >>> 0; const r = h % (k + 1); [arr[k], arr[r]] = [arr[r], arr[k]]; }
    return arr;
};
export const Quiz = ({ questions, answers, setAnswers, extra = {}, setExtra = () => {}, steps = [], onReview, dark = false }) => {
    // answers[i] = أول جواب (هو اللي ينحسب بالنتيجة والمراجعة). extra[i] = { second, reveal }
    const answeredCount = Object.keys(answers).length;
    const score = questions.reduce((s, q, i) => s + (answers[i] === q.answer ? 1 : 0), 0);
    const finished = answeredCount === questions.length;
    const card = dark ? 'bg-slate-900 border-slate-700' : 'bg-white border-slate-200';
    const qText = dark ? 'text-white' : 'text-slate-800';
    const optBase = dark ? 'bg-slate-800 border-slate-700 text-slate-200 hover:border-violet-400' : 'bg-slate-50 border-slate-200 text-slate-700 hover:border-violet-400 hover:bg-violet-50';
    const setX = (i, v) => setExtra({ ...extra, [i]: { ...(extra[i] || {}), ...v } });
    const stepTitle = (n) => { const m = steps.find((x) => x.id === n); return m ? m.title : ''; };

    return (
        <div className="space-y-5">
            <div className={`flex items-center justify-between gap-3 p-4 rounded-2xl border ${card}`}>
                <span className={`font-bold text-sm md:text-base ${dark ? 'text-slate-300' : 'text-slate-600'}`}>جاوبت {answeredCount} من {questions.length}</span>
                <div className={`flex-1 h-2 rounded-full overflow-hidden ${dark ? 'bg-slate-800' : 'bg-slate-100'}`}>
                    <div className="h-full bg-gradient-to-l from-violet-500 to-emerald-500 transition-all duration-500" style={{ width: `${(answeredCount / questions.length) * 100}%` }}></div>
                </div>
                <span className={`font-black text-sm md:text-base ${dark ? 'text-violet-300' : 'text-violet-700'}`}>النتيجة: {score}</span>
            </div>

            {questions.map((q, i) => {
                const first = answers[i];
                const x = extra[i] || {};
                const answered = first !== undefined;
                const firstRight = first === q.answer;
                const retrying = answered && !firstRight && x.retry && x.second === undefined && !x.reveal;
                const secondDone = x.second !== undefined;
                const closed = answered && (firstRight || x.reveal || (secondDone));
                const showCorrect = answered && (firstRight || x.reveal || secondDone);
                const wrongPicks = [first, x.second].filter((v) => v !== undefined && v !== q.answer);
                const last = secondDone ? x.second : first;
                const order = shuffleOrder(q.options.length, q.seed || q.q);
                const locked = answered && !retrying;
                return (
                    <div key={i} id={`q-${i}`} className={`p-5 md:p-6 rounded-2xl border-2 scroll-mt-24 ${card}`}>
                        <p className={`font-black text-base md:text-lg mb-4 leading-relaxed ${qText}`}><span className={`ml-1 ${dark ? 'text-violet-300' : 'text-violet-700'}`}>{i + 1}.</span> {q.q}</p>
                        <div className="grid gap-2">
                            {order.map((j, pos) => {
                                const isRight = j === q.answer;
                                const isWrongPick = wrongPicks.includes(j);
                                let cls = optBase;
                                if (showCorrect && isRight) cls = 'bg-emerald-50 border-emerald-500 text-emerald-800';
                                else if (isWrongPick) cls = 'bg-rose-50 border-rose-500 text-rose-800';
                                else if (locked) cls = `${optBase} opacity-60`;
                                const disabled = locked || isWrongPick;
                                return (
                                    <button
                                        key={j}
                                        type="button"
                                        disabled={disabled}
                                        onClick={() => (retrying ? setX(i, { second: j }) : setAnswers({ ...answers, [i]: j }))}
                                        className={`text-right p-3 md:p-4 rounded-xl border-2 font-bold text-sm md:text-base transition-all flex items-center gap-3 ${cls} ${disabled ? 'cursor-default' : ''}`}
                                    >
                                        <span className="w-7 h-7 rounded-full border-2 border-current flex items-center justify-center shrink-0 text-xs">
                                            {showCorrect && isRight ? <i className="fa-solid fa-check" aria-hidden="true"></i> : isWrongPick ? <i className="fa-solid fa-xmark" aria-hidden="true"></i> : ['أ', 'ب', 'ج', 'د'][pos]}
                                        </span>
                                        <span className="flex-1">{q.options[j]}</span>
                                    </button>
                                );
                            })}
                        </div>

                        {answered && firstRight && (
                            <div className={`mt-4 p-4 rounded-xl text-sm md:text-base font-medium leading-relaxed animate-in bg-emerald-500/10 ${dark ? 'text-slate-200' : 'text-emerald-800'}`}>
                                <strong>كفو! صح ✅ </strong>{q.explain}
                            </div>
                        )}

                        {answered && !firstRight && (
                            <div className="mt-4 space-y-3 animate-in" role="status">
                                {wrongPicks.map((w, k) => (
                                    <div key={k} className={`p-4 rounded-xl text-sm md:text-base leading-relaxed border-r-4 border-rose-500 ${dark ? 'bg-rose-500/10 text-slate-200' : 'bg-rose-50 text-rose-900'}`}>
                                        <p className="font-black mb-1"><i className="fa-solid fa-circle-xmark ml-1" aria-hidden="true"></i> ليش «{q.options[w]}» غلط؟</p>
                                        <p className="font-medium">{(q.why && q.why[w]) || 'هالجواب مو مثل اللي بالدرس.'}</p>
                                    </div>
                                ))}

                                {secondDone && x.second === q.answer && (
                                    <div className={`p-4 rounded-xl text-sm md:text-base font-medium leading-relaxed bg-emerald-500/10 ${dark ? 'text-slate-200' : 'text-emerald-800'}`}>
                                        <strong>زين! هالمرة صح ✅ </strong>{q.explain}
                                        <span className="block mt-1 text-xs opacity-75">(النتيجة تنحسب على أول جواب، بس الحين ثبتت المعلومة 👌)</span>
                                    </div>
                                )}
                                {showCorrect && !(secondDone && x.second === q.answer) && (
                                    <div className={`p-4 rounded-xl text-sm md:text-base font-medium leading-relaxed bg-emerald-500/10 ${dark ? 'text-slate-200' : 'text-emerald-800'}`}>
                                        <strong>الجواب الصح: «{q.options[q.answer]}» ✅ </strong>{q.explain}
                                    </div>
                                )}

                                <div className="flex flex-wrap gap-2">
                                    {q.step && onReview && (
                                        <button type="button" onClick={() => onReview(q.step, i)} className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-sm border-2 ${dark ? 'border-amber-500/50 text-amber-300 hover:bg-amber-500/10' : 'border-violet-200 text-violet-700 bg-violet-50 hover:bg-violet-100'}`}>
                                            <i className="fa-solid fa-book-open" aria-hidden="true"></i> راجع الدرس: {stepTitle(q.step) || `الخطوة ${q.step}`}
                                        </button>
                                    )}
                                    {!closed && !retrying && (
                                        <button type="button" onClick={() => setX(i, { retry: true })} className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-sm ${dark ? 'bg-slate-800 text-slate-200 hover:bg-slate-700' : 'bg-slate-900 text-white hover:bg-violet-600'}`}>
                                            <i className="fa-solid fa-rotate-right" aria-hidden="true"></i> جرّب مرة ثانية
                                        </button>
                                    )}
                                    {!closed && (
                                        <button type="button" onClick={() => setX(i, { reveal: true, retry: false })} className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-sm ${dark ? 'text-slate-400 hover:text-white' : 'text-slate-500 hover:text-slate-800'}`}>
                                            <i className="fa-solid fa-eye" aria-hidden="true"></i> اعرض الجواب
                                        </button>
                                    )}
                                </div>
                                {retrying && <p className={`text-sm font-bold ${dark ? 'text-amber-300' : 'text-violet-700'}`}>👆 اختار جواب ثاني من فوق</p>}
                            </div>
                        )}
                    </div>
                );
            })}

            {finished && (
                <div className="bg-gradient-to-l from-violet-800 to-violet-600 text-white p-6 md:p-8 rounded-3xl text-center shadow-xl zoom-in-95">
                    <div className="text-5xl mb-3">{score === questions.length ? '🏆' : score >= questions.length - 1 ? '🔥' : '💪'}</div>
                    <h4 className="text-2xl font-black mb-2">يبت {score} من {questions.length}!</h4>
                    <p className="text-violet-100 font-medium mb-5">{score === questions.length ? 'فل مارك! فاهم الدرس عدل.' : score >= questions.length - 1 ? 'مستوى حلو، باقي لك شعرة.' : 'عادي، راجع الخطوات اللي غلطت فيها من أزرار «راجع الدرس» وجرّب مرة ثانية.'}</p>
                    <button type="button" onClick={() => { setAnswers({}); setExtra({}); }} className="bg-white/15 hover:bg-white/25 border border-white/30 px-5 py-2 rounded-full font-bold">
                        <i className="fa-solid fa-rotate-right ml-2" aria-hidden="true"></i> جاوبه مرة ثانية
                    </button>
                </div>
            )}
        </div>
    );
};

// ================= شاشة المبروك والانتقال =================
// ================= لحظة انفتاح عاداتي (بعد القانون الأول) =================
const S0 = (v) => (typeof v === 'string' ? v.trim() : '');
// الوقت اللي كتبه بكلامه ("5 العصر"، "9 ونص بالليل") نحوله لساعة. وإذا ما نعرف الصبح ولا بالليل، نرجع فاضي وما نخمن
export const clockOf = (text) => {
    const t = S0(text).replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)), m = t.match(/(\d{1,2})(?:\s*[:.٫]\s*(\d{2}))?/);
    if (!m) return '';
    let h = Number(m[1]), mm = m[2] ? Number(m[2]) : /إلا ربع|الا ربع/.test(t) ? -15 : /ونص/.test(t) ? 30 : /وربع/.test(t) ? 15 : /وثلث/.test(t) ? 20 : 0;
    if (h > 23 || mm > 59) return '';
    if (h <= 12) {
        const am = /صبح|صباح|فجر|ضحى|(^|[\s\d])ص($|\s)|am/i.test(t), pm = /ظهر|عصر|مغرب|عشا|مسا|(^|[\s\d])م($|\s)|pm/i.test(t), night = /ليل/.test(t);
        if (am) h %= 12; else if (/ظهر/.test(t) && h >= 10 && h < 12) h += 0; else if (pm) h = (h % 12) + 12; else if (night) h = h === 12 ? 0 : h < 5 ? h : h + 12;
        else if (h) return '';
    }
    const x = (h * 60 + mm + 1440) % 1440;
    return `${String(Math.floor(x / 60)).padStart(2, '0')}:${String(x % 60).padStart(2, '0')}`;
};
// «9 بالليل» تصير «الساعة 9 بالليل»، و«بعد المغرب» تتم مثل ما هي
export const atTime = (t) => { const x = S0(t); return /^[0-9٠-٩]/.test(x) ? `الساعة ${x}` : x; };
// «في» قبل المكان، إلا إذا الزاير كاتب معاه كلمته: بالفراش، على القنفة، عند الباب، بغرفتي. و«بيتنا» تصير «في بيتنا»
export const inPlace = (v) => { const x = S0(v); return !x || /^(?:بال|عند|(?:في|على|يمّ?|داخل|برا)(?=\s|$)|ب(?:غرف|بيت|دار|فراش|سيار|مكتب|صال|حوش))/.test(x) ? x : `في ${x}`; };
export const firstHabitDraft = () => {
    const it = store.get('first-law:intention', {}) || {}, st = store.get('first-law:stacking', {}) || {};
    const name = S0(st.newAction) || S0(it.action);
    if (!name) return null;
    return { name, place: S0(it.location), stack: S0(st.current) ? `بعد ما ${S0(st.current)}` : '', when: S0(it.time), time: clockOf(it.time) };
};
const UnlockHabits = ({ next, onClose }) => {
    const d = firstHabitDraft();
    useEffect(() => { burst(['#fbbf24', '#8b5cf6', '#c4b5fd', '#6d28d9']); }, []);
    return (
        <div className="fixed inset-0 z-[10000] bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-labelledby="unlock-title">
            <div className="bg-white text-slate-900 rounded-[2rem] p-6 md:p-8 max-w-md w-full text-center zoom-in-95">
                <div className="w-[72px] h-[72px] mx-auto rounded-full bg-violet-700 text-white flex items-center justify-center text-3xl mb-4" aria-hidden="true"><i className="fa-solid fa-check"></i></div>
                <p className="text-sm font-black text-amber-700 mb-1">خلصت القانون الأول</p>
                <h2 id="unlock-title" className="text-3xl font-black mb-3">عادتك جاهزة!</h2>
                <p className="text-slate-600 font-medium leading-relaxed mb-5">{d ? 'عادتك من خطتك تنطرك هناك، ضيفها بضغطة وسجل أول يوم.' : 'الحين تقدر تحط عاداتك وتسجلها كل يوم.'}</p>
                {d && (
                    <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 text-right mb-5">
                        <p className="font-black text-lg">{d.name}</p>
                        {(d.when || d.place) && <p className="text-sm font-bold text-slate-600">{[d.when, d.place].filter(Boolean).join(' · ')}</p>}
                        {d.stack && <p className="text-sm font-bold text-violet-700">اللصقة: {d.stack}</p>}
                    </div>
                )}
                <a href="my-habits.html#tab=today" className="w-full min-h-[56px] bg-violet-700 hover:bg-violet-800 text-white font-black rounded-2xl flex items-center justify-center gap-2 text-lg">روح لعاداتي <i className="fa-solid fa-chevron-left text-xs" aria-hidden="true"></i></a>
                {next && <a href={next.href} className="mt-2 min-h-[48px] text-violet-700 font-black flex items-center justify-center gap-2">بعدين، ودني {next.label.replace(/^ال/, 'لل')} <i className="fa-solid fa-chevron-left text-xs" aria-hidden="true"></i></a>}
                <button type="button" onClick={onClose} className="min-h-[44px] text-slate-500 font-bold text-sm">خلني أراجع الدرس</button>
            </div>
        </div>
    );
};

// شعار يتكوّن جدامك: الدائرة، النقاط، الماسات، بعدها الصورة الأصلية
const LOGO_SVG = `<svg class="mk" viewBox="205 230 1520 1520" xmlns="http://www.w3.org/2000/svg"><defs><radialGradient id="celbg" cx="50%" cy="42%" r="60%"><stop offset="0" stop-color="#5B2AA8"/><stop offset=".6" stop-color="#3B1479"/><stop offset="1" stop-color="#22094F"/></radialGradient><clipPath id="celcc"><circle cx="965" cy="990" r="760"/></clipPath></defs><g clip-path="url(#celcc)"><circle cx="965" cy="990" r="760" fill="url(#celbg)"/><circle class="dot" style="--k:0;--o:0.55" cx="833.5" cy="1455.7" r="4.5" fill="#FFFFFF" /><circle class="dot" style="--k:1;--o:0.57" cx="789.8" cy="1441.8" r="5.0" fill="#FFFFFF" /><circle class="dot" style="--k:2;--o:0.58" cx="747.5" cy="1424.1" r="5.4" fill="#FFFFFF" /><circle class="dot" style="--k:3;--o:0.60" cx="707.0" cy="1402.6" r="5.9" fill="#FFFFFF" /><circle class="dot" style="--k:4;--o:0.61" cx="668.6" cy="1377.6" r="6.4" fill="#FFFFFF" /><circle class="dot" style="--k:5;--o:0.63" cx="632.6" cy="1349.2" r="6.8" fill="#FFFFFF" /><circle class="dot" style="--k:6;--o:0.64" cx="599.4" cy="1317.7" r="7.3" fill="#FFFFFF" /><circle class="dot" style="--k:7;--o:0.66" cx="569.1" cy="1283.3" r="7.8" fill="#FFFFFF" /><circle class="dot" style="--k:8;--o:0.67" cx="542.0" cy="1246.3" r="8.2" fill="#FFFFFF" /><circle class="dot" style="--k:9;--o:0.69" cx="518.3" cy="1207.0" r="8.7" fill="#FFFFFF" /><circle class="dot" style="--k:10;--o:0.71" cx="498.3" cy="1165.7" r="9.2" fill="#FFFFFF" /><circle class="dot" style="--k:11;--o:0.72" cx="482.1" cy="1122.9" r="9.6" fill="#FFFFFF" /><circle class="dot" style="--k:12;--o:0.74" cx="469.9" cy="1078.7" r="10.1" fill="#FFFFFF" /><circle class="dot" style="--k:13;--o:0.75" cx="461.7" cy="1033.6" r="10.6" fill="#FFFFFF" /><circle class="dot" style="--k:14;--o:0.77" cx="457.5" cy="987.9" r="11.0" fill="#FFFFFF" /><circle class="dot" style="--k:15;--o:0.78" cx="457.5" cy="942.1" r="11.5" fill="#FFFFFF" /><circle class="dot" style="--k:16;--o:0.80" cx="461.7" cy="896.4" r="11.9" fill="#FFFFFF" /><circle class="dot" style="--k:17;--o:0.81" cx="469.9" cy="851.3" r="12.4" fill="#FFFFFF" /><circle class="dot" style="--k:18;--o:0.83" cx="482.1" cy="807.1" r="12.9" fill="#FFFFFF" /><circle class="dot" style="--k:19;--o:0.84" cx="498.3" cy="764.3" r="13.3" fill="#FFFFFF" /><circle class="dot" style="--k:20;--o:0.86" cx="518.3" cy="723.0" r="13.8" fill="#FFFFFF" /><circle class="dot" style="--k:21;--o:0.88" cx="542.0" cy="683.7" r="14.3" fill="#FFFFFF" /><circle class="dot" style="--k:22;--o:0.89" cx="569.1" cy="646.7" r="14.7" fill="#FFFFFF" /><circle class="dot" style="--k:23;--o:0.91" cx="599.4" cy="612.3" r="15.2" fill="#FFFFFF" /><circle class="dot" style="--k:24;--o:0.92" cx="632.6" cy="580.8" r="15.7" fill="#FFFFFF" /><circle class="dot" style="--k:25;--o:0.94" cx="668.6" cy="552.4" r="16.1" fill="#FFFFFF" /><circle class="dot" style="--k:26;--o:0.95" cx="707.0" cy="527.4" r="16.6" fill="#FFFFFF" /><circle class="dot" style="--k:27;--o:0.97" cx="747.5" cy="505.9" r="17.1" fill="#FFFFFF" /><circle class="dot" style="--k:28;--o:0.98" cx="789.8" cy="488.2" r="17.5" fill="#FFFFFF" /><circle class="dot" style="--k:29;--o:1.00" cx="833.5" cy="474.3" r="18.0" fill="#FFFFFF" /><circle class="dot" style="--k:0;--o:0.55" cx="1096.5" cy="474.3" r="4.5" fill="#FFFFFF" /><circle class="dot" style="--k:1;--o:0.57" cx="1140.2" cy="488.2" r="5.0" fill="#FFFFFF" /><circle class="dot" style="--k:2;--o:0.58" cx="1182.5" cy="505.9" r="5.4" fill="#FFFFFF" /><circle class="dot" style="--k:3;--o:0.60" cx="1223.0" cy="527.4" r="5.9" fill="#FFFFFF" /><circle class="dot" style="--k:4;--o:0.61" cx="1261.4" cy="552.4" r="6.4" fill="#FFFFFF" /><circle class="dot" style="--k:5;--o:0.63" cx="1297.4" cy="580.8" r="6.8" fill="#FFFFFF" /><circle class="dot" style="--k:6;--o:0.64" cx="1330.6" cy="612.3" r="7.3" fill="#FFFFFF" /><circle class="dot" style="--k:7;--o:0.66" cx="1360.9" cy="646.7" r="7.8" fill="#FFFFFF" /><circle class="dot" style="--k:8;--o:0.67" cx="1388.0" cy="683.7" r="8.2" fill="#FFFFFF" /><circle class="dot" style="--k:9;--o:0.69" cx="1411.7" cy="723.0" r="8.7" fill="#FFFFFF" /><circle class="dot" style="--k:10;--o:0.71" cx="1431.7" cy="764.3" r="9.2" fill="#FFFFFF" /><circle class="dot" style="--k:11;--o:0.72" cx="1447.9" cy="807.1" r="9.6" fill="#FFFFFF" /><circle class="dot" style="--k:12;--o:0.74" cx="1460.1" cy="851.3" r="10.1" fill="#FFFFFF" /><circle class="dot" style="--k:13;--o:0.75" cx="1468.3" cy="896.4" r="10.6" fill="#FFFFFF" /><circle class="dot" style="--k:14;--o:0.77" cx="1472.5" cy="942.1" r="11.0" fill="#FFFFFF" /><circle class="dot" style="--k:15;--o:0.78" cx="1472.5" cy="987.9" r="11.5" fill="#FFFFFF" /><circle class="dot" style="--k:16;--o:0.80" cx="1468.3" cy="1033.6" r="11.9" fill="#FFFFFF" /><circle class="dot" style="--k:17;--o:0.81" cx="1460.1" cy="1078.7" r="12.4" fill="#FFFFFF" /><circle class="dot" style="--k:18;--o:0.83" cx="1447.9" cy="1122.9" r="12.9" fill="#FFFFFF" /><circle class="dot" style="--k:19;--o:0.84" cx="1431.7" cy="1165.7" r="13.3" fill="#FFFFFF" /><circle class="dot" style="--k:20;--o:0.86" cx="1411.7" cy="1207.0" r="13.8" fill="#FFFFFF" /><circle class="dot" style="--k:21;--o:0.88" cx="1388.0" cy="1246.3" r="14.3" fill="#FFFFFF" /><circle class="dot" style="--k:22;--o:0.89" cx="1360.9" cy="1283.3" r="14.7" fill="#FFFFFF" /><circle class="dot" style="--k:23;--o:0.91" cx="1330.6" cy="1317.7" r="15.2" fill="#FFFFFF" /><circle class="dot" style="--k:24;--o:0.92" cx="1297.4" cy="1349.2" r="15.7" fill="#FFFFFF" /><circle class="dot" style="--k:25;--o:0.94" cx="1261.4" cy="1377.6" r="16.1" fill="#FFFFFF" /><circle class="dot" style="--k:26;--o:0.95" cx="1223.0" cy="1402.6" r="16.6" fill="#FFFFFF" /><circle class="dot" style="--k:27;--o:0.97" cx="1182.5" cy="1424.1" r="17.1" fill="#FFFFFF" /><circle class="dot" style="--k:28;--o:0.98" cx="1140.2" cy="1441.8" r="17.5" fill="#FFFFFF" /><circle class="dot" style="--k:29;--o:1.00" cx="1096.5" cy="1455.7" r="18.0" fill="#FFFFFF" /><path class="fl" style="--fo:.10" d="M965 605 L1312 1075 L965 1550 L620 1075 Z" fill="#FFFFFF" /><path class="ol" pathLength="1" style="--k:0" d="M965 605 L1312 1075 L965 1550 L620 1075 Z" fill="none" stroke="#FFFFFF" stroke-width="9" stroke-linejoin="round" opacity=".55"/><path class="ol" pathLength="1" style="--k:1" d="M965 640 L1282 1075 L965 1510 L650 1075 Z" fill="none" stroke="#FFFFFF" stroke-width="6" stroke-linejoin="round" opacity=".35"/><path class="ol" pathLength="1" style="--k:2" d="M965 530 L1295 980 L965 1430 L635 980 Z" fill="none" stroke="#FFFFFF" stroke-width="9" stroke-linejoin="round" opacity=".85"/><path class="fl" style="--fo:.35" d="M965 1150 L1145 970 L1145 1000 L965 1245 L785 1000 L785 970 Z" fill="#FFFFFF" /><path class="ol" pathLength="1" style="--k:3" d="M965 690 L1195 1000 L965 1315 L735 1000 Z" fill="none" stroke="#FFFFFF" stroke-width="26" stroke-linejoin="round"/><path class="core" d="M965 755 L1068 893 L965 1030 L862 893 Z" fill="#FFFFFF" stroke="#FFFFFF" stroke-width="14" stroke-linejoin="round"/></g></svg>`;
const COURSE = ['index', 'first-law', 'second-law', 'third-law', 'fourth-law', 'advanced-tactics'];
const CEL_LINE = {
    'index': 'فهمت ليش العادات الصغيرة تفرق. الحين نبدأ نبني عادتك.',
    'first-law': 'صرت تشوف عاداتك بوضوح، وهذي أول خطوة للتغيير.',
    'second-law': 'عرفت شلون تخلي العادة شي تشتاق له.',
    'third-law': 'تعلمت شلون تصغّر الخطوة لين تصير سهلة.',
    'fourth-law': 'عرفت شلون تخلي العادة ممتعة عشان ترجع لها.',
    'advanced-tactics': 'عرفت شلون تستمر على عادتك وتضبطها كل فترة.',
};
export const CelLogo = ({ size }) => (
    <div className="cel-logo" style={{ width: size, height: size }} aria-hidden="true">
        <svg className="cel-rings" viewBox="0 0 100 100"><circle className="r1" cx="50" cy="50" r="40" /><circle className="r2" cx="50" cy="50" r="49" /></svg>
        <div className="cel-flash"></div>
        <div className="cel-mk" dangerouslySetInnerHTML={{ __html: LOGO_SVG }}></div>
        <img className="cel-real" src="logo.webp" alt="" />
        <div className="cel-shine"></div>
    </div>
);
const Gems = ({ n, size }) => (
    <div className="cel-gems" aria-hidden="true">{COURSE.map((p, i) => (
        <svg key={p} width={size} height={Math.round(size * 1.3)} viewBox="0 0 30 39" className={i < n - 1 ? 'on' : i === n - 1 ? 'on now' : ''} style={{ '--g': i }}><path d="M15 2 L28 19.5 L15 37 L2 19.5 Z" /></svg>
    ))}</div>
);

const Celebration = ({ page, title, next, score, total, onClose, onReview }) => {
    const doneN = COURSE.filter((p) => p === page || store.get(`done:${p}`, false)).length;
    const final = doneN === COURSE.length;
    const low = !final && total > 0 && score / total < 0.6;
    const [fill, setFill] = useState(false);
    useEffect(() => {
        const T = final ? 1 : 0.5;
        const a = setTimeout(() => setFill(true), T * 2300);
        const b = setTimeout(() => {
            try { confetti({ particleCount: final ? 70 : 28, spread: 70, startVelocity: 28, scalar: 0.8, shapes: ['star'], origin: { y: final ? 0.32 : 0.28 }, zIndex: 10001, colors: ['#FFFFFF', '#FCD34D', '#C4B5FD'] }); } catch (e) { /* ignore */ }
        }, T * 2100);
        return () => { clearTimeout(a); clearTimeout(b); };
    }, []);
    const C = 251.3;

    if (final) return (
        <div className={`cel cel-full`} role="dialog" aria-modal="true" aria-labelledby="celebration-title">
            <CelLogo size="min(220px, 52vw)" />
            <p className="cel-ey cel-ln" style={{ '--d': 0 }}>مبارك عليك</p>
            <h2 id="celebration-title" className="cel-tt cel-ln" style={{ '--d': 1, fontSize: 36 }}>خلصت الدورة<br />كاملة</h2>
            <p className="cel-sb cel-ln" style={{ '--d': 2 }}>اكتملت الماسة. والحين كمّل على عاداتك كل يوم.</p>
            <div className="cel-ln" style={{ '--d': 3, marginTop: 18 }}><Gems n={fill ? 6 : 5} size={22} /></div>
            <p className="cel-mt cel-ln" style={{ '--d': 3 }}>خلصت 6 من 6 دروس</p>
            <div className="cel-ln cel-acts" style={{ '--d': 5 }}>
                <a href="my-habits.html#tab=plan" className="cel-btn">استلم شهادتك <i className="fa-solid fa-arrow-left" aria-hidden="true"></i></a>
                <a href="my-habits.html#tab=today" className="cel-ghost">روح لعاداتي <i className="fa-solid fa-chevron-left text-xs" aria-hidden="true"></i></a>
                <button type="button" onClick={onClose} className="cel-ghost cel-small">خلني أراجع الدرس</button>
            </div>
        </div>
    );

    return (
        <div className="cel cel-ov" role="dialog" aria-modal="true" aria-labelledby="celebration-title">
            <div className="cel-card">
                <CelLogo size={110} />
                <p className="cel-ey cel-ln" style={{ '--d': 0 }}>{low ? 'خطوة لجدّام' : 'مبارك عليك'}</p>
                <h2 id="celebration-title" className="cel-tt cel-ln" style={{ '--d': 1 }}>خلصت {title}</h2>
                <p className="cel-sb cel-ln" style={{ '--d': 2 }}>{low ? 'فيه كم سؤال فاتك. راجعهم دقيقة عشان تثبت المعلومة، وبعدها كمّل.' : (CEL_LINE[page] || 'انضافت طبقة يديدة للماسة.')}</p>
                <div className="cel-row cel-ln" style={{ '--d': 3 }}>
                    {total > 0 && (
                        <div className="cel-ring" aria-label={`نتيجتك ${score} من ${total}`}>
                            <svg width="80" height="80" viewBox="0 0 100 100"><circle cx="50" cy="50" r="40" className="bg" /><circle cx="50" cy="50" r="40" className="fg" style={{ strokeDasharray: `${fill ? C * (score / total) : 0} ${C}` }} /></svg>
                            <span dir="ltr">{score}/{total}</span>
                        </div>
                    )}
                    <div style={{ textAlign: 'right' }}>
                        {total > 0 && <p className="cel-lbl">نتيجتك بالاختبار</p>}
                        <p className="cel-mt" style={{ marginTop: 4 }}>خلصت {doneN} من {COURSE.length} دروس</p>
                        <div style={{ marginTop: 8 }}><Gems n={fill ? doneN : doneN - 1} size={18} /></div>
                    </div>
                </div>
                {next && <><div className="cel-hr cel-ln" style={{ '--d': 4 }}></div><p className="cel-nx cel-ln" style={{ '--d': 4 }}>الدرس الياي: <b>{next.label}</b></p></>}
                <div className="cel-ln cel-acts" style={{ '--d': 5 }}>
                    {low ? (<>
                        <button type="button" onClick={onReview} className="cel-btn">راجع الأسئلة اللي فاتتك</button>
                        {next && <a href={next.href} className="cel-ghost cel-white">يلا نكمل للدرس الياي <i className="fa-solid fa-arrow-left" aria-hidden="true"></i></a>}
                    </>) : (<>
                        {next ? <a href={next.href} className="cel-btn">يلا نكمل <i className="fa-solid fa-arrow-left" aria-hidden="true"></i></a> : <button type="button" onClick={onClose} className="cel-btn">تمام</button>}
                        <button type="button" onClick={onClose} className="cel-ghost">خلني أراجع الدرس</button>
                    </>)}
                </div>
            </div>
        </div>
    );
};

// ================= هيكل الدرس (الخطوات + التنقل) =================
const StepsSheet = ({ name, open, onClose, all, current, visited, stepWord, badge, onPick, dark, tldr = [], mins }) => {
    const ref = useRef(null);
    const [shown, setShown] = useState(false);
    useEffect(() => {
        const d = ref.current; if (!d) return;
        if (open && !d.open) { d.showModal(); requestAnimationFrame(() => setShown(true)); }
        if (!open && d.open) { setShown(false); const t = setTimeout(() => d.close(), 200); return () => clearTimeout(t); }
        return undefined;
    }, [open]);
    useEffect(() => {
        if (!open || !ref.current) return;
        const el = ref.current.querySelector('[aria-current="step"]');
        if (el && el.scrollIntoView) el.scrollIntoView({ block: 'center' });
    }, [open, shown]);
    const doneN = visited.filter((v) => v !== current).length;
    return (
        <dialog ref={ref} className={`nsheet${shown ? ' in' : ''}${dark ? ' ns-dark' : ''}`} dir="rtl" aria-labelledby="steps-t"
            onCancel={(e) => { e.preventDefault(); onClose(); }} onClick={(e) => { if (e.target === ref.current) onClose(); }}>
            <div className="ns-in">
                <div className="ns-head">
                    <div><h2 id="steps-t">{name}</h2><p className="ns-sum">{badge}{mins ? ` · ${all.length} خطوات · ${mins} ${mins > 2 && mins < 11 ? 'دقايق' : 'دقيقة'} قراية` : ''}</p></div>
                    <button type="button" className="ns-x" aria-label="سكّر" onClick={onClose}><i className="fa-solid fa-xmark" aria-hidden="true"></i></button>
                </div>
                <ol className="ls-list">
                    {all.map((mod) => {
                        const isCur = mod.id === current, seen = visited.includes(mod.id), can = seen || isCur;
                        return (
                            <li key={mod.id}>
                                <button type="button" disabled={!can} onClick={() => onPick(mod.id)} aria-current={isCur ? 'step' : undefined}
                                    className={`ls-item w-full text-right ${seen && !isCur ? 'is-done' : ''} ${can ? '' : 'opacity-50 cursor-not-allowed'}`}>
                                    <span className="ls-num" aria-hidden="true">{mod.isQuiz ? <i className="fa-solid fa-circle-question"></i> : seen && !isCur ? <i className="fa-solid fa-check"></i> : mod.id}</span>
                                    <span className="ls-txt">
                                        <span className="ls-eb">{mod.isQuiz ? 'الختام' : `${stepWord} ${mod.id}`}</span>
                                        <span className="ls-t">{mod.title}</span>
                                        {!mod.isQuiz && tldr[mod.id - 1] ? <span className="ls-tl">{tldr[mod.id - 1]}</span> : mod.subtitle && <span className="ls-sub">{mod.subtitle}</span>}
                                    </span>
                                    <span className="ls-st">{isCur ? 'إنت هني' : can ? '' : <i className="fa-solid fa-lock" aria-label="تنفتح لما توصلها"></i>}</span>
                                </button>
                            </li>
                        );
                    })}
                </ol>
                <p className="text-center text-xs font-bold mt-4 opacity-70">{doneN ? `شفت ${doneN} من ${all.length}` : 'الخطوات تنفتح وحدة وحدة'}</p>
            </div>
        </dialog>
    );
};


// ================= الزبدة: سطر واحد فوق كل خطوة =================
const STEPS_OF = { index: 'خطوات المقدمة', 'first-law': 'خطوات القانون الأول', 'second-law': 'خطوات القانون الثاني', 'third-law': 'خطوات القانون الثالث', 'fourth-law': 'خطوات القانون الرابع', 'advanced-tactics': 'خطوات الدرس' };
export const TLDR = {
    index: [
        'جيمس كلير رجع من إصابة خطيرة بعادات صغيرة، مو بقفزة وحدة.',
        'تحسّن 1% كل يوم، وبعد سنة تصير أحسن بـ 37 مرة.',
        'تعبك ما راح، قاعد يتخزن. النتيجة تبين مرة وحدة.',
        'الهدف يحدد وين رايح، والنظام اليومي اهو اللي يوصلك.',
        'قبل لا تفكر شنو تبي توصل له، فكر منو تبي تصير.',
        'كل عادة تمشي بأربع خطوات: إشارة، رغبة، فعل، مكافأة.',
    ],
    'first-law': [
        'أول خطوة إنك تلاحظ، لأن تقريباً نص اللي تسويه كل يوم تسويه بدون ما تنتبه.',
        'لا تقول "بسوي". قول بسوي كذا، الساعة كذا، بالمكان كذا.',
        'لا تدور وقت يديد، ألصق العادة اليديدة بشي أصلاً تسويه كل يوم.',
        'المكان أقوى من إرادتك، فحط اللي يذكرك جدام عينك.',
        'شيل اللي يذكرك بالعادة الشينة من جدامك، اللي ما تشوفه ما تشتهيه.',
    ],
    'second-law': [
        'الحماس يبدأ يرتفع من قبل ما تاخذ الشي الحلو، وإنت ناطره.',
        'اربط الشي اللي لازم تسويه بشي تحبه.',
        'عاداتك تشبه عادات اللي تقعد معاهم.',
        'بدال "لازم أسوي" قول "عندي فرصة أسوي".',
        'ركز على اللي تخسره من العادة الشينة لين تنفر منها.',
    ],
    'third-law': [
        'التخطيط يبين لك الطريق، والفعل اهو اللي يوصلك.',
        'سهّل خطوات الزين، وصعّب خطوات الشين.',
        'صغّر أي عادة يديدة لين تاخذ دقيقتين بس.',
        'قرر مرة وحدة، وخلها تمشي بروحها كل يوم.',
        'حط حاجز بينك وبين العادة الشينة قبل لا تضعف.',
    ],
    'fourth-law': [
        'اللي تستانس منه على طول ترجع له، فكافئ نفسك بعد العادة.',
        'عادي يطوفك يوم، المهم لا تفوتها مرتين ورا بعض.',
        'خل واحد تثق فيه يسألك عن عادتك.',
        'احسب شكثر تخسر من العادة الشينة بالفلوس والوقت.',
    ],
    'advanced-tactics': [
        'سوّ عادتك بالطريقة اللي ترتاح لها، لا تقلد غيرك.',
        'خلها أصعب شوي من اللي متعود عليه الحين.',
        'انتبه لشي واحد كل مرة، وبتتحسن.',
        'راجع عاداتك كل فترة: أكمل، أغير، أترك.',
    ],
};
export const READ_MIN = { index: 10, 'first-law': 10, 'second-law': 10, 'third-law': 10, 'fourth-law': 10, 'advanced-tactics': 8 };
const Tldr = ({ text, dark }) => (text ? (
    <div className={`tldr${dark ? ' tldr-dark' : ''}`}><span className="tldr-eb">الزبدة</span><p>{text}</p></div>
) : null);

// ================= غيّر عادته بنص الدروس؟ نسأله مرة وحدة =================
// كل خانة: [مفتاح التخزين، الحقل].
const HABIT_SLOTS = {
    good: [['index:firstHabit'], ['first-law:intention', 'action'], ['first-law:stacking', 'newAction'], ['second-law:bundle', 'need'], ['third-law:easy', 'habit'], ['third-law:bigGoal'], ['fourth-law:reward', 'habit'], ['fourth-law:contract', 'habit'], ['advanced-tactics:fit', 'habit']],
    bad: [['first-law:invert', 'habit'], ['second-law:invert', 'habit'], ['third-law:invert', 'habit'], ['fourth-law:invert', 'habit']],
};
const slotGet = ([k, f]) => { const v = store.get(k, f ? {} : ''); return S0(f ? (v || {})[f] : v); };
const readSlots = () => Object.fromEntries(Object.values(HABIT_SLOTS).flat().map((s) => [s.join('.'), slotGet(s)]));
const PAGE_FILE = { index: 'intro' };
const toReview = (kind) => {
    const g = (k) => store.get(k, {}) || {}, it = g('first-law:intention'), i1 = g('first-law:invert'), i2 = g('second-law:invert');
    return (kind === 'good' ? [
        (S0(it.time) || S0(it.location)) && ['وقتها ومكانها', 'first-law', 2],
        S0(g('first-law:env').goodCue) && ['الشي اللي يذكرك فيها', 'first-law', 4],
        S0(store.get('second-law:nice', '')) && ['الشي اللي تجهزه لها', 'second-law', 2],
        (g('third-law:easy').picks || []).length > 0 && ['شلون تسهّلها', 'third-law', 2],
        S0(store.get('third-law:smallGoal', '')) && ['نسخة الدقيقتين', 'third-law', 3],
        S0(g('fourth-law:reward').gift) && ['مكافأتها', 'fourth-law', 1],
        S0(store.get('fourth-law:comeback', '')) && ['بشنو ترجع إذا طافك يوم', 'fourth-law', 2],
    ] : [
        (S0(i1.cue) || S0(i1.hide)) && ['شلون تخفيها', 'first-law', 5],
        (S0(i2.c1) || S0(g('second-law:swap').alt)) && ['شنو تخسر بسببها وبديلها', 'second-law', 5],
        (g('third-law:invert').devices || []).length > 0 && ['شلون تصعّبها', 'third-law', 5],
        Number(g('fourth-law:invert').times) > 0 && ['حساب خسارتها', 'fourth-law', 4],
    ]).filter(Boolean);
};
export const HabitChange = ({ page, goTo }) => {
    const [ask, setAsk] = useState(null), [done, setDone] = useState(null), shown = useRef(false);
    shown.current = !!done;
    useEffect(() => {
        let timer = 0;
        const check = () => {
            const el = document.activeElement;
            if (el && /^(INPUT|TEXTAREA)$/.test(el.tagName) && el.type !== 'range') return; // للحين يكتب
            const was = store.get('habit-seen', null), now = readSlots();
            if (!was) { store.set('habit-seen', now, true); return; }
            const seen = { ...now }; let found = null;
            for (const kind of Object.keys(HABIT_SLOTS)) {
                const ids = HABIT_SLOTS[kind].map((s) => s.join('.'));
                for (const id of ids) {
                    if (!now[id] && was[id]) { seen[id] = was[id]; continue; } // مسحها وللحين ما كتب بدالها
                    if (was[id] && now[id] !== was[id] && ids.some((o) => o !== id && now[o] === was[id])) { seen[id] = was[id]; found = { kind, from: was[id], to: now[id] }; } // ينحفظ لين يجاوب
                }
            }
            store.set('habit-seen', seen, true);
            if (found) { setDone(null); setAsk(found); } else if (!shown.current) setAsk(null);
        };
        const later = () => { clearTimeout(timer); timer = setTimeout(check, 300); };
        later();
        document.addEventListener('focusout', later); document.addEventListener('click', later);
        return () => { clearTimeout(timer); document.removeEventListener('focusout', later); document.removeEventListener('click', later); };
    }, []);
    if (!ask) return null;
    const { kind, from, to } = ask, close = () => { store.set('habit-seen', readSlots(), true); setAsk(null); setDone(null); };
    const apply = () => {
        const keys = [];
        HABIT_SLOTS[kind].forEach((s) => {
            if (slotGet(s) !== from) return;
            const [k, f] = s;
            store.set(k, f ? { ...store.get(k, {}), [f]: to } : to); keys.push(k);
        });
        store.set('habit-seen', readSlots(), true);
        window.dispatchEvent(new CustomEvent('habit-sync', { detail: keys }));
        const mine = kind === 'good' ? store.get('my-habits:habits', []) || [] : [], has = (n) => mine.some((h) => h && S0(h.name) === n);
        setDone({ review: toReview(kind), kept: has(from), add: has(from) && !has(to) && mine.length < 5 });
    };
    return (
        <section className="hc no-print" role="region" aria-label="تغيير العادة">
            <div aria-live="polite">
                <h2>{done ? 'تغيرت بكل الدروس' : kind === 'good' ? 'غيرت عادتك' : 'غيرت العادة اللي تبي تتركها'}</h2>
                {!done && <><p className="hc-r"><s>{from}</s><i className="fa-solid fa-arrow-left" aria-hidden="true"></i><b>{to}</b></p><p>نغيرها بباقي خطتك بعد؟</p></>}
                {done && done.review.length > 0 && <><p>راجع هالأشياء، يمكن ما تناسب "{to}":</p><ul>{done.review.map(([label, pg, st]) => <li key={label}><a href={`${PAGE_FILE[pg] || pg}.html#step-${st}`} onClick={(e) => { if (pg === page) { e.preventDefault(); goTo(st); close(); } }}>{label}<i className="fa-solid fa-chevron-left" aria-hidden="true"></i></a></li>)}</ul></>}
                {done && done.kept && <p>"{from}" باقية بعاداتي مع أيامها.</p>}
            </div>
            {!done ? <div className="hc-b"><button type="button" onClick={apply}>إي، بكل الدروس</button><button type="button" className="hc-no" onClick={close}>لا، بس هني</button></div>
                : <div className="hc-b">{done.add && <a href="my-habits.html#tab=today&add" onClick={() => { store.set('my-habits:add', to, true); if (page === 'my-habits') setTimeout(() => window.location.reload(), 40); }}>ضيف "{to}" بعاداتي</a>}<button type="button" className={done.add ? 'hc-no' : ''} onClick={close}>تمام</button></div>}
        </section>
    );
};

export const LessonShell = ({ page, badge, modules, render, quiz, next, finishTitle, stepWord = 'خطوة', dark = false }) => {
    const useP = makePersist(page);
    const all = [...modules, { id: modules.length + 1, title: 'اختبر نفسك', icon: 'fa-circle-question', isQuiz: true }];
    const N = all.length;
    const [active, setActive] = useP('active', 1);
    const [visited, setVisited] = useP('visited', [1]);
    const [answers, setAnswers] = useP('quiz', {});
    const [quizX, setQuizX] = useP('quizx', {});
    const [returnQ, setReturnQ] = useState(null);
    const [celebrate, setCelebrate] = useState(false);
    const [sheet, setSheet] = useState(false);
    const current = Math.min(Math.max(1, Number(active) || 1), N);

    const goTo = (id) => {
        setReturnQ(null);
        setActive(id);
        setVisited((v) => (v.includes(id) ? v : [...v, id]));
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };
    useEffect(() => {
        const m = /#step-(\d+)/.exec(window.location.hash || '');
        if (m) { const id = Math.min(Math.max(1, Number(m[1])), N); goTo(id); history.replaceState(null, '', window.location.pathname); }
    }, []);

    const progress = Math.round((Math.min(visited.length, N) / N) * 100);
    const score = quiz.reduce((s, q, i) => s + (answers[i] === q.answer ? 1 : 0), 0);
    // الدرس ينحسب أول ما تنجاوب كل الأسئلة، حتى لو طلع بدون ما يضغط "خلصت"
    const leftQ = quiz.map((_, i) => i).filter((i) => answers[i] === undefined);
    const quizDone = leftQ.length === 0;
    useEffect(() => { if (quizDone) markDone(page); }, [quizDone]);
    const canFinish = quizDone || !!store.get(`done:${page}`, false);
    const finish = () => { markDone(page); setCelebrate(true); };
    const toNextQ = () => { const el = document.getElementById(`q-${leftQ[0]}`); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); };
    const leftLabel = leftQ.length === 1 ? 'باقي لك سؤال واحد' : leftQ.length === 2 ? 'باقي لك سؤالين' : `باقي لك ${leftQ.length} أسئلة`;
    const mod = all[current - 1];
    const nextMod = all[current];
    const title = String(badge).replace(/:\s*/, ' · ');

    const t = dark ? {
        page: 'bg-slate-900 text-slate-100', head: 'bg-slate-900/90 border-slate-800', eyebrow: 'text-slate-400', h: 'text-white', btn: 'bg-slate-800 border-slate-700 text-slate-100 hover:border-amber-400',
        track: 'bg-slate-800', bar: 'bg-amber-400', step: 'text-amber-400', border: 'border-slate-800', prev: 'text-slate-300 hover:text-white', nextBtn: 'bg-amber-400 text-slate-900 hover:bg-amber-300',
    } : {
        page: 'bg-slate-50 text-slate-900', head: 'bg-white border-slate-200', eyebrow: 'text-slate-500', h: 'text-slate-900', btn: 'bg-white border-slate-300 text-slate-800 hover:border-violet-400',
        track: 'bg-slate-200', bar: 'bg-violet-600', step: 'text-violet-700', border: 'border-slate-200', prev: 'text-slate-500 hover:text-slate-900', nextBtn: 'btn-ink',
    };

    return (
        <div className={`lesson min-h-screen ${t.page}`}>
            <div role="region" aria-label="مكانك بالدرس" className={`no-print sticky top-0 lg:top-16 z-30 border-b backdrop-blur ${t.head}`}>
                <div className="max-w-3xl mx-auto px-4 md:px-8 pt-3">
                    <div className="flex items-center justify-between gap-3">
                        <div className="min-w-0">
                            <p className={`text-[13px] font-bold leading-snug ${t.eyebrow}`}>{title}</p>
                            <h1 className={`text-[15px] md:text-base font-black whitespace-nowrap ${t.h}`}>{mod.isQuiz ? 'اختبر نفسك' : `${stepWord === 'خطوة' ? 'الخطوة' : stepWord} ${current} من ${N}`}</h1>
                        </div>
                        <button type="button" onClick={() => setSheet(true)} className={`shrink-0 h-11 px-4 rounded-xl border font-bold text-sm flex items-center gap-2 transition-colors ${t.btn}`} aria-haspopup="dialog">
                            <i className="fa-solid fa-list-ul" aria-hidden="true"></i> {STEPS_OF[page] || 'الخطوات'}
                        </button>
                    </div>
                    <div className={`h-1 rounded-full mt-3 overflow-hidden ${t.track}`} role="progressbar" aria-valuenow={progress} aria-valuemin="0" aria-valuemax="100" aria-label="وين واصل بالدرس">
                        <div className={`h-full rounded-full transition-all duration-700 ${t.bar}`} style={{ width: `${progress}%` }}></div>
                    </div>
                </div>
            </div>

            <main className="max-w-3xl mx-auto px-4 md:px-8 pt-6 md:pt-10 pb-10">
                {mod.isQuiz ? (
                    <div className="animate-in space-y-6">
                        <div>
                            <p className={`text-[13px] font-black mb-2 ${t.step}`}>الختام</p>
                            <h2 className={`text-3xl md:text-4xl font-black leading-snug mb-3 ${t.h}`}>اختبر نفسك</h2>
                            <p className={`text-base md:text-lg font-medium ${t.eyebrow}`}>{quiz.length} أسئلة سريعة تثبت فيها اللي تعلمته. جاوب وشوف شكثر فاهم 💡</p>
                        </div>
                        <Quiz questions={quiz} answers={answers} setAnswers={(a) => { setAnswers(a); scheduleReview(page, quiz, a); }} extra={quizX} setExtra={setQuizX} steps={modules} onReview={(step, qi) => { goTo(step); setReturnQ(qi); }} dark={dark} />
                    </div>
                ) : (
                    <>
                        {returnQ !== null && (
                            <div className={`sticky top-[84px] lg:top-[150px] z-20 mb-5 flex items-center justify-between gap-3 p-3 md:p-4 rounded-2xl border-2 shadow-lg ${dark ? 'bg-slate-900 border-amber-500/60 text-slate-100' : 'bg-amber-50 border-amber-300 text-amber-900'}`} role="status">
                                <span className="font-bold text-sm md:text-base"><i className="fa-solid fa-lightbulb ml-1" aria-hidden="true"></i> جواب سؤال {returnQ + 1} بهالخطوة 👇</span>
                                <button type="button" onClick={() => { const qi = returnQ; goTo(N); setTimeout(() => { const el = document.getElementById(`q-${qi}`); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 350); }} className={`shrink-0 px-4 py-2 rounded-xl font-black text-sm ${dark ? 'bg-amber-500 text-slate-900' : 'bg-amber-500 text-white hover:bg-amber-600'}`}>
                                    ارجع للسؤال <i className="fa-solid fa-arrow-left mr-1" aria-hidden="true"></i>
                                </button>
                            </div>
                        )}
                        {!(page === 'index' && current === 1) && <Tldr text={(TLDR[page] || [])[current - 1]} dark={dark} />}
                        {render(current, goTo)}
                    </>
                )}

                <div className={`no-print mt-10 md:mt-14 pt-6 border-t flex flex-col gap-3 ${t.border}`}>
                    {current < N ? (
                        <button type="button" onClick={() => goTo(current + 1)} className={`group w-full min-h-[56px] px-6 rounded-2xl font-black text-base md:text-lg flex items-center justify-center gap-3 shadow-lg transition-colors ${t.nextBtn}`}>
                            {current === N - 1 ? 'يلا للاختبار' : <span>التالي: {nextMod.title}</span>}
                            <i className="fa-solid fa-chevron-left group-hover:-translate-x-1 transition-transform" aria-hidden="true"></i>
                        </button>
                    ) : !canFinish ? (
                        <button type="button" onClick={toNextQ} className={`w-full min-h-[56px] px-6 rounded-2xl font-black text-base md:text-lg flex items-center justify-center gap-2 border-2 transition-colors ${t.btn}`}>
                            <i className="fa-solid fa-arrow-up" aria-hidden="true"></i> {leftLabel} وينحسب لك الدرس
                        </button>
                    ) : (
                        <>
                        {quizDone && <p className={`text-center text-sm font-bold ${dark ? 'text-emerald-400' : 'text-emerald-700'}`} role="status"><i className="fa-solid fa-circle-check ml-1" aria-hidden="true"></i> انحسب لك الدرس</p>}
                        <button type="button" onClick={finish} className="w-full min-h-[56px] bg-gradient-to-l from-emerald-700 to-teal-700 text-white px-6 rounded-2xl font-black flex items-center justify-center gap-2 shadow-lg text-base md:text-lg hover:brightness-105 transition">
                            <i className="fa-solid fa-flag-checkered" aria-hidden="true"></i> خلصت {finishTitle}! {next ? 'ودني للي بعده' : ''}
                        </button>
                        </>
                    )}
                    {current > 1 && (
                        <button type="button" onClick={() => goTo(current - 1)} className={`self-center min-h-[44px] px-4 font-bold text-sm flex items-center gap-2 ${t.prev}`}>
                            <i className="fa-solid fa-arrow-right" aria-hidden="true"></i> اللي قبل: {all[current - 2].title}
                        </button>
                    )}
                </div>
            </main>

            <HabitChange page={page} goTo={goTo} />
            <StepsSheet name={STEPS_OF[page] || 'خطوات الدرس'} open={sheet} onClose={() => setSheet(false)} all={all} current={current} visited={visited} stepWord={stepWord} badge={title} dark={dark} tldr={TLDR[page] || []} mins={READ_MIN[page]}
                onPick={(id) => { setSheet(false); goTo(id); }} />
            {celebrate && page === 'first-law' && !(store.get('my-habits:habits', []) || []).length ? <UnlockHabits next={next} onClose={() => setCelebrate(false)} /> : celebrate && <Celebration page={page} title={finishTitle} next={next} score={score} total={Object.keys(answers).length === quiz.length ? quiz.length : 0} onClose={() => setCelebrate(false)} onReview={() => { setCelebrate(false); window.scrollTo({ top: 0, behavior: 'smooth' }); }} />}
        </div>
    );
};

// ================= صندوق الحديث =================
export const Hadith = ({ text, speaker, source, noteLabel = 'المعنى الظاهر:', dark = false, children }) => (
    <figure className={`hadith-box my-2 py-6 md:py-8 px-2 text-center border-y ${dark ? 'border-amber-500/25' : 'border-slate-200'}`}>
        <figcaption className={`text-[13px] font-bold mb-4 ${dark ? 'text-amber-400/80' : 'text-amber-800'}`}>من أقوال أهل البيت (عليهم السلام)</figcaption>
        <blockquote style={{ fontFamily: "'Amiri', serif" }} className={`m-0 text-xl md:text-2xl leading-loose mb-4 ${dark ? 'text-amber-50' : 'text-slate-900'}`}>{text}</blockquote>
        <p className={`text-sm md:text-base font-bold ${dark ? 'text-amber-300' : 'text-slate-600'}`}>{speaker}</p>
        <p className={`text-xs md:text-sm mt-1 ${dark ? 'text-slate-400' : 'text-slate-500'}`}>{source}</p>
        {children && (
            <details className={`hadith-more mt-4 text-right border-t pt-1 ${dark ? 'border-amber-500/20' : 'border-slate-200'}`}>
                <summary className={`list-none cursor-pointer text-center font-black text-sm py-3 select-none ${dark ? 'text-amber-300' : 'text-indigo-700'}`}>اقرا الشرح <i className="fa-solid fa-chevron-down text-xs mr-1" aria-hidden="true"></i></summary>
                <p className={`text-xs font-bold text-center mb-2 ${dark ? 'text-amber-500' : 'text-amber-800'}`}>{noteLabel}</p>
                <p className={`text-sm md:text-base leading-loose text-center ${dark ? 'text-slate-300' : 'text-slate-700'}`}>{children}</p>
            </details>
        )}
    </figure>
);
