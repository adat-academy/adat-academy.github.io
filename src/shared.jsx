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
        const opts = { particleCount: 140, spread: 90, startVelocity: 45, origin: { y: 0.6 }, zIndex: 10001, colors };
        confetti(opts);
        setTimeout(() => confetti({ ...opts, particleCount: 80, angle: 60, origin: { x: 0, y: 0.7 } }), 250);
        setTimeout(() => confetti({ ...opts, particleCount: 80, angle: 120, origin: { x: 1, y: 0.7 } }), 400);
    } catch (e) { /* ignore */ }
};

// ================= بطاقة المشاركة (صورة) =================
const wrapLines = (ctx, text, maxWidth) => {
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
    pink: ['#500724', '#9d174d', '#f9a8d4'],
};

export async function drawCard({ title, subtitle, lines, theme = 'indigo', badge = '⚛️' }) {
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
    ctx.fillText(`${badge}  أكاديمية العادات`, X, 84);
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

export const ShareCard = ({ title, subtitle, lines, theme = 'indigo', fileName = 'habits-card', label = 'صوّر بطاقتي وشاركها 📸', className = '', disabled = false, disabledHint = '' }) => {
    const [open, setOpen] = useState(false);
    const [url, setUrl] = useState('');
    const [busy, setBusy] = useState(false);
    const [msg, setMsg] = useState('');
    const blobRef = useRef(null);

    const make = async () => {
        setBusy(true); setMsg('');
        try {
            const canvas = await drawCard({ title, subtitle, lines, theme });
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
                await navigator.share({ files: [file], title: 'أكاديمية العادات', text: 'هذي خطتي من أكاديمية العادات 💪 adat-academy.github.io' });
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
                        <p className="mt-3 text-slate-400 text-xs font-medium">نزلها ستوري أو دزها بالواتساب عشان تلزم نفسك قدام ربعك 😉</p>
                    </div>
                </div>
            )}
        </>
    );
};

// ================= الاختبار القصير =================
// ترتيب ثابت للخيارات لكل سؤال (عشان الجواب الصح ما يكون دايماً بنفس المكان)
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
    const optBase = dark ? 'bg-slate-800 border-slate-700 text-slate-200 hover:border-indigo-400' : 'bg-slate-50 border-slate-200 text-slate-700 hover:border-indigo-400 hover:bg-indigo-50';
    const setX = (i, v) => setExtra({ ...extra, [i]: { ...(extra[i] || {}), ...v } });
    const stepTitle = (n) => { const m = steps.find((x) => x.id === n); return m ? m.title : ''; };

    return (
        <div className="space-y-5">
            <div className={`flex items-center justify-between gap-3 p-4 rounded-2xl border ${card}`}>
                <span className={`font-bold text-sm md:text-base ${dark ? 'text-slate-300' : 'text-slate-600'}`}>جاوبت {answeredCount} من {questions.length}</span>
                <div className={`flex-1 h-2 rounded-full overflow-hidden ${dark ? 'bg-slate-800' : 'bg-slate-100'}`}>
                    <div className="h-full bg-gradient-to-l from-indigo-500 to-emerald-500 transition-all duration-500" style={{ width: `${(answeredCount / questions.length) * 100}%` }}></div>
                </div>
                <span className="font-black text-sm md:text-base text-indigo-500">النتيجة: {score}</span>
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
                const order = shuffleOrder(q.options.length, q.q);
                const locked = answered && !retrying;
                return (
                    <div key={i} id={`q-${i}`} className={`p-5 md:p-6 rounded-2xl border-2 scroll-mt-24 ${card}`}>
                        <p className={`font-black text-base md:text-lg mb-4 leading-relaxed ${qText}`}><span className="text-indigo-500 ml-1">{i + 1}.</span> {q.q}</p>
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
                                        <p className="font-medium">{(q.why && q.why[w]) || 'هالخيار ما يطابق اللي بالدرس.'}</p>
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
                                        <button type="button" onClick={() => onReview(q.step, i)} className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-sm border-2 ${dark ? 'border-amber-500/50 text-amber-300 hover:bg-amber-500/10' : 'border-indigo-200 text-indigo-700 bg-indigo-50 hover:bg-indigo-100'}`}>
                                            <i className="fa-solid fa-book-open" aria-hidden="true"></i> راجع الدرس: {stepTitle(q.step) || `الخطوة ${q.step}`}
                                        </button>
                                    )}
                                    {!closed && !retrying && (
                                        <button type="button" onClick={() => setX(i, { retry: true })} className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-sm ${dark ? 'bg-slate-800 text-slate-200 hover:bg-slate-700' : 'bg-slate-900 text-white hover:bg-indigo-600'}`}>
                                            <i className="fa-solid fa-rotate-right" aria-hidden="true"></i> جرّب مرة ثانية
                                        </button>
                                    )}
                                    {!closed && (
                                        <button type="button" onClick={() => setX(i, { reveal: true, retry: false })} className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-sm ${dark ? 'text-slate-400 hover:text-white' : 'text-slate-500 hover:text-slate-800'}`}>
                                            <i className="fa-solid fa-eye" aria-hidden="true"></i> اعرض الجواب
                                        </button>
                                    )}
                                </div>
                                {retrying && <p className={`text-sm font-bold ${dark ? 'text-amber-300' : 'text-indigo-600'}`}>👆 اختار جواب ثاني من فوق</p>}
                            </div>
                        )}
                    </div>
                );
            })}

            {finished && (
                <div className="bg-gradient-to-l from-indigo-600 to-purple-600 text-white p-6 md:p-8 rounded-3xl text-center shadow-xl zoom-in-95">
                    <div className="text-5xl mb-3">{score === questions.length ? '🏆' : score >= questions.length - 1 ? '🔥' : '💪'}</div>
                    <h4 className="text-2xl font-black mb-2">يبت {score} من {questions.length}!</h4>
                    <p className="text-indigo-100 font-medium mb-5">{score === questions.length ? 'فل مارك! فاهم الدرس عدل.' : score >= questions.length - 1 ? 'مستوى حلو، باقيلك شعرة.' : 'عادي، راجع الخطوات اللي غلطت فيها من أزرار «راجع الدرس» وجرّب مرة ثانية.'}</p>
                    <button type="button" onClick={() => { setAnswers({}); setExtra({}); }} className="bg-white/15 hover:bg-white/25 border border-white/30 px-5 py-2 rounded-full font-bold">
                        <i className="fa-solid fa-rotate-right ml-2" aria-hidden="true"></i> عيد الاختبار
                    </button>
                </div>
            )}
        </div>
    );
};

// ================= شاشة المبروك والانتقال =================
const Celebration = ({ title, next, score, total, onClose }) => {
    const [count, setCount] = useState(next ? 6 : 0);
    useEffect(() => {
        burst(['#fbbf24', '#10b981', '#6366f1', '#f43f5e']);
        if (!next) return undefined;
        const t = setInterval(() => setCount((c) => c - 1), 1000);
        return () => clearInterval(t);
    }, []);
    useEffect(() => { if (next && count <= 0) window.location.href = next.href; }, [count]);

    return (
        <div className="fixed inset-0 z-[10000] bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-labelledby="celebration-title">
            <div className="bg-gradient-to-br from-indigo-700 via-purple-700 to-fuchsia-700 text-white rounded-[2rem] p-8 md:p-12 max-w-lg w-full text-center shadow-[0_0_80px_rgba(168,85,247,0.5)] border border-white/20 zoom-in-95">
                <div className="text-7xl mb-4">🎉</div>
                <h2 id="celebration-title" className="text-3xl md:text-4xl font-black mb-3">مبروك! 🥳</h2>
                <p className="text-lg md:text-xl font-bold text-indigo-100 mb-2">خلصت {title} بنجاح.</p>
                {total > 0 && <p className="text-indigo-200 font-medium mb-6">نتيجتك بالاختبار: <strong className="text-white">{score} من {total}</strong></p>}
                {next ? (
                    <>
                        <p className="text-indigo-100 font-bold mb-3">بننقلك لـ <strong className="text-white">{next.label}</strong> خلال <span className="inline-block min-w-[1.5rem] text-amber-300 text-2xl font-black">{Math.max(count, 0)}</span> ثواني..</p>
                        <div className="h-2 bg-white/20 rounded-full overflow-hidden mb-6">
                            <div className="h-full bg-amber-300 transition-all duration-1000 ease-linear" style={{ width: `${((6 - Math.max(count, 0)) / 6) * 100}%` }}></div>
                        </div>
                        <div className="flex flex-col sm:flex-row gap-3">
                            <a href={next.href} className="flex-1 bg-white text-purple-900 font-black py-4 rounded-2xl hover:bg-purple-50 flex items-center justify-center gap-2">
                                يلا الحين <i className="fa-solid fa-arrow-left" aria-hidden="true"></i>
                            </a>
                            <button type="button" onClick={onClose} className="sm:w-auto px-6 bg-white/10 hover:bg-white/20 border border-white/30 font-bold py-4 rounded-2xl">خلني أراجع</button>
                        </div>
                    </>
                ) : (
                    <button type="button" onClick={onClose} className="w-full bg-white text-purple-900 font-black py-4 rounded-2xl hover:bg-purple-50">تمام 👌</button>
                )}
            </div>
        </div>
    );
};

// ================= هيكل الدرس (القائمة + التنقل) =================
export const LessonShell = ({ page, badge, brandIcon = 'fa-book-open', modules, render, quiz, next, finishTitle, stepWord = 'خطوة', dark = false }) => {
    const useP = makePersist(page);
    const all = [...modules, { id: modules.length + 1, title: 'اختبر نفسك', icon: 'fa-circle-question', isQuiz: true }];
    const N = all.length;
    const [active, setActive] = useP('active', 1);
    const [visited, setVisited] = useP('visited', [1]);
    const [answers, setAnswers] = useP('quiz', {});
    const [quizX, setQuizX] = useP('quizx', {});
    const [returnQ, setReturnQ] = useState(null);
    const [celebrate, setCelebrate] = useState(false);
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
    useEffect(() => {
        const chip = document.querySelector(`[data-chip="${current}"]`);
        if (chip && chip.parentNode) chip.parentNode.scrollLeft = chip.offsetLeft - (chip.parentNode.clientWidth - chip.clientWidth) / 2;
    }, [current]);

    const progress = Math.round((Math.min(visited.length, N) / N) * 100);
    const score = quiz.reduce((s, q, i) => s + (answers[i] === q.answer ? 1 : 0), 0);
    const finish = () => { markDone(page); setCelebrate(true); };

    const t = dark ? {
        wrap: 'bg-slate-800', aside: 'bg-slate-900 border-slate-700', head: 'bg-slate-800 border-slate-700', h1: 'text-white', badge: 'text-amber-400 bg-amber-900/30 border border-amber-500/20',
        main: 'bg-slate-800', btnActive: 'bg-slate-800 border-amber-500 text-white', btnVisited: 'bg-slate-800/60 border-slate-700 text-slate-300 hover:border-amber-500/50', btnLocked: 'bg-transparent border-transparent text-slate-600 opacity-60',
        iconActive: 'bg-amber-900/40 text-amber-400', iconVisited: 'bg-slate-700 text-slate-300', iconLocked: 'bg-slate-800 text-slate-600', foot: 'bg-slate-900 border-slate-700', footText: 'text-slate-400', track: 'bg-slate-800',
        mobile: 'bg-slate-900 border-slate-700', chipActive: 'bg-amber-500 border-amber-500 text-slate-900', chipVisited: 'bg-slate-800 border-slate-700 text-slate-200', chipLocked: 'bg-slate-900 border-transparent text-slate-600',
        prev: 'text-slate-300 bg-slate-900 border border-slate-700 hover:bg-slate-700', nextBtn: 'bg-amber-500 text-slate-900 hover:bg-amber-400', border: 'border-slate-700', quizTitle: 'text-white', quizSub: 'text-slate-400',
    } : {
        wrap: 'bg-white', aside: 'bg-slate-50 border-slate-200', head: 'bg-white border-slate-200', h1: 'text-slate-800', badge: 'text-slate-500 bg-slate-100',
        main: 'bg-slate-50', btnActive: 'bg-white border-indigo-500 shadow-md', btnVisited: 'bg-white border-slate-200 hover:border-indigo-300 text-slate-600', btnLocked: 'bg-slate-50 border-transparent text-slate-400 opacity-50',
        iconActive: 'bg-indigo-100 text-indigo-600', iconVisited: 'bg-slate-100 text-slate-500', iconLocked: 'bg-slate-200 text-slate-400', foot: 'bg-white border-slate-200', footText: 'text-slate-500', track: 'bg-slate-100',
        mobile: 'bg-white border-slate-100', chipActive: 'bg-indigo-600 border-indigo-600 text-white', chipVisited: 'bg-white border-slate-200 text-slate-600', chipLocked: 'bg-slate-50 border-transparent text-slate-300',
        prev: 'text-slate-500 bg-white border border-slate-200 shadow-sm hover:bg-slate-100', nextBtn: 'bg-slate-900 text-white hover:bg-indigo-600', border: 'border-slate-200', quizTitle: 'text-slate-800', quizSub: 'text-slate-500',
    };

    const unlocked = (id) => visited.includes(id) || id === current;

    return (
        <div className={`max-w-6xl mx-auto flex flex-col md:flex-row min-h-screen shadow-2xl md:overflow-hidden ${t.wrap}`}>
            <aside className={`no-print w-full md:w-80 border-l shrink-0 flex flex-col z-10 ${t.aside}`}>
                <div className={`p-6 border-b shadow-sm ${t.head}`}>
                    <h1 className={`text-2xl font-black flex items-center gap-2 ${t.h1}`}>
                        <i className={`fa-solid ${brandIcon} ${dark ? 'text-amber-500' : 'text-indigo-600'}`} aria-hidden="true"></i> أكاديمية العادات
                    </h1>
                    <p className={`text-xs md:text-sm mt-2 font-bold inline-block px-3 py-1 rounded-full ${t.badge}`}>{badge}</p>
                </div>

                <nav aria-label="خطوات الدرس" className="hidden md:block space-y-3 flex-1 px-4 py-6 overflow-y-auto">
                    {all.map((mod) => (
                        <button
                            key={mod.id}
                            type="button"
                            onClick={() => { if (unlocked(mod.id)) goTo(mod.id); }}
                            disabled={!unlocked(mod.id)}
                            aria-current={current === mod.id ? 'step' : undefined}
                            className={`w-full flex items-center gap-4 p-4 rounded-2xl transition-all text-right border-2 ${current === mod.id ? `${t.btnActive} scale-105` : visited.includes(mod.id) ? t.btnVisited : t.btnLocked}`}
                        >
                            <div className={`w-12 h-12 rounded-xl shrink-0 flex items-center justify-center ${current === mod.id ? t.iconActive : visited.includes(mod.id) ? t.iconVisited : t.iconLocked}`}>
                                <i className={`fa-solid ${mod.icon} text-lg`} aria-hidden="true"></i>
                            </div>
                            <div className="flex-1">
                                <span className="block text-[11px] font-bold mb-1 opacity-70">{mod.isQuiz ? 'الختام' : `${stepWord} ${mod.id}`}</span>
                                <span className={`block font-bold text-base ${current === mod.id && !dark ? 'text-indigo-900' : ''}`}>{mod.title}</span>
                            </div>
                            {visited.includes(mod.id) && mod.id !== current && <i className="fa-solid fa-circle-check text-emerald-500 text-xl shrink-0" aria-hidden="true"></i>}
                        </button>
                    ))}
                </nav>

                <div className={`md:hidden border-b ${t.mobile}`}>
                    <div className="px-4 pt-3 flex justify-between items-center gap-2">
                        <span className={`text-xs font-bold px-3 py-1 rounded-full ${dark ? 'bg-slate-800 text-slate-300' : 'bg-slate-100 text-slate-500'}`}>أنت في {all[current - 1].isQuiz ? 'الاختبار' : `${stepWord} ${current}`} من {N}</span>
                        <span className={`text-xs font-bold px-3 py-1 rounded-full ${dark ? 'bg-amber-900/40 text-amber-400' : 'bg-indigo-50 text-indigo-600'}`}>{progress}%</span>
                    </div>
                    <nav aria-label="خطوات الدرس" className="flex gap-2 overflow-x-auto px-4 py-3 no-scrollbar">
                        {all.map((mod) => (
                            <button
                                key={mod.id}
                                type="button"
                                data-chip={mod.id}
                                onClick={() => { if (unlocked(mod.id)) goTo(mod.id); }}
                                disabled={!unlocked(mod.id)}
                                aria-current={current === mod.id ? 'step' : undefined}
                                className={`shrink-0 flex items-center gap-2 px-3 py-2 rounded-xl border-2 text-xs font-bold whitespace-nowrap ${current === mod.id ? t.chipActive : visited.includes(mod.id) ? t.chipVisited : t.chipLocked}`}
                            >
                                <i className={`fa-solid ${unlocked(mod.id) ? mod.icon : 'fa-lock'}`} aria-hidden="true"></i>
                                {mod.isQuiz ? mod.title : `${mod.id}. ${mod.title}`}
                            </button>
                        ))}
                    </nav>
                    <div className={`mx-4 mb-3 h-1.5 rounded-full overflow-hidden ${t.track}`}>
                        <div className="bg-gradient-to-l from-indigo-500 to-purple-500 h-full transition-all duration-700" style={{ width: `${progress}%` }}></div>
                    </div>
                </div>

                <div className={`hidden md:block p-6 border-t mt-auto ${t.foot}`}>
                    <div className="flex justify-between items-end mb-3">
                        <span className={`text-xs font-bold ${t.footText}`}>وين واصل بالدرس؟</span>
                        <span className={`text-sm font-black px-2 py-0.5 rounded ${dark ? 'text-amber-400 bg-amber-900/30' : 'text-indigo-600 bg-indigo-50'}`}>{progress}%</span>
                    </div>
                    <div className={`w-full h-3 rounded-full overflow-hidden shadow-inner ${t.track}`}>
                        <div className="bg-gradient-to-l from-indigo-500 to-purple-500 h-full transition-all duration-700" style={{ width: `${progress}%` }}></div>
                    </div>
                </div>
            </aside>

            <main className={`flex-1 relative pb-20 md:pb-0 min-w-0 ${t.main}`}>
                <div className="p-4 md:p-10 lg:p-12 max-w-4xl mx-auto">
                    {all[current - 1].isQuiz ? (
                        <div className="animate-in space-y-6">
                            <div className="bg-gradient-to-br from-indigo-700 to-purple-700 text-white p-6 md:p-8 rounded-3xl shadow-xl">
                                <h2 className="text-2xl md:text-3xl font-black mb-3 flex items-center gap-3"><i className="fa-solid fa-circle-question text-amber-300" aria-hidden="true"></i> اختبر نفسك!</h2>
                                <p className="text-indigo-100 text-base md:text-lg font-medium">{quiz.length} أسئلة سريعة تثبت فيها اللي تعلمته. جاوب وشوف شكثر فاهم 💡</p>
                            </div>
                            <Quiz questions={quiz} answers={answers} setAnswers={(a) => { setAnswers(a); scheduleReview(page, quiz, a); }} extra={quizX} setExtra={setQuizX} steps={modules} onReview={(step, qi) => { goTo(step); setReturnQ(qi); }} dark={dark} />
                        </div>
                    ) : (
                        <>
                            {returnQ !== null && (
                                <div className={`sticky top-14 z-20 mb-5 flex items-center justify-between gap-3 p-3 md:p-4 rounded-2xl border-2 shadow-lg ${dark ? 'bg-slate-900 border-amber-500/60 text-slate-100' : 'bg-amber-50 border-amber-300 text-amber-900'}`} role="status">
                                    <span className="font-bold text-sm md:text-base"><i className="fa-solid fa-lightbulb ml-1" aria-hidden="true"></i> جيت من سؤال {returnQ + 1} بالاختبار. الجواب بهالخطوة 👇</span>
                                    <button type="button" onClick={() => { const qi = returnQ; goTo(N); setTimeout(() => { const el = document.getElementById(`q-${qi}`); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 350); }} className={`shrink-0 px-4 py-2 rounded-xl font-black text-sm ${dark ? 'bg-amber-500 text-slate-900' : 'bg-amber-500 text-white hover:bg-amber-600'}`}>
                                        ارجع للسؤال <i className="fa-solid fa-arrow-left mr-1" aria-hidden="true"></i>
                                    </button>
                                </div>
                            )}
                            {render(current)}
                        </>
                    )}

                    <div className={`mt-8 md:mt-12 flex flex-col-reverse sm:flex-row items-center justify-between gap-4 pt-6 md:pt-8 border-t ${t.border}`}>
                        <button
                            type="button"
                            onClick={() => goTo(Math.max(1, current - 1))}
                            className={`w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-4 rounded-xl font-bold transition-all ${current === 1 ? 'opacity-0 pointer-events-none' : t.prev}`}
                        >
                            <i className="fa-solid fa-arrow-right" aria-hidden="true"></i> اللي طاف
                        </button>

                        {current < N ? (
                            <button
                                type="button"
                                onClick={() => goTo(current + 1)}
                                className={`w-full sm:w-auto px-8 py-4 rounded-xl font-bold flex items-center justify-center gap-2 shadow-xl text-lg transition-colors group ${t.nextBtn}`}
                            >
                                {current === N - 1 ? 'يلا للاختبار' : 'انتقل للي بعده'} <i className="fa-solid fa-chevron-left group-hover:-translate-x-1 transition-transform" aria-hidden="true"></i>
                            </button>
                        ) : (
                            <button
                                type="button"
                                onClick={finish}
                                className="w-full sm:w-auto bg-gradient-to-l from-emerald-500 to-teal-500 text-white px-8 py-4 rounded-xl font-black flex items-center justify-center gap-2 shadow-xl text-lg hover:scale-105 transition-transform"
                            >
                                <i className="fa-solid fa-flag-checkered" aria-hidden="true"></i> خلصت {finishTitle}! {next ? 'وديني للي بعده' : ''}
                            </button>
                        )}
                    </div>
                </div>
            </main>

            {celebrate && <Celebration title={finishTitle} next={next} score={score} total={Object.keys(answers).length === quiz.length ? quiz.length : 0} onClose={() => setCelebrate(false)} />}
        </div>
    );
};

// ================= صندوق الحديث =================
export const Hadith = ({ text, speaker, source, noteLabel = 'المعنى الظاهر:', dark = false, children }) => (
    <div className={`hadith-box my-2 p-6 md:p-10 border-t-2 border-b-2 border-double relative ${dark ? 'border-amber-500/40 bg-stone-900/60' : 'border-amber-700/40 bg-[#fbf6ea]'}`}>
        <div className={`text-center text-xs tracking-[0.4em] mb-5 font-bold ${dark ? 'text-amber-500/70' : 'text-amber-700/70'}`}>❋ مِن أقوالِ أهلِ البيت ❋</div>
        <p style={{ fontFamily: "'Amiri', serif" }} className={`text-xl md:text-2xl leading-loose text-center mb-5 ${dark ? 'text-amber-100' : 'text-stone-800'}`}>{text}</p>
        <p className={`text-center text-sm md:text-base font-bold mb-1 ${dark ? 'text-amber-400' : 'text-amber-800'}`}>{speaker}</p>
        <p className={`text-center text-xs md:text-sm mb-5 ${dark ? 'text-slate-400' : 'text-stone-500'}`}>{source}</p>
        {children && (
            <>
                <p className={`text-xs font-bold text-center mb-2 ${dark ? 'text-amber-500' : 'text-amber-700'}`}>{noteLabel}</p>
                <p className={`text-sm md:text-base leading-relaxed border-t pt-5 text-center ${dark ? 'text-slate-300 border-amber-500/20' : 'text-stone-600 border-amber-700/20'}`}>{children}</p>
            </>
        )}
    </div>
);
