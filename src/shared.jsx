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
// ================= لحظة انفتاح عاداتي (بعد القانون الأول) =================
const S0 = (v) => (typeof v === 'string' ? v.trim() : '');
export const firstHabitDraft = () => {
    const it = store.get('first-law:intention', {}) || {}, st = store.get('first-law:stacking', {}) || {};
    const name = S0(st.newAction) || S0(it.action);
    if (!name) return null;
    return { name, place: S0(it.location), stack: S0(st.current) ? `بعد ما ${S0(st.current)}` : '', when: S0(it.time) };
};
const UnlockHabits = ({ next, onClose }) => {
    const d = firstHabitDraft();
    useEffect(() => { burst(['#fbbf24', '#10b981', '#6366f1', '#f43f5e']); }, []);
    return (
        <div className="fixed inset-0 z-[10000] bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-labelledby="unlock-title">
            <div className="bg-white text-slate-900 rounded-[2rem] p-6 md:p-8 max-w-md w-full text-center zoom-in-95">
                <div className="w-[72px] h-[72px] mx-auto rounded-full bg-indigo-600 text-white flex items-center justify-center text-3xl mb-4" aria-hidden="true"><i className="fa-solid fa-lock-open"></i></div>
                <p className="text-sm font-black text-amber-700 mb-1">خلصت القانون الأول</p>
                <h2 id="unlock-title" className="text-3xl font-black mb-3">انفتحت عاداتي!</h2>
                <p className="text-slate-600 font-medium leading-relaxed mb-5">{d ? 'جهزنا لك أول عادة من خطتك. حطها الحين وسجل أول يوم.' : 'الحين تقدر تحط عاداتك وتسجلها كل يوم.'}</p>
                {d && (
                    <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 text-right mb-5">
                        <p className="font-black text-lg">{d.name}</p>
                        {(d.when || d.place) && <p className="text-sm font-bold text-slate-600">{[d.when, d.place].filter(Boolean).join(' · ')}</p>}
                        {d.stack && <p className="text-sm font-bold text-indigo-700">اللصقة: {d.stack}</p>}
                    </div>
                )}
                <a href="my-habits.html#do=firstHabit" className="w-full min-h-[56px] bg-indigo-600 hover:bg-indigo-700 text-white font-black rounded-2xl flex items-center justify-center text-lg">{d ? 'ضيفها لعاداتي' : 'روح لعاداتي'}</a>
                {next && <a href={next.href} className="mt-2 min-h-[48px] text-indigo-700 font-black flex items-center justify-center">بعدين، وديني لـ{next.label}</a>}
                <button type="button" onClick={onClose} className="min-h-[44px] text-slate-500 font-bold text-sm">خلني أراجع الدرس</button>
            </div>
        </div>
    );
};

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

// ================= هيكل الدرس (الخطوات + التنقل) =================
const StepsSheet = ({ open, onClose, all, current, visited, stepWord, badge, onPick, dark, tldr = [], mins }) => {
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
                    <div><h2 id="steps-t">خطوات الدرس</h2><p className="ns-sum">{badge}{mins ? ` · ${all.length} خطوات · ${mins} دقيقة قراية` : ''}</p></div>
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
                                    <span className="ls-st">{isCur ? 'أنت هني' : can ? '' : <i className="fa-solid fa-lock" aria-label="تنفتح لما توصلها"></i>}</span>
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
export const TLDR = {
    index: [
        'جيمس كلير رجع من إصابة خطيرة بعادات صغيرة، مو بقفزة وحدة.',
        '1% أحسن كل يوم يصير 37 مرة أحسن بعد سنة.',
        'تعبك ما راح، قاعد يتخزن. النتيجة تبين مرة وحدة.',
        'الهدف يحدد وين رايح، والنظام اليومي هو اللي يوصلك.',
        'لا تبدأ بشنو تبي توصل له، ابدأ بمنو تبي تصير.',
        'كل عادة تمشي بأربع خطوات: إشارة، رغبة، فعل، مكافأة.',
    ],
    'first-law': [
        'أول خطوة إنك تنتبه، نص يومك تسويه بدون لا تحس.',
        'لا تقول "بسوي". قول بسوي كذا، الساعة كذا، بالمكان كذا.',
        'لا تدور وقت يديد، ألصق العادة اليديدة بشي أصلاً تسويه كل يوم.',
        'البيئة أقوى من الإرادة، خل إشارة الزين قدام عينك.',
        'شيل إشارة العادة الشينة من قدامك، اللي ما تشوفه ما تشتهيه.',
    ],
    'second-law': [
        'الحماس يجي قبل الشي الحلو، مو بعده.',
        'اربط الشي اللي لازم تسويه بشي تحبه.',
        'عاداتك تشبه عادات اللي تقعد معاهم.',
        'بدال "لازم أسوي" قول "عندي فرصة أسوي".',
        'ركز على اللي تخسره من العادة الشينة لين تنفر منها.',
    ],
    'third-law': [
        'التخطيط مو إنجاز، اللي يفرق إنك تبدأ.',
        'سهّل خطوات الزين، وصعّب خطوات الشين.',
        'صغّر أي عادة يديدة لين تاخذ دقيقتين بس.',
        'خل قرار واحد أو تطبيق يلتزم عنك بدال إرادتك.',
        'حط حاجز بينك وبين العادة الشينة قبل لا تضعف.',
    ],
    'fourth-law': [
        'اللي مكافأته فورية يتكرر، عط نفسك شي حلو على طول.',
        'سجل كل يوم ولا تكسر السلسلة.',
        'عادي تطيح مرة، المهم لا تفوتها مرتين ورا بعض.',
        'خل أحد يحاسبك، وخل الغلط يكلفك شي.',
        'احسب شكثر تخسر من العادة الشينة بالفلوس والوقت.',
    ],
    'advanced-tactics': [
        'اختار عادات تناسب طبيعتك، لا تقلد غيرك.',
        'خل التحدي أصعب من مستواك بشعرة بس.',
        'التكرار يثبتك، بس اللي يطورك إنك تصلح أغلاطك.',
        'راجع عاداتك كل فترة، خل اللي يخدمك وشيل الباقي.',
    ],
};
export const READ_MIN = { index: 10, 'first-law': 15, 'second-law': 13, 'third-law': 10, 'fourth-law': 15, 'advanced-tactics': 12 };
const Tldr = ({ text, dark }) => (text ? (
    <div className={`tldr${dark ? ' tldr-dark' : ''}`}><span className="tldr-eb">الزبدة</span><p>{text}</p></div>
) : null);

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
    const finish = () => { markDone(page); setCelebrate(true); };
    const mod = all[current - 1];
    const nextMod = all[current];
    const title = String(badge).replace(/:\s*/, ' · ');

    const t = dark ? {
        page: 'bg-slate-900 text-slate-100', head: 'bg-slate-900/90 border-slate-800', eyebrow: 'text-slate-400', h: 'text-white', btn: 'bg-slate-800 border-slate-700 text-slate-100 hover:border-amber-400',
        track: 'bg-slate-800', bar: 'bg-amber-400', step: 'text-amber-400', border: 'border-slate-800', prev: 'text-slate-300 hover:text-white', nextBtn: 'bg-amber-400 text-slate-900 hover:bg-amber-300',
    } : {
        page: 'bg-slate-50 text-slate-900', head: 'bg-white border-slate-200', eyebrow: 'text-slate-500', h: 'text-slate-900', btn: 'bg-white border-slate-300 text-slate-800 hover:border-indigo-400',
        track: 'bg-slate-200', bar: 'bg-indigo-600', step: 'text-indigo-600', border: 'border-slate-200', prev: 'text-slate-500 hover:text-slate-900', nextBtn: 'btn-ink',
    };

    return (
        <div className={`lesson min-h-screen ${t.page}`}>
            <header className={`no-print sticky top-0 lg:top-16 z-30 border-b backdrop-blur ${t.head}`}>
                <div className="max-w-3xl mx-auto px-4 md:px-8 pt-3">
                    <div className="flex items-center justify-between gap-3">
                        <div className="min-w-0">
                            <p className={`text-[13px] font-bold truncate ${t.eyebrow}`}>{title}</p>
                            <h1 className={`text-[15px] md:text-base font-black ${t.h}`}>{mod.isQuiz ? 'اختبر نفسك' : `${stepWord === 'خطوة' ? 'الخطوة' : stepWord} ${current} من ${N}`}</h1>
                        </div>
                        <button type="button" onClick={() => setSheet(true)} className={`shrink-0 h-11 px-4 rounded-xl border font-bold text-sm flex items-center gap-2 transition-colors ${t.btn}`} aria-haspopup="dialog">
                            <i className="fa-solid fa-list-ul" aria-hidden="true"></i> الخطوات
                        </button>
                    </div>
                    <div className={`h-1 rounded-full mt-3 overflow-hidden ${t.track}`} role="progressbar" aria-valuenow={progress} aria-valuemin="0" aria-valuemax="100" aria-label="وين واصل بالدرس">
                        <div className={`h-full rounded-full transition-all duration-700 ${t.bar}`} style={{ width: `${progress}%` }}></div>
                    </div>
                </div>
            </header>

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
                                <span className="font-bold text-sm md:text-base"><i className="fa-solid fa-lightbulb ml-1" aria-hidden="true"></i> جيت من سؤال {returnQ + 1} بالاختبار. الجواب بهالخطوة 👇</span>
                                <button type="button" onClick={() => { const qi = returnQ; goTo(N); setTimeout(() => { const el = document.getElementById(`q-${qi}`); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 350); }} className={`shrink-0 px-4 py-2 rounded-xl font-black text-sm ${dark ? 'bg-amber-500 text-slate-900' : 'bg-amber-500 text-white hover:bg-amber-600'}`}>
                                    ارجع للسؤال <i className="fa-solid fa-arrow-left mr-1" aria-hidden="true"></i>
                                </button>
                            </div>
                        )}
                        <Tldr text={(TLDR[page] || [])[current - 1]} dark={dark} />
                        {render(current)}
                    </>
                )}

                <div className={`no-print mt-10 md:mt-14 pt-6 border-t flex flex-col gap-3 ${t.border}`}>
                    {current < N ? (
                        <button type="button" onClick={() => goTo(current + 1)} className={`group w-full min-h-[56px] px-6 rounded-2xl font-black text-base md:text-lg flex items-center justify-center gap-3 shadow-lg transition-colors ${t.nextBtn}`}>
                            {current === N - 1 ? 'يلا للاختبار' : <span>التالي: {nextMod.title}</span>}
                            <i className="fa-solid fa-chevron-left group-hover:-translate-x-1 transition-transform" aria-hidden="true"></i>
                        </button>
                    ) : (
                        <button type="button" onClick={finish} className="w-full min-h-[56px] bg-gradient-to-l from-emerald-500 to-teal-500 text-white px-6 rounded-2xl font-black flex items-center justify-center gap-2 shadow-lg text-base md:text-lg hover:brightness-105 transition">
                            <i className="fa-solid fa-flag-checkered" aria-hidden="true"></i> خلصت {finishTitle}! {next ? 'وديني للي بعده' : ''}
                        </button>
                    )}
                    {current > 1 && (
                        <button type="button" onClick={() => goTo(current - 1)} className={`self-center min-h-[44px] px-4 font-bold text-sm flex items-center gap-2 ${t.prev}`}>
                            <i className="fa-solid fa-arrow-right" aria-hidden="true"></i> اللي قبل: {all[current - 2].title}
                        </button>
                    )}
                </div>
            </main>

            <StepsSheet open={sheet} onClose={() => setSheet(false)} all={all} current={current} visited={visited} stepWord={stepWord} badge={title} dark={dark} tldr={TLDR[page] || []} mins={READ_MIN[page]}
                onPick={(id) => { setSheet(false); goTo(id); }} />
            {celebrate && page === 'first-law' && !(store.get('my-habits:habits', []) || []).length ? <UnlockHabits next={next} onClose={() => setCelebrate(false)} /> : celebrate && <Celebration title={finishTitle} next={next} score={score} total={Object.keys(answers).length === quiz.length ? quiz.length : 0} onClose={() => setCelebrate(false)} />}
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
                <summary className={`list-none cursor-pointer text-center font-black text-sm py-3 select-none ${dark ? 'text-amber-300' : 'text-indigo-700'}`}>اقرأ الشرح <i className="fa-solid fa-chevron-down text-xs mr-1" aria-hidden="true"></i></summary>
                <p className={`text-xs font-bold text-center mb-2 ${dark ? 'text-amber-500' : 'text-amber-800'}`}>{noteLabel}</p>
                <p className={`text-sm md:text-base leading-loose text-center ${dark ? 'text-slate-300' : 'text-slate-700'}`}>{children}</p>
            </details>
        )}
    </figure>
);
