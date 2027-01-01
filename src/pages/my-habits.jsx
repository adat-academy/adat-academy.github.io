import React, { useState, useEffect, useMemo, useRef, useLayoutEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { createPortal } from 'react-dom';
import { atTime, inPlace, makePersist, store, seen, ShareCard, drawCert, dayStr, addDays, REVIEW_GAPS, shuffleOrder, burst, sparkle, firstHabitDraft, HabitChange } from '../shared.jsx';
import { countDays, countCards, countNights } from '../curve.jsx';
import { QUIZ as Q0 } from './quiz-index.js';
import { emojiOf, isPrayer, yours, giftLine, willDo } from '../ideas.js';
import { QUIZ as Q1 } from './quiz-first-law.js';
import { QUIZ as Q2 } from './quiz-second-law.js';
import { QUIZ as Q3 } from './quiz-third-law.js';
import { QUIZ as Q4 } from './quiz-fourth-law.js';
import { QUIZ as Q5 } from './quiz-advanced-tactics.js';
import { PROGRAM } from './program30.js';
import { markChanged, markWiped, pushNow, enableSync, linkDevice, disableSync, deleteOnline, syncMeta, onSync, normCode } from '../cloud.js';
import { readBackup } from '../backup.js';
import { LessonsCard, lessonsAt } from '../lessons-card.jsx';
import { PlanStrip, usePlanStrip } from '../plan-strip.jsx';

const useP = makePersist('my-habits');
const LESSONS = [
    { page: 'index', title: 'المقدمة', quiz: Q0 },
    { page: 'first-law', title: 'القانون الأول', quiz: Q1 },
    { page: 'second-law', title: 'القانون الثاني', quiz: Q2 },
    { page: 'third-law', title: 'القانون الثالث', quiz: Q3 },
    { page: 'fourth-law', title: 'القانون الرابع', quiz: Q4 },
    { page: 'advanced-tactics', title: 'شلون تستمر', quiz: Q5 },
];
const pageHref = (p) => (p === 'index' ? 'intro.html' : `${p}.html`);
const get = (page, key, d) => store.get(`${page}:${key}`, d);
const S = (v) => (v === undefined || v === null ? '' : String(v)).trim();

// ---------- أيام الأسبوع ----------
const DAYS = [
    { i: 0, short: 'أحد', long: 'الأحد', ics: 'SU' }, { i: 1, short: 'اثنين', long: 'الاثنين', ics: 'MO' }, { i: 2, short: 'ثلاثاء', long: 'الثلاثاء', ics: 'TU' },
    { i: 3, short: 'أربعاء', long: 'الأربعاء', ics: 'WE' }, { i: 4, short: 'خميس', long: 'الخميس', ics: 'TH' }, { i: 5, short: 'جمعة', long: 'الجمعة', ics: 'FR' }, { i: 6, short: 'سبت', long: 'السبت', ics: 'SA' },
];
const ALL_DAYS = [0, 1, 2, 3, 4, 5, 6];
const wd = (d) => new Date(`${d}T12:00:00`).getDay();
const daysOf = (h) => (Array.isArray(h.days) && h.days.length ? h.days : ALL_DAYS);
const isDue = (h, d) => daysOf(h).includes(wd(d));
const daysLabel = (days) => {
    const ds = [...days].sort();
    if (ds.length === 7) return 'كل يوم';
    if (ds.join() === '0,1,2,3,4') return 'أيام الدوام (الأحد للخميس)';
    if (ds.join() === '5,6') return 'الويكند (الجمعة والسبت)';
    return ds.map((i) => DAYS[i].short).join('، ');
};
const fmtTime = (t) => {
    if (!t) return '';
    const [h, m] = t.split(':').map(Number);
    const ap = h < 4 ? 'بالليل' : h < 12 ? 'الصبح' : h < 15 ? 'الظهر' : h < 18 ? 'العصر' : h < 19 ? 'المغرب' : 'بالليل';
    return `${((h + 11) % 12) + 1}:${String(m).padStart(2, '0')} ${ap}`;
};
const EMOJIS = ['⭐', '📖', '🏃', '💧', '🤲', '🧘', '🥗', '💪', '😴', '📵', '✍️', '🧠'];
const BAD_EMOJI = [['📱', /سهر|تلفون|تيك|انستا|سناب|تطبيق|سوشال/], ['🚬', /دخ|زقار|سجاير|فيب/], ['🍩', /حلا|سكر|أكل|آكل|مطعم|شيبس|بيبسي/], ['🎮', /سوني|لعب|قيم/], ['💸', /فلوس|أصرف|شراء|أشتري/]];
// متى بدت العادة عنده: يوم ما ضافها أو أول علامة صح
const startOf = (h, checks) => [h.created, Object.keys(checks || {}).filter((k) => checks[k]).sort()[0]].filter(Boolean).sort()[0];
// يحجز مكان أطول جملة ممكنة، عشان علامة الصح ما تتحرك وقت الضغط لما يتبدل الكلام اللي فوقها
const Hold = ({ all, mid, children }) => <span className={`grid ${mid ? 'justify-items-center' : 'justify-items-start'}`}>{all.map((x) => <span key={x} aria-hidden="true" className="invisible" style={{ gridArea: '1/1' }}>{x}</span>)}<span className="min-w-0" style={{ gridArea: '1/1' }}>{children}</span></span>;
// إذا اختفى كرت من آخر الصفحة تقصر وتنزل القائمة، فنخلي القسم بطوله بس لين آخر اللي جدامه
const holdPage = (el) => { const s = el.closest('section'); if (s) s.style.minHeight = `${s.offsetHeight - Math.max(0, document.documentElement.scrollHeight - window.innerHeight - window.scrollY)}px`; };
const idLine = (id, n) => (n > 0 ? `أثبتّ لنفسك ${timesWord(n)} إنك ${yours(id)}` : `سجّلها وأثبت لنفسك إنك ${yours(id)}`);
const leftTitle = (n) => (n === 0 ? 'خلصت عاداتك!\u00a0🎉' : n === 1 ? 'باقي لك عادة وحدة' : n === 2 ? 'باقي لك عادتين' : `باقي لك ${n} عادات`);
const timesWord = (n) => (n === 1 ? 'مرة' : n === 2 ? 'مرتين' : `${n} ${n <= 10 ? 'مرات' : 'مرة'}`);

// ---------- تذكير بالكالندر ----------
const icsEscape = (t) => String(t).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n');
const nextStart = (days, time) => {
    // أول يوم مجدول من اليوم وطالع
    for (let k = 0; k < 7; k++) { const d = addDays(dayStr(), k); if (days.includes(wd(d))) return d; }
    return dayStr();
};
const rrule = (days) => (days.length === 7 ? 'FREQ=DAILY' : `FREQ=WEEKLY;BYDAY=${[...days].sort().map((i) => DAYS[i].ics).join(',')}`);
const stamp = (d, t) => `${d.replace(/-/g, '')}T${t.replace(':', '')}00`;
const tz = () => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone || 'Asia/Kuwait'; } catch { return 'Asia/Kuwait'; } };
// الوقت المحلي (تاريخ + ساعة) كتاريخ حقيقي، عشان نحسب UTC وفرق التوقيت صح
const localDate = (d, t, add = 0) => { const [y, mo, da] = d.split('-').map(Number); const [h, m] = t.split(':').map(Number); return new Date(y, mo - 1, da, h, m + add); };
const utcStamp = (d, t, add = 0) => localDate(d, t, add).toISOString().replace(/[-:]/g, '').replace(/\.\d+Z$/, 'Z');
const tzOffset = (d, t) => { let o = -localDate(d, t).getTimezoneOffset(); const g = o < 0 ? '-' : '+'; o = Math.abs(o); return g + String(Math.floor(o / 60)).padStart(2, '0') + String(o % 60).padStart(2, '0'); };
const REMIND_TEXT = 'وقت عادتك! بعد ما تخلص سجّلها بصفحة عاداتي: https://adat-academy.github.io/my-habits.html';
export const downloadIcs = (habit, { time, days, lead }) => {
    const start = nextStart(days, time);
    const now = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+Z$/, 'Z');
    const lines = [
        'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Adat Academy//AR', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH',
        // المنطقة الزمنية صريحة، عشان التقويم ما يحسب الوقت بتوقيت غرينتش ويزيد عليه
        `X-WR-TIMEZONE:${tz()}`, 'BEGIN:VTIMEZONE', `TZID:${tz()}`, 'BEGIN:STANDARD', 'DTSTART:19700101T000000',
        `TZOFFSETFROM:${tzOffset(start, time)}`, `TZOFFSETTO:${tzOffset(start, time)}`, 'END:STANDARD', 'END:VTIMEZONE',
        'BEGIN:VEVENT', `UID:habit-${habit.id}-${Date.now().toString(36)}@adat-academy.github.io`, `DTSTAMP:${now}`,
        `DTSTART;TZID=${tz()}:${stamp(start, time)}`, 'DURATION:PT15M', `RRULE:${rrule(days)}`,
        `SUMMARY:${icsEscape(`${habit.emoji || '⭐'} ${habit.name}`)}`,
        `DESCRIPTION:${icsEscape((PRAYERS[habit.prayer] ? `بعد صلاة ${PRAYERS[habit.prayer]}\n` : '') + (habit.twoMin ? `نسخة الدقيقتين: ${habit.twoMin}\n` : '') + REMIND_TEXT)}`,
        ...(lead > 0 ? ['BEGIN:VALARM', `TRIGGER:-PT${lead}M`, 'ACTION:DISPLAY', `DESCRIPTION:${icsEscape(habit.name)}`, 'END:VALARM'] : ['BEGIN:VALARM', 'TRIGGER:PT0M', 'ACTION:DISPLAY', `DESCRIPTION:${icsEscape(habit.name)}`, 'END:VALARM']),
        'END:VEVENT', 'END:VCALENDAR',
    ];
    const blob = new Blob([lines.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = `tathkeer-${habit.id}.ics`;
    document.body.appendChild(a); a.click(); a.remove();
};
const googleUrl = (habit, { time, days }) => {
    const start = nextStart(days, time);
    const q = new URLSearchParams({
        action: 'TEMPLATE', text: `${habit.emoji || '⭐'} ${habit.name}`,
        // بتوقيت UTC (Z) عشان ما يصير فرق ساعات، والنهاية تنحسب بتاريخها الصح حتى لو قبل نص الليل
        dates: `${utcStamp(start, time)}/${utcStamp(start, time, 15)}`,
        details: (PRAYERS[habit.prayer] ? `بعد صلاة ${PRAYERS[habit.prayer]}\n` : '') + (habit.twoMin ? `نسخة الدقيقتين: ${habit.twoMin}\n` : '') + REMIND_TEXT,
        recur: `RRULE:${rrule(days)}`, ctz: tz(),
    });
    return `https://calendar.google.com/calendar/render?${q.toString()}`;
};

// ---------- حساب السلاسل (على الأيام المجدولة بس) ----------
const streakInfo = (checks, h) => {
    const today = dayStr();
    const firstCheck = Object.keys(checks).filter((k) => checks[k]).sort()[0];
    const created = [h.created || today, firstCheck || today].sort()[0];
    const due = (d) => isDue(h, d);
    // السلسلة الحالية. نفس قاعدة الدرس «لا تفوتها مرتين»: يوم واحد يطوفك ما يكسرها، يومين ورا بعض يكسرونها
    let cur = 0, gap = 0;
    let d = today;
    if (!(due(d) && checks[d])) d = addDays(d, -1); // اليوم ما خلص للحين؟ عادي نبدأ من أمس
    for (let guard = 0; guard < 800 && d >= created; guard++) {
        if (due(d)) { if (checks[d]) { cur += 1; gap = 0; } else if (++gap > 1) break; }
        d = addDays(d, -1);
    }
    // أطول سلسلة
    let best = 0, run = 0; gap = 0;
    for (let x = created, g = 0; x <= today && g < 2000; x = addDays(x, 1), g++) {
        if (!due(x)) continue;
        if (checks[x]) { run += 1; gap = 0; best = Math.max(best, run); } else if (x !== today && ++gap > 1) run = 0;
    }
    best = Math.max(best, cur);
    const total = Object.keys(checks).filter((k) => checks[k]).length;
    // آخر يوم مجدول قبل اليوم
    let prev = addDays(today, -1), g2 = 0;
    while (!due(prev) && g2 < 7) { prev = addDays(prev, -1); g2++; }
    const warn = due(today) && !checks[today] && prev >= created && prev < today && !checks[prev];
    // كم مرة طافته ورا بعض لين اليوم
    let miss = 0;
    for (let x = prev, g3 = 0; warn && x >= created && g3 < 60; x = addDays(x, -1), g3++) { if (!due(x)) continue; if (checks[x]) break; miss += 1; }
    return { cur, best, total, doneToday: !!checks[today], dueToday: due(today), warn, prev, miss };
};

// ---------- نافذة منبثقة ----------
// نحفظ مكان آخر زر انضغط، عشان النافذة تطير منه لنص الشاشة
let lastPress = null;
let openSheets = 0;
// نبدأ الحركة من نفس نقطة اللمسة بالضبط
if (typeof document !== 'undefined') document.addEventListener('pointerdown', (e) => { const b = e.target.closest && e.target.closest('button,a'); if (b) lastPress = { left: e.clientX - 22, top: e.clientY - 22, width: 44, height: 44 }; }, true);
const reducedMotion = () => typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const Sheet = ({ title, onClose, children, labelId, spiral = false, tone = 'violet' }) => {
    const panel = useRef(null);
    const back = useRef(null);
    useEffect(() => {
        const k = (e) => { if (e.key === 'Escape') onClose(); };
        document.addEventListener('keydown', k);
        // نعد النوافذ المفتوحة، عشان الصفحة ما تبقى مقفلة إذا تسكرت وحدة والثانية توها فتحت
        openSheets += 1; document.body.style.overflow = 'hidden';
        // النافذة تصغر مع الكيبورد، فزر الحفظ ما يختفي وراه
        const vv = window.visualViewport, box = back.current;
        const fit = () => {
            if (!vv || !box || vv.scale > 1.05) return;
            const kb = window.innerHeight - vv.height > 120;
            box.style.top = kb ? `${vv.offsetTop}px` : ''; box.style.height = kb ? `${vv.height}px` : ''; box.style.bottom = kb ? 'auto' : '';
            box.toggleAttribute('data-kb', kb);
        };
        const near = () => { fit(); const a = document.activeElement; if (box && a && box.contains(a) && /INPUT|TEXTAREA/.test(a.tagName)) a.scrollIntoView({ block: 'nearest' }); };
        if (vv) { fit(); vv.addEventListener('resize', near); vv.addEventListener('scroll', fit); }
        return () => {
            document.removeEventListener('keydown', k);
            if (vv) { vv.removeEventListener('resize', near); vv.removeEventListener('scroll', fit); }
            openSheets -= 1; if (openSheets <= 0) { openSheets = 0; document.body.style.overflow = ''; }
        };
    }, []);
    useLayoutEffect(() => {
        const el = panel.current; if (!el || !el.animate) return;
        if (back.current) back.current.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, easing: 'ease-out' });
        if (reducedMotion()) return;
        const to = el.getBoundingClientRect();
        const from = lastPress && lastPress.width ? lastPress : { left: to.left + to.width / 2 - 30, top: to.top + to.height, width: 60, height: 40 };
        const dx = (from.left + from.width / 2) - (to.left + to.width / 2);
        const dy = (from.top + from.height / 2) - (to.top + to.height / 2);
        const sx = Math.max(0.12, from.width / to.width), sy = Math.max(0.06, from.height / to.height);
        if (spiral) {
            // مسار لولبي: يلف حول نص الشاشة ويقرب لين يوصل، وهو يدور ويكبر
            const dist = Math.hypot(dx, dy) || 1, a0 = Math.atan2(dy, dx), turns = 0.35, steps = 20, s0 = Math.max(0.12, Math.min(sx, 0.3));
            const frames = Array.from({ length: steps + 1 }, (_, i) => {
                const t = i / steps, e = 1 - Math.pow(1 - t, 2.4);
                const r = dist * (1 - e), a = a0 + e * turns * 2 * Math.PI;
                const sc = s0 + (1 - s0) * e;
                // قلبة وحدة بالعرض: يبين ظهر الورقة الملوّن، وبعدين وجهها
                const x = r * Math.cos(a), y = r * Math.sin(a) * 0.35 + (dy * (1 - e)) * 0.65;
                return { transform: `perspective(1100px) translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotateY(${((1 - t) * 180).toFixed(1)}deg) scale(${sc.toFixed(3)})`, opacity: Math.min(1, 0.5 + t * 2), offset: t };
            });
            const backEl = el.querySelector('.sheet-back');
            if (backEl) {
                // ظهر الورقة يبين لين ما تنقلب (نص الطريق تقريباً)
                const flipAt = 0.5;
                backEl.animate([{ opacity: 1 }, { opacity: 1, offset: flipAt }, { opacity: 0, offset: Math.min(1, flipAt + 0.02) }, { opacity: 0 }], { duration: 850, easing: 'linear', fill: 'forwards' });
            }
            el.animate(frames, { duration: 850, easing: 'linear' });
            const inner = el.querySelector('.sheet-body');
            if (inner) inner.animate([{ opacity: 0 }, { opacity: 0, offset: 0.5 }, { opacity: 1 }], { duration: 950, easing: 'ease-out' });
            lastPress = null;
            return;
        }
        el.animate([
            { transform: `translate(${dx}px, ${dy}px) scale(${sx}, ${sy})`, opacity: 0.35, borderRadius: '24px' },
            { transform: `translate(${dx * 0.08}px, ${dy * 0.08}px) scale(1.02)`, opacity: 1, offset: 0.75 },
            { transform: 'none', opacity: 1 },
        ], { duration: 560, easing: 'cubic-bezier(.2,.9,.25,1)' });
        const inner = el.querySelector('.sheet-body');
        if (inner) inner.animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 0, offset: 0.45 }, { opacity: 1, transform: 'none' }], { duration: 620, easing: 'ease-out' });
        lastPress = null;
    }, []);
    return createPortal(
        <div ref={back} className="sh-back fixed inset-0 z-[10001] flex items-center justify-center p-3 sm:p-6 bg-violet-950/60 md:backdrop-blur-sm" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }} role="dialog" aria-modal="true" aria-labelledby={labelId}>
            <div ref={panel} className="sh-panel relative bg-white w-full sm:max-w-lg max-h-[88vh] overflow-y-auto overscroll-contain rounded-[2rem] shadow-[0_40px_80px_-30px_rgba(46,16,101,.6)] p-5 md:p-7 origin-center">
                {spiral && <div aria-hidden="true" className={`sheet-back pointer-events-none absolute inset-0 z-10 rounded-[2rem] opacity-0 flex items-center justify-center text-6xl ${tone === 'rose' ? 'bg-gradient-to-br from-rose-500 via-rose-600 to-orange-500' : 'bg-gradient-to-br from-violet-600 via-violet-700 to-fuchsia-600'}`}><span className="opacity-90">{tone === 'rose' ? '🚫' : '✨'}</span></div>}
                <div className="sheet-body">
                    <div className="flex items-center justify-between mb-4">
                        <h3 id={labelId} className="text-xl md:text-2xl font-black text-violet-950">{title}</h3>
                        <button type="button" onClick={onClose} aria-label="سكّر" className="w-10 h-10 rounded-full bg-violet-50 hover:bg-violet-100 text-violet-500"><i className="fa-solid fa-xmark" aria-hidden="true"></i></button>
                    </div>
                    {children}
                </div>
            </div>
        </div>, document.body);
};

const DayPicker = ({ value, onChange }) => (
    <div>
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="أيام العادة">
            {DAYS.map((d) => {
                const on = value.includes(d.i);
                return <button key={d.i} type="button" aria-pressed={on} onClick={() => onChange(on ? (value.length > 1 ? value.filter((x) => x !== d.i) : value) : [...value, d.i].sort())}
                    className={`px-3 py-2 rounded-xl text-sm font-bold border-2 transition-colors ${on ? 'bg-violet-600 border-violet-600 text-white' : 'bg-white border-slate-200 text-slate-500 hover:border-violet-300'}`}>{d.short}</button>;
            })}
        </div>
        <div className="flex flex-wrap gap-2 mt-2 text-xs font-bold">
            {[['كل يوم', ALL_DAYS], ['أيام الدوام', [0, 1, 2, 3, 4]], ['الويكند', [5, 6]]].map(([l, v]) => (
                <button key={l} type="button" onClick={() => onChange(v)} className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-violet-50 text-slate-600 hover:text-violet-700">{l}</button>
            ))}
        </div>
    </div>
);

// «بعد أي صلاة»: اسم بس، والوقت يحطه المستخدم
export const PRAYERS = { fajr: 'الفجر', dhuhrain: 'الظهرين', ishaain: 'العشائين', dhuhr: 'الظهر', asr: 'العصر', maghrib: 'المغرب', isha: 'العشاء' };
const PR3 = ['fajr', 'dhuhrain', 'ishaain'];
const PR5 = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];
const PR_ICON = { fajr: 'fa-cloud-sun', dhuhrain: 'fa-sun', ishaain: 'fa-moon', dhuhr: 'fa-sun', asr: 'fa-sun', maghrib: 'fa-cloud-sun', isha: 'fa-moon' };
const LEADS = [[0, 'وقتها بالضبط'], [5, 'قبل 5 دقايق'], [15, 'قبل ربع ساعة'], [30, 'قبل نص ساعة']];

// ---------- إضافة / تعديل عادة ----------
const HabitSheet = ({ initial, onSave, onClose, onDelete }) => {
    const [f, setF] = useState(() => ({ name: '', emoji: emojiOf(initial && initial.name), twoMin: '', time: '', ...initial, days: daysOf(initial || {}) }));
    const [picked, setPicked] = useState(!!(initial && initial.id)); // إذا اختار الشكل بنفسه ما نغيره
    const [askDel, setAskDel] = useState(false);
    const up = (k, v) => setF((x) => ({ ...x, [k]: v }));
    const editing = !!(initial && initial.id);
    const [when, setWhen] = useState(() => (initial && !initial.prayer && (initial.time || initial.stack || initial.said) ? 'other' : 'prayer'));
    const [five, setFive] = useState(() => !!store.get('my-habits:prayer5', false) || (initial && ['dhuhr', 'asr', 'maghrib', 'isha'].includes(initial.prayer)));
    const setFiveP = (v) => { setFive(v); store.set('my-habits:prayer5', v); if (f.prayer && !(v ? PR5 : PR3).includes(f.prayer)) up('prayer', ''); };
    return (
        <Sheet spiral title={editing ? 'عدّل العادة' : 'عادة يديدة ✨'} onClose={onClose} labelId="habit-sheet-t">
            <form onSubmit={(e) => { e.preventDefault(); const { said, ...rest } = f; if (S(f.name)) onSave({ ...rest, name: S(f.name), twoMin: S(f.twoMin), reward: S(f.reward), prayer: when === 'prayer' ? (f.prayer || '') : '' }); }} className="space-y-5">
                <div>
                    <label htmlFor="hs-name" className="block font-black text-slate-700 mb-2">شنو العادة؟</label>
                    <input id="hs-name" autoFocus={!TOUCH} type="text" maxLength={60} value={f.name} onChange={(e) => { const v = e.target.value; setF((x) => ({ ...x, name: v, emoji: picked ? x.emoji : emojiOf(v) })); }} placeholder="مثال: أقرا 10 صفحات" className="w-full p-3.5 rounded-xl border-2 border-slate-200 focus:border-violet-500 outline-none font-bold text-lg" />
                </div>
                <div>
                    <span className="block font-black text-slate-700 mb-2">اختار لها شكل</span>
                    <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label="رمز العادة">
                        {EMOJIS.map((em) => <button key={em} type="button" role="radio" aria-checked={f.emoji === em} onClick={() => { setPicked(true); up('emoji', em); }} className={`w-11 h-11 rounded-xl text-xl border-2 ${f.emoji === em ? 'border-violet-500 bg-violet-50' : 'border-transparent bg-slate-100 hover:bg-slate-200'}`}>{em}</button>)}
                    </div>
                </div>
                <div>
                    <label htmlFor="hs-two" className="block font-black text-slate-700 mb-1">نسخة الدقيقتين <span className="text-slate-500 font-bold text-sm">(اختياري)</span></label>
                    <p className="text-xs text-slate-500 font-medium mb-2">أصغر نسخة من العادة تسويها حتى بأسوأ يوم. مثال: «أقرا صفحة وحدة».</p>
                    <input id="hs-two" type="text" maxLength={60} value={f.twoMin} onChange={(e) => up('twoMin', e.target.value)} placeholder="مثال: أفتح الكتاب وأقرا صفحة" className="w-full p-3 rounded-xl border-2 border-slate-200 focus:border-violet-500 outline-none font-bold" />
                </div>
                <div>
                    <label htmlFor="hs-reward" className="block font-black text-slate-700 mb-1">مكافأتك بعدها <span className="text-slate-500 font-bold text-sm">(اختياري)</span></label>
                    <p className="text-xs text-slate-500 font-medium mb-2">شي بسيط تحبه. نذكرك فيه لما تحط علامة صح.</p>
                    <input id="hs-reward" type="text" maxLength={60} value={f.reward || ''} onChange={(e) => up('reward', e.target.value)} placeholder="مثال: أشرب شي أحبه" className="w-full p-3 rounded-xl border-2 border-slate-200 focus:border-violet-500 outline-none font-bold" />
                </div>
                <div>
                    <span className="block font-black text-slate-700 mb-2">أي أيام؟</span>
                    <DayPicker value={f.days} onChange={(v) => up('days', v)} />
                </div>
                <fieldset>
                    <legend className="block font-black text-slate-700 mb-2">متى بتسويها؟</legend>
                    <div className="grid grid-cols-2 gap-1 bg-slate-100 rounded-2xl p-1 mb-3" role="radiogroup" aria-label="متى بتسويها">
                        {[['prayer', 'بعد الصلاة'], ['other', 'بوقت أو عادة ثانية']].map(([k, l]) => <button key={k} type="button" role="radio" aria-checked={when === k} onClick={() => setWhen(k)} className={`min-h-[44px] rounded-xl font-black text-sm transition-colors ${when === k ? 'bg-white text-violet-700 shadow-sm' : 'text-slate-500'}`}>{l}</button>)}
                    </div>
                    {when === 'prayer' ? (<>
                        <div className={`grid gap-2 ${five ? 'grid-cols-5' : 'grid-cols-3'}`} role="radiogroup" aria-label="بعد أي صلاة">
                            {(five ? PR5 : PR3).map((p) => <button key={p} type="button" role="radio" aria-checked={f.prayer === p} onClick={() => up('prayer', f.prayer === p ? '' : p)}
                                className={`min-h-[64px] rounded-2xl border-2 font-black flex flex-col items-center justify-center gap-1 transition-colors ${five ? 'text-xs' : 'text-sm'} ${f.prayer === p ? 'border-violet-500 bg-violet-50 text-violet-800' : 'border-slate-200 bg-white text-slate-700'}`}>
                                <i className={`fa-solid ${PR_ICON[p]} ${f.prayer === p ? 'text-violet-600' : 'text-slate-400'}`} aria-hidden="true"></i>{PRAYERS[p]}</button>)}
                        </div>
                        <button type="button" onClick={() => setFiveP(!five)} className="w-full min-h-[44px] mt-1 text-violet-700 font-black text-sm">{five ? 'رجّعها ثلاث (الظهرين والعشائين)' : 'تصلي كل صلاة بوقتها؟ اعرض الخمس صلوات'}</button>
                        {f.prayer && S(f.name) && <p className="bg-slate-50 rounded-xl px-4 py-3 font-bold text-slate-600 text-sm leading-relaxed">«بعد ما أصلي <span className="text-violet-700">{PRAYERS[f.prayer]}</span>، راح <span className="text-violet-700">{S(f.name)}</span>.»</p>}
                    </>) : (
                        <div className="space-y-3">
                            <div className="flex gap-2 items-center">
                                <label htmlFor="hs-time" className="font-black text-slate-600 text-sm">الساعة</label>
                                <input id="hs-time" type="time" value={f.time} onChange={(e) => up('time', e.target.value)} className="p-3 rounded-xl border-2 border-slate-200 focus:border-violet-500 outline-none font-bold text-lg" />
                                {f.time && <button type="button" onClick={() => up('time', '')} className="text-sm font-bold text-slate-500 hover:text-rose-600 px-2 min-h-[44px]">بدون وقت</button>}
                            </div>
                            {S(f.said) && !f.time && <p className="text-sm font-bold text-violet-700">كتبت بالدرس: «{S(f.said)}». حدد الساعة هني، الصبح ولا بالليل.</p>}
                            <div>
                                <label htmlFor="hs-stack" className="block font-black text-slate-600 text-sm mb-1">أو بعد عادة ثانية <span className="text-slate-500 font-bold">(اختياري)</span></label>
                                <input id="hs-stack" type="text" maxLength={60} value={f.stack || ''} onChange={(e) => up('stack', e.target.value)} placeholder="مثال: بعد ما أشرب قهوتي" className="w-full p-3 rounded-xl border-2 border-slate-200 focus:border-violet-500 outline-none font-bold" />
                            </div>
                        </div>
                    )}
                </fieldset>
                <div className="flex gap-2 pt-1">
                    <button type="submit" disabled={!S(f.name)} className="flex-1 bg-violet-700 hover:bg-violet-800 disabled:opacity-50 text-white font-black py-4 rounded-2xl text-lg">{editing ? 'احفظ التعديل' : 'ضيف العادة'}</button>
                    <button type="button" onClick={onClose} className="px-5 bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold rounded-2xl">إلغاء</button>
                </div>
                {editing && onDelete && (
                    <div className="border-t border-slate-100 pt-4 text-center">
                        {askDel ? (
                            <div className="flex gap-2 justify-center items-center flex-wrap">
                                <span className="font-bold text-slate-600 text-sm">بتنمسح العادة وكل سجلها. أكيد؟</span>
                                <button type="button" onClick={onDelete} className="bg-rose-600 text-white font-bold px-4 py-2 rounded-xl text-sm">إي، امسحها</button>
                                <button type="button" onClick={() => setAskDel(false)} className="text-slate-500 font-bold px-3 py-2 text-sm">لا</button>
                            </div>
                        ) : (
                            <button type="button" onClick={() => setAskDel(true)} className="text-rose-500 hover:text-rose-700 font-bold text-sm"><i className="fa-solid fa-trash ml-1" aria-hidden="true"></i> امسح العادة</button>
                        )}
                    </div>
                )}
            </form>
        </Sheet>
    );
};

// ---------- التذكير بالكالندر ----------
const ReminderSheet = ({ habit, onClose, onSaveTime }) => {
    const [time, setTime] = useState(habit.time || '20:00');
    const [days, setDays] = useState(daysOf(habit));
    const [lead, setLead] = useState(habit.lead !== undefined ? habit.lead : 5);
    const [done, setDone] = useState('');
    const isApple = /iphone|ipad|ipod|macintosh/i.test(navigator.userAgent);
    const save = () => onSaveTime({ time, days, lead });
    return (
        <Sheet title="🔔 تذكير بالتقويم" onClose={onClose} labelId="rem-sheet-t">
            <p className="font-black text-violet-700 bg-violet-50 rounded-xl px-4 py-3 mb-5">{habit.emoji || '⭐'} {habit.name}</p>
            <div className="space-y-5">
                <div>
                    <label htmlFor="rs-time" className="block font-black text-slate-700 mb-2">الساعة كم؟</label>
                    <input id="rs-time" type="time" value={time} onChange={(e) => setTime(e.target.value || time)} className="p-3 rounded-xl border-2 border-slate-200 focus:border-violet-500 outline-none font-black text-2xl" />
                    <span className="mr-3 font-bold text-slate-500">{fmtTime(time)}</span>
                </div>
                <div>
                    <span className="block font-black text-slate-700 mb-2">أي أيام؟</span>
                    <DayPicker value={days} onChange={setDays} />
                </div>
                <div>
                    <span className="block font-black text-slate-700 mb-2">ينبهك متى؟</span>
                    <div className="grid grid-cols-2 gap-2">
                        {LEADS.map(([v, l]) => <button key={v} type="button" aria-pressed={lead === v} onClick={() => setLead(v)} className={`p-2.5 rounded-xl font-bold text-sm border-2 ${lead === v ? 'bg-violet-600 border-violet-600 text-white' : 'bg-white border-slate-200 text-slate-600'}`}>{l}</button>)}
                    </div>
                </div>
                <p className="text-sm font-bold text-slate-600 bg-slate-50 rounded-xl p-3">📅 {daysLabel(days)}، الساعة {fmtTime(time)}{lead ? `، والتنبيه ${LEADS.find((x) => x[0] === lead)[1]}` : ''}.</p>
                <div className="grid gap-2">
                    <button type="button" onClick={() => { save(); downloadIcs(habit, { time, days, lead }); setDone(isApple ? 'ios' : 'file'); }} className="w-full bg-slate-900 hover:bg-violet-600 text-white font-black py-4 rounded-2xl flex items-center justify-center gap-2">
                        <i className={`fa-brands ${isApple ? 'fa-apple' : 'fa-windows'}`} aria-hidden="true"></i> {isApple ? 'ضيفها لتقويم الآيفون / الماك' : 'نزّل ملف التقويم (Outlook / Apple)'}
                    </button>
                    <a href={googleUrl(habit, { time, days })} target="_blank" rel="noopener" onClick={() => { save(); setDone('google'); }} className="w-full bg-white border-2 border-slate-200 hover:border-violet-400 text-slate-700 font-black py-4 rounded-2xl flex items-center justify-center gap-2">
                        <i className="fa-brands fa-google text-violet-500" aria-hidden="true"></i> ضيفها لـ Google Calendar
                    </a>
                </div>
                {done && (
                    <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl p-4 text-sm font-bold leading-relaxed animate-in" role="status">
                        {done === 'ios' && <p>✅ إذا طلع لك «إضافة كل الأحداث» أو «Add All» اضغطه، وبعدين اختار التقويم.</p>}
                        {done === 'file' && <p>✅ افتح الملف اللي نزل، وبيضيف الموعد للتقويم.</p>}
                        {done === 'google' && <p>✅ بتنفتح صفحة Google Calendar والموعد جاهز، اضغط «Save / حفظ».</p>}
                        <p className="mt-1 text-emerald-800 font-medium">💡 إذا ضفتها قبل بوقت ثاني، امسح الموعد القديم من التقويم عشان ما يتكرر.</p>
                    </div>
                )}
            </div>
        </Sheet>
    );
};

// ---------- تذكير بعد إضافة عادة يديدة ----------
const QUICK_TIMES = [['الصبح', '07:00'], ['الظهر', '13:00'], ['العصر', '17:00'], ['الليل', '21:00']];
const RemindPrompt = ({ habit, onClose, onSaveTime }) => {
    const [time, setTime] = useState(habit.time || '');
    const [done, setDone] = useState('');
    const days = daysOf(habit), all = days.length === 7;
    const ua = navigator.userAgent, isApple = /iphone|ipad|ipod|macintosh/i.test(ua), first = /android|Instagram|Barcelona|FBAN|FBAV|FB_IAB|TikTok|musical_ly|Snapchat|Twitter/i.test(ua) ? 'google' : 'file'; // متصفح الانستقرام وغيره ما ينزّل ملفات
    const save = () => onSaveTime({ time, days, lead: 5 });
    const go = (way) => { save(); if (way === 'google') window.open(googleUrl(habit, { time, days }), '_blank', 'noopener'); else downloadIcs(habit, { time, days, lead: 5 }); setDone(way); };
    return (
        <Sheet title={all ? 'نذكّرك فيها كل يوم؟' : 'نذكّرك فيها بأيامها؟'} onClose={onClose} labelId="rp-t">
            <p className="-mt-3 mb-4 text-emerald-700 font-black text-sm flex items-center gap-1.5"><i className="fa-solid fa-circle-check" aria-hidden="true"></i> انحفظت عادتك</p>
            <div className="bg-slate-50 rounded-2xl p-3.5 flex items-center gap-3 mb-4">
                <span className="w-11 h-11 shrink-0 rounded-xl bg-white flex items-center justify-center text-2xl" aria-hidden="true">{habit.emoji || '⭐'}</span>
                <span className="flex-1 min-w-0"><span className="block font-black text-slate-900 [overflow-wrap:anywhere]">{habit.name}</span><span className="block text-sm font-bold text-slate-500">{[daysLabel(days), time ? fmtTime(time) : PRAYERS[habit.prayer] && `بعد ${PRAYERS[habit.prayer]}`].filter(Boolean).join(' · ')}</span></span>
            </div>
            {done ? (
                <div className="bg-violet-50 border border-violet-200 text-violet-900 rounded-xl p-3.5 text-base font-bold leading-relaxed animate-in" role="status">
                    <p className="font-black text-emerald-700 mb-1 flex items-center gap-1.5"><i className="fa-solid fa-circle-check" aria-hidden="true"></i> باقي خطوة وحدة</p>
                    {done === 'google' ? <p>انفتحت لك صفحة التقويم والموعد جاهز فيها. اضغط «حفظ».</p> : isApple ? <p>إذا طلع لك «إضافة كل الأحداث» أو «Add All» اضغطه، واختار التقويم.</p> : <p>نزل لك ملف الموعد. افتحه، وينضاف لتقويمك.</p>}
                    <button type="button" onClick={onClose} className="mt-3 w-full min-h-[48px] rounded-xl bg-violet-700 hover:bg-violet-800 text-white font-black">تم</button>
                </div>
            ) : (<>
                {!habit.time && (
                    <div className="mb-4">
                        <label htmlFor="rp-time" className="block font-black text-slate-700 mb-2">{isPrayer(habit.name) ? 'اختار وقت الصلاة اللي تطوفك أكثر:' : 'الساعة كم نذكّرك؟'}</label>
                        <div className="grid grid-cols-4 gap-1.5 mb-2">
                            {QUICK_TIMES.map(([l, v]) => <button key={v} type="button" aria-pressed={time === v} onClick={() => setTime(v)} className={`min-h-[44px] rounded-xl border-2 font-black text-sm transition-colors ${time === v ? 'border-violet-600 bg-violet-50 text-violet-700' : 'border-slate-200 bg-white text-slate-600'}`}>{l}</button>)}
                        </div>
                        <input id="rp-time" type="time" value={time} onChange={(e) => setTime(e.target.value)} className="w-full min-h-[48px] px-3 rounded-xl border-2 border-slate-200 focus:border-violet-500 outline-none font-black text-lg bg-white" />
                    </div>
                )}
                <p className="text-slate-600 font-bold text-base leading-relaxed mb-4">نحطها لك بتقويم تلفونك، ويطلع لك تنبيه قبل وقتها بخمس دقايق.</p>
                <button type="button" disabled={!time} onClick={() => go(first)} className="w-full min-h-[58px] bg-violet-700 hover:bg-violet-800 disabled:opacity-40 text-white font-black text-lg rounded-2xl flex items-center justify-center gap-2 transition-colors"><i className="fa-solid fa-bell" aria-hidden="true"></i> {all ? 'ذكّرني كل يوم' : 'ذكّرني بأيامها'}</button>
                <button type="button" onClick={onClose} className="mt-2 w-full min-h-[48px] text-slate-600 hover:text-slate-800 font-black">لا، مو الحين</button>
                {time && <button type="button" onClick={() => go(first === 'google' ? 'file' : 'google')} className="block mx-auto min-h-[44px] text-violet-700 font-bold text-sm underline underline-offset-4">{first === 'google' ? 'تقويمي مو Google' : 'تقويمي Google'}</button>}
                {!habit.isBad && <p className="text-center text-slate-500 font-bold text-xs mt-1">وتلقى «تذكير» كل ما ضغطت على العادة.</p>}
            </>)}
        </Sheet>
    );
};

// ---------- حلقة التقدم ----------
const Ring = ({ value, total, size = 92 }) => {
    const r = size / 2 - 8, c = 2 * Math.PI * r, p = total ? value / total : 0;
    return (
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true" className="shrink-0" dir="ltr">
            <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgba(255,255,255,.2)" strokeWidth="9" />
            <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#fcd34d" strokeWidth="9" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - p)} transform={`rotate(-90 ${size / 2} ${size / 2})`} style={{ transition: 'stroke-dashoffset .6s' }} />
            <text x="50%" y="54%" textAnchor="middle" dominantBaseline="middle" direction="ltr" lang="en" style={{ fontFeatureSettings: "\"locl\" 0" }} fill="#fff" fontWeight="900" fontSize={size / 4}>{total ? `${value}/${total}` : '—'}</text>
        </svg>
    );
};

const Gem = ({ on = true, s = 14, c = '#FCD34D', ring = '#fff' }) => <svg width={s} height={Math.round(s * 1.3)} viewBox="0 0 30 39" aria-hidden="true" style={{ display: 'inline-block', verticalAlign: '-2px' }}><path d="M15 2 L28 19.5 L15 37 L2 19.5 Z" fill={on ? c : 'none'} stroke={on ? c : ring} strokeWidth="2.6" strokeLinejoin="round" opacity={on || ring !== '#fff' ? 1 : 0.35} /></svg>;

const SetRow = ({ id, icon, title, sub, danger = false, open, onToggle, children }) => (
    <div id={id} className="scroll-mt-32 border-b border-slate-100 last:border-0">
        <button type="button" aria-expanded={open} aria-controls={`set-${id}`} onClick={onToggle} className="w-full min-h-[60px] flex items-center gap-3 text-right py-2">
            <span className={`w-10 h-10 shrink-0 rounded-xl flex items-center justify-center ${danger ? 'bg-rose-50 text-rose-600' : 'bg-violet-50 text-violet-700'}`} aria-hidden="true"><i className={`fa-solid ${icon}`}></i></span>
            <span className="flex-1 min-w-0"><span className={`block font-black ${danger ? 'text-rose-700' : 'text-slate-900'}`}>{title}</span>{sub && <span className="block text-slate-500 font-bold text-xs mt-0.5">{sub}</span>}</span>
            <i className={`fa-solid fa-chevron-down text-slate-400 text-xs transition-transform ${open ? 'rotate-180' : ''}`} aria-hidden="true"></i>
        </button>
        {open && <div id={`set-${id}`} className="pb-5 pt-1">{children}</div>}
    </div>
);

const Section = ({ icon, title, sub, children, id }) => (
    <section id={id} className="bg-white p-5 md:p-8 rounded-3xl border border-slate-200 shadow-sm">
        <h2 className="text-xl md:text-2xl font-black text-slate-800 mb-1 flex items-center gap-2"><i className={`fa-solid ${icon} text-violet-600`} aria-hidden="true"></i> {title}</h2>
        {sub && <p className="text-slate-500 font-medium text-sm md:text-base mb-5">{sub}</p>}
        {children}
    </section>
);

// ================= تطمين الخصوصية =================
const PrivacyNote = ({ dark = false, children }) => (
    <p className={`flex items-start gap-2 text-xs md:text-sm font-bold leading-relaxed rounded-xl px-3 py-2.5 ${dark ? 'bg-white/10 text-violet-100' : 'bg-emerald-50 text-emerald-800 border border-emerald-200'}`}>
        <i className="fa-solid fa-lock mt-0.5 shrink-0" aria-hidden="true"></i>
        <span>{children || <>اكتب على راحتك: كل اللي تكتبه هني محفوظ على جهازك، <strong>وما يشوفه أحد غيرك، حتى إحنا</strong>.</>}</span>
    </p>
);

// ================= بطاقة تصميم العادة (القوانين الأربعة) =================
const LAW_COLORS = ['bg-sky-50 border-sky-200', 'bg-rose-50 border-rose-200', 'bg-emerald-50 border-emerald-200', 'bg-amber-50 border-amber-200'];
// بالجوال والآيباد ما نطلع الكيبورد تلقائياً، عشان ما يغطي النافذة وهي تطلع
const TOUCH = typeof window !== 'undefined' && !!window.matchMedia && window.matchMedia('(pointer: coarse)').matches;

const Field = ({ id, label, hint, value, onChange, ph, autoFocus }) => (
    <div>
        <label htmlFor={id} className="block font-black text-slate-700 text-sm mb-1">{label}</label>
        {hint && <p className="text-xs text-slate-500 font-medium mb-1.5">{hint}</p>}
        <input id={id} autoFocus={autoFocus && !TOUCH} type="text" maxLength={90} value={value || ''} onChange={(e) => onChange(e.target.value)} placeholder={ph} className="w-full p-3 rounded-xl border-2 border-slate-200 bg-white focus:border-violet-500 outline-none font-bold" />
    </div>
);
// تعديل سطر واحد بمكانه
const LineEdit = ({ id, label, ph, value, onSave, onCancel }) => {
    const [v, setV] = useState(value || '');
    return (
        <form className="mt-2" onSubmit={(e) => { e.preventDefault(); onSave(S(v)); }}>
            <label htmlFor={id} className="block text-sm font-black text-slate-700 mb-1">{label}</label>
            <input id={id} type="text" maxLength={60} value={v} onChange={(e) => setV(e.target.value)} placeholder={`مثال: ${ph}`} className="w-full p-3 rounded-xl border-2 border-slate-200 bg-white focus:border-violet-500 outline-none font-bold" />
            <div className="flex gap-2 mt-2">
                <button type="submit" className="flex-1 min-h-[46px] bg-violet-700 hover:bg-violet-800 text-white font-black rounded-xl">احفظ</button>
                <button type="button" onClick={onCancel} className="px-5 min-h-[46px] bg-white border border-violet-200 text-violet-700 font-black rounded-xl">إلغاء</button>
            </div>
        </form>
    );
};
// حط علامة صح: وقت مكافأته. يختفي بروحه، إلا إذا قاعد يعدل
const RewardCard = ({ h, reward, onSave, onHide }) => {
    const [edit, setEdit] = useState(false);
    useEffect(() => { if (edit) return undefined; const t = setTimeout(onHide, 9000); return () => clearTimeout(t); }, [edit, reward]);
    return (
        <div className="mt-3 bg-violet-50 border border-violet-200 rounded-2xl px-4 py-3" role="group" aria-label={`مكافأة ${h.name}`}>
            <div className="flex items-start gap-2">
                <p className="flex-1 font-bold text-slate-800 text-[15px] leading-relaxed" role="status">كفو! الحين وقت مكافأتك.{!edit && <span className="block font-black text-violet-800 mt-1">{reward}</span>}</p>
                <button type="button" onClick={onHide} aria-label="سكّر المكافأة" className="shrink-0 w-11 h-11 -mt-1 -ml-2 rounded-full text-slate-500 hover:bg-violet-100"><i className="fa-solid fa-xmark" aria-hidden="true"></i></button>
            </div>
            {edit ? <LineEdit id={`rw-${h.id}`} label="شنو مكافأتك الصغيرة بعدها؟" ph="أشرب شي أحبه" value={reward} onSave={(v) => { onSave(v); setEdit(false); }} onCancel={() => setEdit(false)} />
                : <button type="button" onClick={() => setEdit(true)} className="mt-2 min-h-[44px] px-4 bg-white border border-violet-200 hover:border-violet-400 text-violet-700 font-black rounded-xl text-sm">غيّرها</button>}
        </div>
    );
};
// طافه يوم؟ نذكره بأصغر نسخة كتبها، ويقدر يغيرها أو يسكر التذكير أو يصلح التسجيل
const MissCard = ({ h, small, prev, miss, cur, today, onSmall, onForgot, onHide }) => {
    const [edit, setEdit] = useState(false);
    const day = prev === addDays(today, -1) ? 'أمس' : `يوم ${DAYS[wd(prev)].long}`;
    return (
        <div className="mt-3 bg-violet-50 border border-violet-200 rounded-2xl px-4 py-3" role="group" aria-label={`رجعة ${h.name}`}>
            <div className="flex items-start gap-2">
                <p className="flex-1 font-bold text-slate-800 text-[15px] leading-relaxed" role="status">{isPrayer(h.name) ? (miss > 1 ? 'ما سجلتها كم يوم. ارجع لها من صلاتك الياية.' : `${day} ما سجلتها. ارجع لها من صلاتك الياية.`) : miss > 1 ? 'طافتك كم مرة، عادي. المهم ترجع اليوم.' : cur > 1 ? `${day} طافتك، عادي. سلسلتك ${countDays(cur)} ما انكسرت، سوّها اليوم.` : `${day} طافتك، عادي. المهم ترجع اليوم.`}{!edit && small && <span className="block font-black text-violet-800 mt-1">{isPrayer(h.name) ? 'تجهّز لها' : 'ارجع بـ'}: {small}</span>}</p>
                <button type="button" onClick={onHide} aria-label="سكّر التذكير لليوم" className="shrink-0 w-11 h-11 -mt-1 -ml-2 rounded-full text-slate-500 hover:bg-violet-100"><i className="fa-solid fa-xmark" aria-hidden="true"></i></button>
            </div>
            {edit ? (
                <LineEdit id={`miss-${h.id}`} label={isPrayer(h.name) ? 'شنو يجهّزك لها قبل الأذان؟' : 'شنو أصغر نسخة تقدر تسويها اليوم؟'} ph={isPrayer(h.name) ? 'أتوضا قبل الأذان' : 'أقرا صفحة وحدة'} value={small} onSave={(v) => { onSmall(v); setEdit(false); }} onCancel={() => setEdit(false)} />
            ) : (
                <div className="flex flex-wrap gap-2 mt-2">
                    <button type="button" onClick={() => setEdit(true)} className="min-h-[44px] px-4 bg-white border border-violet-200 hover:border-violet-400 text-violet-700 font-black rounded-xl text-sm">{small ? 'غيّرها' : isPrayer(h.name) ? 'اختار شي يجهّزك لها' : 'اختار أصغر نسخة'}</button>
                    <button type="button" onClick={onForgot} className="min-h-[44px] px-4 bg-white border border-violet-200 hover:border-violet-400 text-violet-700 font-black rounded-xl text-sm">سويتها {day} ونسيت أسجلها</button>
                </div>
            )}
        </div>
    );
};
// تعديل صف من "خطتي" بمكانه، ويتغير بالدرس بعد
const PlanSheet = ({ row, onClose, onSave }) => {
    const [vals, setVals] = useState(() => row.f.map(([, k, field]) => { const v = store.get(k, field ? {} : ''); return seen((field ? (v || {})[field] : v) ?? ''); }));
    const set = (n, v) => setVals(vals.map((x, i) => (i === n ? v : x)));
    return (
        <Sheet title={row.t} onClose={onClose} labelId="plan-sheet">
            <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); onSave(vals); }}>
                {row.f.map(([label, , , ph, isNum], n) => (
                    <div key={label}>
                        <label htmlFor={`pl-${n}`} className="block font-black text-slate-700 text-sm mb-1">{label}</label>
                        <input id={`pl-${n}`} type={isNum ? 'number' : 'text'} inputMode={isNum ? 'decimal' : undefined} min={isNum ? 0 : undefined} step={isNum ? 'any' : undefined} maxLength={160} value={vals[n]} onChange={(e) => set(n, e.target.value)} placeholder={`مثال: ${ph}`} className="w-full p-3 rounded-xl border-2 border-slate-200 bg-white focus:border-violet-500 outline-none font-bold" />
                    </div>
                ))}
                <button type="submit" className="w-full min-h-[52px] bg-violet-700 hover:bg-violet-800 text-white font-black rounded-2xl">احفظ</button>
                <p className="text-sm font-bold text-slate-500 text-center">ويتغير بالدرس هم. <a href={row.href} className="text-violet-700 underline underline-offset-4">افتح خطوته بالدرس</a></p>
            </form>
        </Sheet>
    );
};
export const designSentence = (h) => {
    const parts = [];
    if (S(h.stack)) parts.push(`بعد ما ${S(h.stack)}`);
    let core = willDo(h.name);
    if (PRAYERS[h.prayer]) core += ` بعد صلاة ${PRAYERS[h.prayer]}`;
    if (h.time) core += ` الساعة ${fmtTime(h.time)}`;
    if (S(h.place)) core += ` ${inPlace(h.place)}`;
    parts.push(core);
    return parts.join('، ');
};
const designScore = (h) => ['stack', 'place', 'env', 'bundle', 'twoMin', 'reward', 'identity'].filter((k) => S(h[k])).length + (h.time ? 1 : 0);
const DesignSheet = ({ habit, focus, defIdentity, onSave, onClose }) => {
    const [f, setF] = useState(() => ({ identity: defIdentity || '', ...habit }));
    const up = (k) => (v) => setF((x) => ({ ...x, [k]: v }));
    return (
        <Sheet title={`🧩 صمّم «${habit.name}»`} onClose={onClose} labelId="design-t">
            <p className="text-sm text-slate-500 font-medium mb-4">طبّق القوانين الأربعة على عادتك. عبّ اللي تقدر عليه، مو لازم الكل.</p>
            <form onSubmit={(e) => { e.preventDefault(); onSave(f); }} className="space-y-4">
                <div className="rounded-2xl border-2 bg-violet-50 border-violet-200 p-4 space-y-3">
                    <p className="font-black text-violet-800">منو أبي أصير</p>
                    <Field id="d-id" label="منو بتصير إذا ثبتت؟ «أنا شخص ...»" value={f.identity} onChange={up('identity')} ph="مثال: يقرا / رياضي / يحافظ على صلاته" autoFocus={focus === 'identity'} />
                </div>
                <div className={`rounded-2xl border-2 p-4 space-y-3 ${LAW_COLORS[0]}`}>
                    <p className="font-black text-sky-800">1. خلها واضحة 👀</p>
                    <Field id="d-stack" label="نظام اللصقة: بعد ما ..." hint="شي تسويه كل يوم أصلاً، ويذكرك بعادتك." value={f.stack} onChange={up('stack')} ph="أصلي الفجر / أشرب قهوتي / أوصل البيت" autoFocus={focus === 'stack'} />
                    <Field id="d-place" label="وين بالضبط؟" value={f.place} onChange={up('place')} ph="على مكتبي / بالصالة" autoFocus={focus === 'place'} />
                    <Field id="d-env" label="شنو بتحط جدام عينك عشان تتذكرها؟" value={f.env} onChange={up('env')} ph="الكتاب على المخدة" autoFocus={focus === 'env'} />
                </div>
                <div className={`rounded-2xl border-2 p-4 space-y-3 ${LAW_COLORS[1]}`}>
                    <p className="font-black text-rose-800">2. خلها مشوّقة ✨</p>
                    <Field id="d-bundle" label="الخلطة: شنو تحب تسوي وياها أو بعدها؟" hint="شي تحبه، عشان تتحمس لها." value={f.bundle} onChange={up('bundle')} ph="أسمع البودكاست اللي أحبه" autoFocus={focus === 'bundle'} />
                </div>
                <div className={`rounded-2xl border-2 p-4 space-y-3 ${LAW_COLORS[2]}`}>
                    <p className="font-black text-emerald-800">3. خلها سهلة ⚡</p>
                    <Field id="d-two" label="نسخة الدقيقتين" hint="أصغر نسخة تسويها حتى بأسوأ يوم." value={f.twoMin} onChange={up('twoMin')} ph="أقرا صفحة وحدة" autoFocus={focus === 'twoMin'} />
                </div>
                <div className={`rounded-2xl border-2 p-4 space-y-3 ${LAW_COLORS[3]}`}>
                    <p className="font-black text-amber-800">4. خلها ممتعة 🎁</p>
                    <Field id="d-reward" label="مكافأتك الصغيرة بعدها" value={f.reward} onChange={up('reward')} ph="كوب شاي / 10 دقايق لعب" autoFocus={focus === 'reward'} />
                </div>
                <div className="bg-slate-900 text-white rounded-2xl p-4">
                    <p className="text-xs font-bold text-slate-400 mb-1">خطتك بجملة:</p>
                    <p className="font-black leading-relaxed">«{designSentence(f)}»{S(f.bundle) ? ` ومعاها ${S(f.bundle)}` : ''}{S(f.reward) ? `، وبعدها ${S(f.reward)}` : ''}.</p>
                    {S(f.identity) && <p className="text-amber-300 font-bold text-sm mt-2">كل مرة أسويها، أثبت لنفسي إني شخص {S(f.identity)}</p>}
                </div>
                <div className="flex gap-2">
                    <button type="submit" className="flex-1 bg-violet-700 hover:bg-violet-800 text-white font-black py-4 rounded-2xl">احفظ التصميم</button>
                    <button type="button" onClick={onClose} className="px-5 bg-slate-100 text-slate-600 font-bold rounded-2xl">إلغاء</button>
                </div>
            </form>
        </Sheet>
    );
};

// ================= ليش وقفت؟ =================
const REASONS = [
    { k: 'forgot', icon: '🤔', t: 'نسيتها', law: 0, title: 'القانون الأول: خلها واضحة', why: 'إذا نسيتها، معناه ما في شي واضح يذكرك فيها.', fixes: [['design', 'stack', '🔗 اربطها بعادة ثابتة (نظام اللصقة)'], ['design', 'env', '👀 حط شي يذكرك جدام عينك'], ['remind', null, '🔔 حط لها تذكير بالتقويم']] },
    { k: 'nomood', icon: '😒', t: 'ما كان لي خاطر', law: 1, title: 'القانون الثاني: خلها مشوّقة', why: 'إذا ما تشتهيها، اربطها بشي تحبه، وغير نظرتك لها.', fixes: [['design', 'bundle', '✨ سوّ لها خلطة'], ['design', 'identity', 'ذكّر نفسك منو تبي تصير'], ['tip', 'قول لنفسك «عندي فرصة أسويها» بدال «لازم أسويها».', '💬 غيّر الكلام اللي تقوله لنفسك']] },
    { k: 'hard', icon: '😩', t: 'صعبة / ما عندي وقت', law: 2, title: 'القانون الثالث: خلها سهلة', why: 'العادة الكبيرة تثقل عليك. صغّرها لين تصير سهلة وما لك عذر.', fixes: [['two', null, '⚡ صغّرها لنسخة الدقيقتين'], ['tip', 'جهّز اللي تحتاجه من الليلة اللي قبل، عشان أول خطوة تكون جاهزة.', '🧰 قلل الخطوات قبلها']] },
    { k: 'boring', icon: '🥱', t: 'مملة / ما شفت فايدة', law: 3, title: 'القانون الرابع: خلها ممتعة', why: 'نتيجة العادة الزينة تتأخر، وإنت تبي شي الحين. فخذ بعدها مكافأة صغيرة على طول.', fixes: [['design', 'reward', '🎁 حط مكافأة صغيرة بعدها'], ['tip', 'سجّلها هني كل مرة، وشوف كم يوم ورا بعض سويتها. لما تشوف تقدمك بعينك، هذي بروحها مكافأة.', '🔥 تابع سلسلتك']] },
    { k: 'tired', icon: '😴', t: 'تعبان / يومي خربان', law: 2, title: 'لا تخليها تطوف مرتين', why: 'كلنا تمر علينا أيام تعب. بهالأيام سوّ أصغر نسخة، المهم ما تطوفك يومين ورا بعض.', fixes: [['two', null, '⚡ حدد نسخة الدقيقتين للأيام الشينة']] },
    { k: 'schedule', icon: '🔄', t: 'وقتها ما يناسبني', law: 0, title: 'غيّر الوقت أو الأيام', why: 'يمكن الوقت أو الأيام اللي اخترتها ما تناسبك. عدّلها وكمّل.', fixes: [['edit', null, '⏰ عدّل الوقت والأيام']] },
];
const WhySheet = ({ habit, onClose, onAction, onLog }) => {
    const [r, setR] = useState(null);
    const [two, setTwo] = useState(habit.twoMin || '');
    const [tip, setTip] = useState('');
    const pick = (x) => { setR(x); onLog(x.k); };
    return (
        <Sheet title="🩺 ليش وقفت؟" onClose={onClose} labelId="why-t">
            {!r ? (
                <>
                    <p className="font-bold text-slate-600 mb-4">عادي، كلنا نوقف. خل نعرف السبب ونصلّحه، بدال ما نلوم نفسنا. شنو أقرب سبب لـ «{habit.name}»؟</p>
                    <div className="grid grid-cols-2 gap-2">
                        {REASONS.map((x) => <button key={x.k} type="button" onClick={() => pick(x)} className="p-4 rounded-2xl border-2 border-slate-200 hover:border-violet-400 hover:bg-violet-50 text-right"><span className="text-2xl block mb-1">{x.icon}</span><span className="font-black text-slate-800">{x.t}</span></button>)}
                    </div>
                </>
            ) : (
                <div className="space-y-4 animate-in">
                    <div className={`rounded-2xl border-2 p-4 ${LAW_COLORS[r.law]}`}>
                        <p className="font-black text-slate-800 mb-1">{r.title}</p>
                        <p className="font-medium text-slate-700 leading-relaxed">{r.why}</p>
                    </div>
                    <p className="font-black text-slate-700">جرّب واحد من هذي:</p>
                    <div className="space-y-2">
                        {r.fixes.map(([kind, arg, label]) => (
                            kind === 'two' ? (
                                <form key={label} onSubmit={(e) => { e.preventDefault(); if (S(two)) { onAction('two', S(two)); } }} className="rounded-2xl border-2 border-emerald-200 bg-emerald-50 p-3 space-y-2">
                                    <label htmlFor="why-two" className="font-black text-emerald-800 block">{label}</label>
                                    <div className="flex gap-2"><input id="why-two" value={two} onChange={(e) => setTwo(e.target.value)} placeholder="مثال: أقرا صفحة وحدة" className="flex-1 min-w-0 p-3 rounded-xl border-2 border-emerald-200 bg-white font-bold outline-none focus:border-emerald-500" /><button type="submit" disabled={!S(two)} className="bg-emerald-600 text-white font-black px-4 rounded-xl disabled:opacity-50">احفظ</button></div>
                                </form>
                            ) : kind === 'tip' ? (
                                <button key={label} type="button" onClick={() => setTip(arg)} className="w-full text-right p-4 rounded-2xl border-2 border-slate-200 hover:border-violet-400 font-bold text-slate-700">{label}</button>
                            ) : (
                                <button key={label} type="button" onClick={() => onAction(kind, arg)} className="w-full text-right p-4 rounded-2xl border-2 border-slate-200 hover:border-violet-400 hover:bg-violet-50 font-bold text-slate-700 flex justify-between items-center">{label}<i className="fa-solid fa-chevron-left text-slate-400" aria-hidden="true"></i></button>
                            )
                        ))}
                    </div>
                    {tip && <p className="bg-violet-50 text-violet-800 font-bold rounded-xl p-4 leading-relaxed animate-in">💡 {tip}</p>}
                    <button type="button" onClick={() => { setR(null); setTip(''); }} className="text-sm font-bold text-slate-500 hover:text-slate-800">← سبب ثاني</button>
                </div>
            )}
        </Sheet>
    );
};

// ================= العادات الشينة =================
// «وحدة» تنحفظ مثل ما هي (المحفوظ عند الزاير ما يتغير)، ونبين لها كلام يديد بس
const feelText = (x) => String(x || '').replace(/^😔 وحدة$/, '😔 قاعد بروحي');
const FEELINGS = ['😐 ملل', '😰 توتر', '😴 تعب', '😔 وحدة', '👥 مع الربع', '📱 عادة بس', '😠 زعل', '🎉 مستانس'];
const FEEL_SAY = { '😐 ملل': 'لما تكون ملان', '😰 توتر': 'لما تكون متوتر', '😴 تعب': 'لما تكون تعبان', '😔 وحدة': 'لما تكون قاعد بروحك', '👥 مع الربع': 'لما تكون ويا ربعك', '📱 عادة بس': 'لأنك متعوّد عليها', '😠 زعل': 'لما تكون زعلان', '🎉 مستانس': 'لما تكون مستانس' };
const cleanDays = (b) => {
    const last = (b.slips || []).map((x) => x.d).sort().slice(-1)[0];
    const from = last || b.started || dayStr();
    let n = 0, d = from; while (d < dayStr() && n < 5000) { d = addDays(d, 1); n += 1; }
    return { days: n, since: from, hadSlip: !!last };
};
const bestClean = (b) => {
    const pts = [b.started || dayStr(), ...(b.slips || []).map((x) => x.d).sort(), dayStr()];
    let best = 0;
    for (let i = 1; i < pts.length; i++) { let n = 0, d = pts[i - 1]; while (d < pts[i] && n < 5000) { d = addDays(d, 1); n += 1; } best = Math.max(best, i === pts.length - 1 ? n : n - 1); }
    return Math.max(best, 0);
};
const topOf = (arr) => { const c = {}; arr.filter(Boolean).forEach((x) => { c[x] = (c[x] || 0) + 1; }); return Object.entries(c).sort((a, b) => b[1] - a[1])[0]; };
const hourBand = (h) => (h < 6 ? 'آخر الليل' : h < 12 ? 'الصبح' : h < 16 ? 'الظهر' : h < 19 ? 'العصر' : 'بالليل');

const BadSheet = ({ initial, onSave, onClose, onDelete }) => {
    const [f, setF] = useState(() => ({ name: '', emoji: '🚫', cost: '', invisible: '', unattractive: '', difficult: '', unsatisfying: '', instead: '', partner: '', ...initial }));
    const [askDel, setAskDel] = useState(false);
    const up = (k) => (v) => setF((x) => ({ ...x, [k]: v }));
    const editing = !!(initial && initial.id);
    return (
        <Sheet spiral tone="rose" title={editing ? 'شلون بتركها' : 'عادة أبي أتركها'} onClose={onClose} labelId="bad-t">
            <form onSubmit={(e) => { e.preventDefault(); if (S(f.name)) onSave({ ...f, name: S(f.name) }); }} className="space-y-4">
                <PrivacyNote />
                <Field id="b-name" label="شنو العادة؟" value={f.name} onChange={up('name')} ph="مثال: أقعد على التلفون قبل النوم" autoFocus={!editing} />
                <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label="رمز العادة">
                    {['🚫', '📱', '🚬', '🍩', '🎮', '😴', '💸', '🗣️'].map((em) => <button key={em} type="button" role="radio" aria-checked={f.emoji === em} onClick={() => up('emoji')(em)} className={`w-11 h-11 rounded-xl text-xl border-2 ${f.emoji === em ? 'border-rose-500 bg-rose-50' : 'border-transparent bg-slate-100'}`}>{em}</button>)}
                </div>
                <Field id="b-cost" label="ليش تبي تتركها؟" value={f.cost} onChange={up('cost')} ph="مثال: تاخذ من نومي كل ليلة" />
                <p className="font-black text-slate-700 pt-2">أربع أشياء تسهّل عليك تتركها. عبّ اللي تقدر عليه:</p>
                <div className={`rounded-2xl border-2 p-4 space-y-3 ${LAW_COLORS[0]}`}><Field id="b-inv" label="1. خلها مخفية: شلون تبعد اللي يذكرك فيها؟" value={f.invisible} onChange={up('invisible')} ph="أحط التلفون بعيد عن الفراش" /></div>
                <div className={`rounded-2xl border-2 p-4 space-y-3 ${LAW_COLORS[1]}`}><Field id="b-una" label="2. خلها منفّرة: شنو بتخسر منها؟" value={f.unattractive} onChange={up('unattractive')} ph="أقوم تعبان ويخترب يومي" /></div>
                <div className={`rounded-2xl border-2 p-4 space-y-3 ${LAW_COLORS[2]}`}><Field id="b-dif" label="3. خلها صعبة: شنو بيصعّبها؟" value={f.difficult} onChange={up('difficult')} ph="أطلع التطبيق من الشاشة الرئيسية" /></div>
                <div className={`rounded-2xl border-2 p-4 space-y-3 ${LAW_COLORS[3]}`}><Field id="b-uns" label="4. احسب خسارتها: شكثر تخسر منها بالسنة؟" value={f.unsatisfying} onChange={up('unsatisfying')} ph="مثال: 180 ساعة / 250 دينار" /></div>
                <Field id="b-ins" label="شنو تسوي بدالها؟" value={f.instead} onChange={up('instead')} ph="مثال: أقرا صفحتين" />
                <Field id="b-par" label="منو يسألك عنها؟" value={f.partner} onChange={up('partner')} ph="مثال: أخوي، كل أسبوع" />
                <div className="flex gap-2">
                    <button type="submit" disabled={!S(f.name)} className="flex-1 bg-rose-600 hover:bg-rose-700 disabled:opacity-50 text-white font-black py-4 rounded-2xl">{editing ? 'احفظ' : 'ابدأ العداد'}</button>
                    <button type="button" onClick={onClose} className="px-5 bg-slate-100 text-slate-600 font-bold rounded-2xl">إلغاء</button>
                </div>
                {editing && (askDel ? (
                    <div className="flex gap-2 justify-center items-center flex-wrap"><span className="font-bold text-slate-600 text-sm">بتنمسح وكل سجلها. أكيد؟</span><button type="button" onClick={onDelete} className="bg-rose-600 text-white font-bold px-4 py-2 rounded-xl text-sm">إي</button><button type="button" onClick={() => setAskDel(false)} className="text-slate-500 font-bold px-3 py-2 text-sm">لا</button></div>
                ) : <button type="button" onClick={() => setAskDel(true)} className="block mx-auto text-rose-500 font-bold text-sm"><i className="fa-solid fa-trash ml-1" aria-hidden="true"></i> امسحها</button>)}
            </form>
        </Sheet>
    );
};

const SlipSheet = ({ bad, onSave, onClose }) => {
    const [feel, setFeel] = useState('');
    const [where, setWhere] = useState('');
    const [note, setNote] = useState('');
    const [when, setWhen] = useState('now');
    return (
        <Sheet title="رجعت لها؟ نبدأ من يديد 🤍" onClose={onClose} labelId="slip-t">
            <div className="mb-3"><PrivacyNote>محد بيشوف اللي تكتبه هني غيرك، حتى إحنا. خلك صريح ويا نفسك، هذا اللي يفيدك.</PrivacyNote></div>
            <p className="font-medium text-slate-600 mb-4 leading-relaxed">المهم نفهم <strong>شنو خلاك ترجع لها</strong>، عشان المرة الياية تكون جاهز. سجّل بسرعة:</p>
            <form onSubmit={(e) => { e.preventDefault(); const d = when === 'now' ? dayStr() : addDays(dayStr(), -1); onSave({ d, h: when === 'now' ? new Date().getHours() : null, feel, where: S(where), note: S(note) }); }} className="space-y-4">
                <div className="flex gap-2">
                    {[['now', 'اليوم'], ['yest', 'أمس']].map(([v, l]) => <button key={v} type="button" aria-pressed={when === v} onClick={() => setWhen(v)} className={`flex-1 py-2.5 rounded-xl font-bold border-2 ${when === v ? 'bg-slate-900 border-slate-900 text-white' : 'border-slate-200 text-slate-600'}`}>{l}</button>)}
                </div>
                <div>
                    <span className="block font-black text-slate-700 text-sm mb-2">شنو كنت تحس قبلها؟</span>
                    <div className="flex flex-wrap gap-1.5">{FEELINGS.map((x) => <button key={x} type="button" aria-pressed={feel === x} onClick={() => setFeel(feel === x ? '' : x)} className={`px-3 py-2 rounded-xl text-sm font-bold border-2 ${feel === x ? 'bg-rose-600 border-rose-600 text-white' : 'bg-white border-slate-200 text-slate-600'}`}>{feelText(x)}</button>)}</div>
                </div>
                <Field id="s-where" label="وين كنت؟" value={where} onChange={setWhere} ph="بالفراش / بالسيارة / بالدوام" />
                <Field id="s-note" label="ملاحظة (اختياري)" value={note} onChange={setNote} ph="شنو اللي صار؟" />
                <button type="submit" className="w-full bg-slate-900 hover:bg-slate-800 text-white font-black py-4 rounded-2xl">سجّل وكمّل</button>
            </form>
        </Sheet>
    );
};

const BadList = ({ bads, setBads, onFlash, skip }) => {
    const [edit, setEdit] = useState(null);
    const [slip, setSlip] = useState(null);
    const O = (k) => store.get(k, {}) || {};
    const i1 = O('first-law:invert'), i2 = O('second-law:invert'), i4 = O('fourth-law:invert'), fr = O('third-law:friction'), yr = (n) => (Number(n) || 0) * (Number(i4.times) || 0) * 52;
    const mine = S(i1.habit) || S(i2.habit), kd = Math.round(yr(i4.kd)), hrs = Math.round(yr(i4.mins) / 60);
    const cost = [kd > 0 && `${kd.toLocaleString('en-US')} دينار`, hrs > 0 && `${hrs.toLocaleString('en-US')} ساعة`].filter(Boolean).join(' و');
    const ready = mine && mine !== skip && !bads.some((b) => S(b.name) === mine) ? { name: mine, emoji: (BAD_EMOJI.find(([, re]) => re.test(mine)) || ['🚫'])[0], invisible: S(i1.hide), unattractive: [i2.c1, i2.c2, i2.c3].map(S).filter(Boolean).join('، '), difficult: S(fr.bad), cost: cost && `${cost} بالسنة` } : null;
    const save = (f) => {
        if (f.id) setBads(bads.map((b) => (b.id === f.id ? { ...b, ...f } : b)));
        else setBads([...bads, { ...f, id: Date.now().toString(36), started: dayStr(), slips: [] }]);
        setEdit(null); onFlash(f.id ? 'انحفظت الخطة ✅' : 'بدا العداد 💪');
    };
    return (
        <section aria-labelledby="bad-h" className="space-y-4">
            <div className="flex items-center justify-between gap-3 px-1">
                <div className="min-w-0">
                    <h2 id="bad-h" className="text-xl md:text-2xl font-black text-slate-800">عادات أبي أتركها</h2>
                    <p className="text-slate-600 font-bold text-sm mt-0.5">كم يوم صار لك بدونها. وإذا رجعت لها، سجّل السبب.</p>
                </div>
                {bads.length > 0 && bads.length < 3 && <button type="button" onClick={() => setEdit({})} className="shrink-0 min-h-[44px] bg-violet-700 hover:bg-violet-800 text-white font-black px-4 rounded-2xl shadow-md flex items-center gap-2 text-sm"><i className="fa-solid fa-plus" aria-hidden="true"></i> عادة أتركها</button>}
            </div>
            {bads.length === 0 && (
                <div className="text-center bg-white border-2 border-dashed border-slate-300 rounded-3xl p-8">
                    <div className="w-16 h-16 mx-auto mb-3 rounded-2xl bg-violet-50 text-violet-700 flex items-center justify-center text-2xl" aria-hidden="true"><i className="fa-solid fa-ban"></i></div>
                    <p className="font-black text-slate-700 text-lg mb-4">فيه عادة تبي تتخلص منها؟</p>
                    {ready && (
                        <div className="bg-violet-50 border border-violet-200 rounded-2xl p-4 text-right mb-4">
                            <p className="text-xs font-black text-violet-700 mb-1">كتبتها بالدروس</p>
                            <p className="font-black text-slate-900 text-lg">{ready.name}</p>
                            {ready.invisible && <p className="text-sm font-bold text-slate-600">{ready.invisible}</p>}
                            <button type="button" onClick={() => setEdit(ready)} className="mt-3 w-full min-h-[48px] bg-violet-700 hover:bg-violet-800 text-white font-black rounded-xl">ضيفها وابدأ العداد</button>
                        </div>
                    )}
                    {ready ? <button type="button" onClick={() => setEdit({})} className="min-h-[44px] text-violet-700 font-black px-4">+ أو ضيف عادة ثانية</button>
                        : <a href="khitta.html#tark" className="min-h-[52px] inline-flex items-center gap-2 bg-violet-700 hover:bg-violet-800 text-white font-black px-6 rounded-2xl">سو خطة تركها <i className="fa-solid fa-chevron-left text-xs" aria-hidden="true"></i></a>}
                </div>
            )}
            {bads.map((b, bi) => {
                const c = cleanDays(b), best = bestClean(b);
                const slips = b.slips || [];
                const tf = topOf(slips.map((x) => x.feel)), tw = topOf(slips.map((x) => x.where)), th = topOf(slips.filter((x) => x.h !== null && x.h !== undefined).map((x) => hourBand(x.h)));
                const week = slips.filter((x) => x.d > addDays(dayStr(), -7)).length;
                const plan = [['مخفية', b.invisible], ['منفّرة', b.unattractive], ['صعبة', b.difficult], ['خسارتها', b.unsatisfying], ['بدالها', b.instead], ['يسألك عنها', b.partner]].filter((x) => S(x[1]));
                return (
                    <article key={b.id} style={{ '--i': bi }} className="bd-card rounded-3xl overflow-hidden bg-white border border-slate-200 shadow-[0_12px_30px_-24px_rgba(76,29,149,.45)]">
                        <div className="text-white p-4 md:p-5 flex items-center gap-3" style={{ background: 'linear-gradient(160deg, #2E1065 0%, #1E0B45 100%)' }}>
                            <span className="w-12 h-12 md:w-14 md:h-14 shrink-0 rounded-2xl bg-violet-300/15 flex items-center justify-center text-2xl md:text-3xl" aria-hidden="true">{b.emoji || '🚫'}</span>
                            <div className="flex-1 min-w-0"><p className="font-black text-lg leading-snug">{b.name}</p>{S(b.cost) && <p className="text-violet-300 text-xs font-bold mt-0.5">{S(b.cost)}</p>}</div>
                            <div className="text-center shrink-0"><p key={c.days} className="hc-pop text-4xl md:text-5xl font-black leading-none tabular-nums text-amber-300">{c.days}</p><p className="text-[11px] font-bold text-violet-300 mt-1">يوم بدونها</p></div>
                        </div>
                        <div className="p-4 space-y-3">
                            <div className="grid grid-cols-3 gap-1.5">
                                {[[best, 'أطول فترة'], [week, 'رجعت لها هالأسبوع'], [slips.length, 'كل المرات']].map(([v, l]) => <div key={l} className="bg-violet-50 rounded-xl py-2 px-1 text-center"><p className="font-black text-lg text-slate-800 tabular-nums leading-tight">{v}</p><p className="text-[11px] font-black text-slate-600">{l}</p></div>)}
                            </div>
                            {(tf || tw || th) && slips.length >= 2 && (
                                <div className="bg-amber-50 rounded-xl px-3 py-2.5">
                                    <p className="text-xs font-black text-amber-800">متى ترجع لها أكثر؟</p>
                                    <p className="text-sm font-bold text-amber-900 leading-relaxed">{[tf && FEEL_SAY[tf[0]] && `أكثر شي ${FEEL_SAY[tf[0]]}`, tw && inPlace(tw[0]), th && `وقت ${th[0]}`].filter(Boolean).join('، ')}. جهّز خطتك لهاللحظات بالذات.</p>
                                </div>
                            )}
                            {plan.length > 0 ? (
                                <ul className="text-sm font-bold text-slate-800 space-y-1.5">{plan.map(([l, x]) => <li key={l} className="flex gap-2 items-baseline"><span className="shrink-0 w-16 text-[11px] font-black text-violet-700">{l}</span><span className="min-w-0">{x}</span></li>)}</ul>
                            ) : <p className="bg-slate-50 border border-dashed border-violet-200 rounded-xl p-3 text-center text-sm font-bold text-slate-600">ما كتبت شلون بتتركها للحين</p>}
                            <button type="button" aria-pressed={b.ok === dayStr()} onClick={() => { const on = b.ok === dayStr(); setBads(bads.map((x) => (x.id === b.id ? { ...x, ok: on ? '' : dayStr() } : x))); if (!on) sparkle(); }} className={`w-full min-h-[50px] font-black rounded-xl transition-colors ${b.ok === dayStr() ? 'bg-emerald-50 text-emerald-800 border-2 border-emerald-300' : 'bg-violet-700 hover:bg-violet-800 text-white'}`}>{b.ok === dayStr() ? 'كفو، اليوم مشى بدونها' : 'اليوم ما سويتها'}</button>
                            <div className="flex gap-2">
                                <button type="button" onClick={() => setSlip(b)} className="flex-1 min-h-[46px] bg-slate-100 hover:bg-slate-200 text-slate-800 font-black rounded-xl text-sm">رجعت لها</button>
                                <button type="button" onClick={() => setEdit(b)} className={`flex-1 min-h-[46px] px-2 leading-tight font-black rounded-xl text-sm ${plan.length ? 'bg-white border-2 border-violet-200 hover:border-violet-400 text-violet-700' : 'bg-violet-700 hover:bg-violet-800 text-white'}`}>{plan.length ? 'شلون بتركها' : 'اكتب شلون بتتركها'}</button>
                            </div>
                        </div>
                    </article>
                );
            })}
            {edit && <BadSheet initial={edit} onClose={() => setEdit(null)} onSave={save} onDelete={() => { setBads(bads.filter((x) => x.id !== edit.id)); setEdit(null); onFlash('انمسحت'); }} />}
            {slip && <SlipSheet bad={slip} onClose={() => setSlip(null)} onSave={(x) => { setBads(bads.map((b) => (b.id === slip.id ? { ...b, ok: '', slips: [...(b.slips || []), x] } : b))); setSlip(null); onFlash('انسجلت. ابدأ من يديد الحين 💪'); }} />}
        </section>
    );
};

// ================= محاسبة النفس قبل النوم =================
const nightDay = () => (new Date().getHours() < 4 ? addDays(dayStr(), -1) : dayStr()); // بعد نص الليل تنحسب لليوم اللي طاف
const HADITH_M = { text: 'ليس منّا من لم يحاسب نفسه في كلّ يوم، فإن عمل حسناً استزاد الله، وإن عمل سيّئاً استغفر الله منه وتاب إليه.', by: 'الإمام الكاظم (عليه السلام)', src: 'الكافي، ج٢، ص٤٥٣' };
const muhasabaStreak = (m) => {
    let d = nightDay(); if (!m[d]) d = addDays(d, -1);
    let n = 0; while (m[d] && n < 3000) { n += 1; d = addDays(d, -1); }
    return n;
};
const MuhasabaSheet = ({ day, entry, summary, onSave, onClose }) => {
    // اللي يكتبه ينحفظ وهو يكتب، فإذا تسكرت الورقة أو جاه اتصال يرجع ويلقاه
    const [f, setF] = useState(() => { const w = store.get('my-habits:muhDraft', null); return { good: '', short: '', tomorrow: '', thanks: false, istighfar: false, ...entry, ...(w && w.day === day ? w.f : {}) }; });
    const up = (k) => (v) => setF((x) => { const n = { ...x, [k]: v }; store.set('my-habits:muhDraft', { day, f: n }, true); return n; });
    const label = day === dayStr() ? 'الليلة' : `ليلة ${DAYS[wd(day)].long}`;
    return (
        <Sheet title={`🌙 محاسبة ${label}`} onClose={onClose} labelId="m-t">
            <blockquote className="bg-violet-950 text-violet-50 rounded-2xl p-4 mb-4">
                <p className="font-bold leading-loose" style={{ fontFamily: 'Amiri, serif', fontSize: '1.15rem' }}>«{HADITH_M.text}»</p>
                <footer className="text-xs text-violet-300 font-bold mt-2">{HADITH_M.by}، {HADITH_M.src}</footer>
            </blockquote>
            <div className="mb-4"><PrivacyNote>محاسبتك سر بينك وبين الله عز وجل. <strong>ما يقدر يقراها أحد غيرك، حتى إحنا</strong>.</PrivacyNote></div>
            {summary.length > 0 && (
                <div className="bg-slate-50 rounded-2xl p-3 mb-4">
                    <p className="text-xs font-black text-slate-500 mb-2">يومك بالأرقام:</p>
                    <ul className="text-sm font-bold space-y-1">{summary.map((x) => <li key={x.k} className={x.ok ? 'text-emerald-700' : 'text-slate-500'}>{x.ok ? '✅' : '▫️'} {x.t}</li>)}</ul>
                </div>
            )}
            <form onSubmit={(e) => { e.preventDefault(); store.set('my-habits:muhDraft', null, true); onSave({ ...f, good: S(f.good), short: S(f.short), tomorrow: S(f.tomorrow), at: Date.now() }); }} className="space-y-4">
                <div className="rounded-2xl border-2 border-emerald-200 bg-emerald-50 p-4 space-y-2">
                    <label htmlFor="m-good" className="font-black text-emerald-800 block">🤲 شنو سويت زين اليوم؟</label>
                    <p className="text-xs font-bold text-emerald-800">احمد الله عليه، واطلب منه الزيادة.</p>
                    <textarea id="m-good" rows={2} value={f.good} onChange={(e) => up('good')(e.target.value)} placeholder="ساعدت أهلي / صليت بوقتها / قريت 10 صفحات" className="w-full p-3 rounded-xl border-2 border-emerald-200 bg-white font-bold outline-none focus:border-emerald-500" />
                    <label className="flex items-center gap-2 font-bold text-emerald-800 text-sm"><input type="checkbox" checked={!!f.thanks} onChange={(e) => up('thanks')(e.target.checked)} className="w-5 h-5 accent-emerald-600" /> حمدت الله وطلبت الزيادة</label>
                </div>
                <div className="rounded-2xl border-2 border-rose-200 bg-rose-50 p-4 space-y-2">
                    <label htmlFor="m-short" className="font-black text-rose-800 block">🌧️ بشنو قصّرت؟</label>
                    <p className="text-xs font-bold text-rose-800">لا تقسى على نفسك: استغفر، وتعلّم منه.</p>
                    <textarea id="m-short" rows={2} value={f.short} onChange={(e) => up('short')(e.target.value)} placeholder="أجلت شغلي / عصبت على أخوي" className="w-full p-3 rounded-xl border-2 border-rose-200 bg-white font-bold outline-none focus:border-rose-500" />
                    <label className="flex items-center gap-2 font-bold text-rose-800 text-sm"><input type="checkbox" checked={!!f.istighfar} onChange={(e) => up('istighfar')(e.target.checked)} className="w-5 h-5 accent-rose-600" /> استغفرت وتبت</label>
                </div>
                <div className="rounded-2xl border-2 border-violet-200 bg-violet-50 p-4 space-y-2">
                    <label htmlFor="m-tom" className="font-black text-violet-800 block">🌅 شنو أغيّر باجر عشان أتحسن؟</label>
                    <input id="m-tom" type="text" maxLength={120} value={f.tomorrow} onChange={(e) => up('tomorrow')(e.target.value)} placeholder="أنام قبل 12 / أبدأ بالدراسة أول شي" className="w-full p-3 rounded-xl border-2 border-violet-200 bg-white font-bold outline-none focus:border-violet-500" />
                </div>
                <button type="submit" className="w-full bg-violet-700 hover:bg-violet-800 text-white font-black py-4 rounded-2xl text-lg">احفظ المحاسبة وتصبح على خير 🌙</button>
            </form>
        </Sheet>
    );
};

// ================= المراجعة الأسبوعية =================
const weekStart = (d) => addDays(d, -wd(d)); // الأحد
const WeeklyReview = ({ habits, checks, bads, muh, reviews, setReviews, onFlash }) => {
    const ws = weekStart(dayStr());
    const days = Array.from({ length: 7 }, (_, i) => addDays(ws, i)).filter((d) => d <= dayStr());
    const [f, setF] = useState(() => ({ well: '', notWell: '', change: '', ...(reviews[ws] || {}) }));
    useEffect(() => { setF({ well: '', notWell: '', change: '', ...(reviews[ws] || {}) }); }, [ws]);
    const stats = habits.map((h) => {
        const from = startOf(h, checks[h.id]) || ws, due = days.filter((d) => d >= from && isDue(h, d)); const done = due.filter((d) => (checks[h.id] || {})[d]).length;
        return { h, due: due.length, done, pct: due.length ? Math.round((done / due.length) * 100) : null };
    });
    const nights = days.filter((d) => muh[d]).length, began = [...habits.map((h) => startOf(h, checks[h.id]) || ws), ...bads.map((b) => b.started || ws), ...Object.keys(muh)].sort()[0] || dayStr(), live = days.filter((d) => d >= began).length;
    const slips = bads.reduce((n, b) => n + (b.slips || []).filter((x) => x.d >= ws).length, 0);
    const past = Object.keys(reviews).filter((k) => k !== ws).sort().reverse().slice(0, 6);
    const prevChange = past[0] && S(reviews[past[0]].change);
    return (
        <section className="bg-white p-5 md:p-8 rounded-3xl border border-slate-200 shadow-sm">
            <h2 className="text-xl md:text-2xl font-black text-slate-800 mb-1 flex items-center gap-2"><i className="fa-solid fa-clipboard-check text-violet-500" aria-hidden="true"></i> مراجعة الأسبوع</h2>
            <p className="text-slate-500 font-medium text-sm md:text-base mb-5">من الأحد {new Date(`${ws}T12:00:00`).toLocaleDateString('ar-KW-u-nu-latn', { day: 'numeric', month: 'long' })}. شوف شنو تكمل عليه، وشنو توقفه، وشنو تعلمت.</p>
            {prevChange && <p className="mb-4 bg-violet-50 text-violet-800 font-bold rounded-xl p-3 text-sm">📌 الأسبوع اللي طاف قلت بتغير: «{prevChange}». سويتها؟</p>}
            <div className="grid grid-cols-3 gap-2 md:gap-3 mb-5">
                <div className="bg-violet-50 rounded-2xl px-1.5 py-3 md:p-4 text-center"><p className="text-2xl md:text-3xl font-black text-violet-700">{stats.filter((x) => x.pct !== null).length ? Math.round(stats.filter((x) => x.pct !== null).reduce((a, x) => a + x.pct, 0) / stats.filter((x) => x.pct !== null).length) : 0}%</p><p className="text-xs font-black text-slate-600">التزامك</p></div>
                <div className="bg-violet-50 rounded-2xl px-1.5 py-3 md:p-4 text-center"><p className="text-2xl md:text-3xl font-black text-slate-800">{nights}/{live}</p><p className="text-xs font-black text-slate-600">ليالي المحاسبة</p></div>
                <div className="bg-violet-50 rounded-2xl px-1.5 py-3 md:p-4 text-center"><p className="text-2xl md:text-3xl font-black text-slate-800">{slips}</p><p className="text-xs font-black text-slate-600">كم مرة رجعت للشينة</p></div>
            </div>
            {stats.length > 0 && (
                <ul className="space-y-2 mb-5">{stats.map(({ h, due, done, pct }) => (
                    <li key={h.id} className="flex items-center gap-3"><span className="w-32 sm:w-44 truncate font-bold text-slate-700 text-sm">{h.emoji} {h.name}</span><span className="flex-1 h-2.5 bg-violet-100 rounded-full overflow-hidden"><span className={`block h-full rounded-full ${pct >= 80 ? 'bg-violet-700' : pct >= 50 ? 'bg-violet-400' : 'bg-rose-400'}`} style={{ width: `${pct || 0}%` }}></span></span><span className="text-xs font-black text-slate-500 w-12 text-left">{due ? `${done}/${due}` : '—'}</span></li>
                ))}</ul>
            )}
            <form onSubmit={(e) => { e.preventDefault(); setReviews({ ...reviews, [ws]: { well: S(f.well), notWell: S(f.notWell), change: S(f.change), at: Date.now() } }); onFlash('انحفظت مراجعة الأسبوع ✅'); }} className="space-y-3">
                {[['well', '✅ شنو مشى زين؟', 'التزمت بالقراية لأني ربطتها بالقهوة'], ['notWell', '⚠️ شنو ما مشى؟ وليش؟', 'الرياضة طافتني لأن الوقت ما يناسب'], ['change', '🔧 شنو بغير الأسبوع الياي؟', 'بنقل الرياضة للعصر']].map(([k, l, ph]) => (
                    <div key={k}><label htmlFor={`w-${k}`} className="block font-black text-slate-700 text-sm mb-1">{l}</label><textarea id={`w-${k}`} rows={2} value={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.value })} placeholder={ph} className="w-full p-3 rounded-xl border-2 border-slate-200 focus:border-violet-500 outline-none font-bold" /></div>
                ))}
                <button type="submit" className="w-full bg-violet-700 hover:bg-violet-800 text-white font-black py-3.5 rounded-2xl">{reviews[ws] ? 'حدّث مراجعة الأسبوع' : 'احفظ مراجعة الأسبوع'}</button>
            </form>
            {past.length > 0 && (
                <details className="mt-5"><summary className="cursor-pointer font-black text-slate-600">مراجعاتك القديمة ({past.length})</summary>
                    <div className="space-y-2 mt-3">{past.map((k) => <div key={k} className="bg-slate-50 rounded-xl p-3 text-sm font-medium text-slate-700"><p className="font-black text-slate-500 text-xs mb-1">أسبوع {new Date(`${k}T12:00:00`).toLocaleDateString('ar-KW-u-nu-latn', { day: 'numeric', month: 'long' })}</p>{['well', 'notWell', 'change'].map((x, i) => S(reviews[k][x]) && <p key={x}>{['✅', '⚠️', '🔧'][i]} {reviews[k][x]}</p>)}</div>)}</div>
                </details>
            )}
        </section>
    );
};

// ================= برنامج 30 يوم =================
const daysBetween = (a, b) => { let n = 0, d = a; while (d < b && n < 5000) { d = addDays(d, 1); n += 1; } return n; };
const Program = ({ prog, setProg, onTool }) => {
    const [open, setOpen] = useState(null);
    if (!prog.start) {
        return (
            <section className="bg-white border border-slate-200 p-6 md:p-10 rounded-3xl text-center">
                <div className="w-20 h-20 mx-auto mb-4 rounded-3xl bg-violet-50 flex items-center justify-center" aria-hidden="true"><Gem s={34} c="#6D28D9" /></div>
                <h2 className="text-2xl md:text-3xl font-black mb-3 text-slate-900">برنامج 30 يوم</h2>
                <p className="text-slate-600 font-medium leading-relaxed max-w-xl mx-auto mb-6">فكرة وحدة من الكتاب كل يوم، ومعاها شي واحد تطبقه. 5 دقايق باليوم، وبعد شهر يكون عندك نظام كامل شغال، مو بس معلومات.</p>
                <button type="button" onClick={() => setProg({ start: dayStr(), done: {} })} className="bg-violet-700 hover:bg-violet-800 text-white font-black px-8 py-4 rounded-2xl text-lg shadow-md">يلا نبدأ اليوم</button>
            </section>
        );
    }
    const cur = Math.min(PROGRAM.length, daysBetween(prog.start, dayStr()) + 1);
    const doneN = Object.keys(prog.done || {}).length;
    const firstOpen = PROGRAM.findIndex((_, i) => i < cur && !(prog.done || {})[i]);
    const show = open !== null ? open : firstOpen === -1 ? cur - 1 : firstOpen;
    const item = PROGRAM[show];
    const isDone = !!(prog.done || {})[show];
    const late = PROGRAM.slice(0, cur).filter((_, i) => !(prog.done || {})[i]).length;
    return (
        <section className="space-y-5">
            <div className="bg-white p-5 md:p-6 rounded-3xl border border-slate-200 shadow-sm">
                <div className="flex justify-between items-center mb-2 font-black text-slate-700"><span>برنامج 30 يوم</span><span className="text-violet-600">{doneN} / {PROGRAM.length}</span></div>
                <div className="h-3 bg-slate-100 rounded-full overflow-hidden mb-4"><div className="h-full bg-violet-600" style={{ width: `${(doneN / PROGRAM.length) * 100}%` }}></div></div>
                <div className="grid grid-cols-10 gap-1.5" role="group" aria-label="أيام البرنامج">
                    {PROGRAM.map((p, i) => {
                        const ok = (prog.done || {})[i], locked = i >= cur;
                        return <button key={i} type="button" disabled={locked} onClick={() => setOpen(i)} aria-label={`اليوم ${i + 1}: ${p.t}${ok ? ' (خلص)' : locked ? ' (مقفل)' : ''}`} aria-current={i === show ? 'true' : undefined}
                            className={`aspect-square rounded-lg text-xs font-black flex items-center justify-center border-2 ${ok ? 'bg-emerald-500 border-emerald-500 text-white' : locked ? 'bg-slate-50 border-transparent text-slate-300' : 'bg-white border-violet-300 text-violet-700'} ${i === show ? 'ring-4 ring-amber-300' : ''}`}>{ok ? '✓' : i + 1}</button>;
                    })}
                </div>
                {late > 1 && <p className="mt-3 text-sm font-bold text-amber-700 bg-amber-50 rounded-xl p-2.5">باجي عليك {countDays(late)}. عادي، كمّلهم بالترتيب.</p>}
            </div>
            {item && (
                <article className="text-white p-6 md:p-8 rounded-3xl shadow-xl" style={{ background: 'radial-gradient(110% 95% at 70% 20%, #6D28D9 0%, #4C1D95 50%, #1E0B45 100%)' }}>
                    <p className="text-violet-200 font-black text-sm mb-1">اليوم {show + 1} من {PROGRAM.length}</p>
                    <h3 className="text-2xl md:text-3xl font-black mb-4">{item.t}</h3>
                    <p className="text-violet-50 text-base md:text-lg font-medium leading-relaxed mb-5">💡 {item.idea}</p>
                    <div className="bg-white/10 border border-white/20 rounded-2xl p-4 mb-5"><p className="text-amber-300 font-black text-sm mb-1">🎯 طبّق اليوم:</p><p className="font-bold text-lg leading-relaxed">{item.act}</p></div>
                    <div className="flex flex-wrap gap-2">
                        {item.tool && <button type="button" onClick={() => onTool(item.tool)} className="bg-white text-violet-800 font-black px-5 py-3 rounded-xl hover:bg-violet-50">{{ addHabit: '+ ضيف عادة', design: '🧩 افتح بطاقة عادتك', bad: '🚫 روح لـ «أتركها»', weekly: '📋 افتح المراجعة' }[item.tool]}</button>}
                        {item.link && <a href={item.link} className="bg-white/10 border border-white/30 font-bold px-5 py-3 rounded-xl hover:bg-white/20"><i className="fa-solid fa-book-open ml-1" aria-hidden="true"></i> الدرس <i className="fa-solid fa-chevron-left text-xs" aria-hidden="true"></i></a>}
                        <button type="button" onClick={() => { const d = { ...(prog.done || {}) }; if (d[show]) delete d[show]; else { d[show] = dayStr(); burst(['#fbbf24', '#10b981']); } setProg({ ...prog, done: d }); setOpen(null); }} className={`font-black px-5 py-3 rounded-xl ${isDone ? 'bg-emerald-400 text-emerald-950' : 'bg-amber-400 text-slate-900 hover:bg-amber-300'}`}>{isDone ? '✓ خلصتها' : 'خلصت مهمة اليوم'}</button>
                    </div>
                </article>
            )}
            {doneN === PROGRAM.length && <p className="text-center font-black text-emerald-700 text-lg">🏆 خلصت البرنامج كامل! كفو عليك.</p>}
        </section>
    );
};

// ================= المزامنة بين الأجهزة =================
const SyncCard = ({ onFlash, bare = false }) => {
    const [meta, setMeta] = useState(() => syncMeta());
    const [st, setSt] = useState(null);
    const [code, setCode] = useState('');
    const [busy, setBusy] = useState(false);
    const [err, setErr] = useState('');
    const [askLink, setAskLink] = useState(false);
    const [askOff, setAskOff] = useState(false);
    const isWeb = /^https?:$/.test(window.location.protocol);
    useEffect(() => onSync((x) => { setSt(x); setMeta(syncMeta()); }), []);
    const when = (t) => (t ? new Date(t).toLocaleString('ar-KW-u-nu-latn', { weekday: 'short', hour: 'numeric', minute: '2-digit' }) : '');
    const tryLink = () => { if (code.replace(/-/g, '').length < 20) { setErr('الكود ناقص. لازم 20 حرف ورقم.'); return; } if ((store.get('my-habits:habits', []) || []).length || (store.get('my-habits:bad', []) || []).length) setAskLink(true); else link(); };
    const enable = async () => { setBusy(true); setErr(''); try { await enableSync(); setMeta(syncMeta()); onFlash('انحفظت عاداتك ☁️ صوّر الكود'); } catch (e) { setErr(/rate limited/.test(e.message) ? 'انحفظت أكواد وايد من نفس الشبكة اليوم. جرّب من نت تلفونك، أو باجر.' : 'ما انحفظت، لأن ما قدرنا نوصل للسيرفر. تأكد من النت وجرّب مرة ثانية.'); } setBusy(false); };
    const link = async () => {
        setBusy(true); setErr('');
        try { await linkDevice(code); onFlash('انربط الجهاز ✅'); setTimeout(() => window.location.reload(), 700); }
        catch (e) { setErr(e.notFound ? 'ما لقينا هالكود. تأكد إنك كاتبه صح.' : 'ما قدرنا نوصل للسيرفر. تأكد من النت.'); setAskLink(false); }
        setBusy(false);
    };
    const copy = async () => { try { await navigator.clipboard.writeText(meta.key); onFlash('انسخ الكود 📋'); } catch (e) { /* */ } };
    const share = () => { if (navigator.share) navigator.share({ title: 'كود عاداتي', text: `كود عاداتي بأكاديمية العادات (لا تعطيه لأحد): ${meta.key}\nhttps://adat-academy.github.io/my-habits.html#tab=plan&sync` }).catch(() => {}); else copy(); };
    return (
        <section id={bare ? undefined : 'sync'} className={bare ? '' : 'bg-white p-5 md:p-8 rounded-3xl border border-slate-200 shadow-sm'}>
            {!bare && <h2 className="text-xl md:text-2xl font-black text-slate-800 mb-1 flex items-center gap-2"><i className="fa-solid fa-cloud text-violet-600" aria-hidden="true"></i> لا تضيّع عاداتك</h2>}
            {!isWeb ? <p className="text-slate-500 font-bold">هالخاصية تشتغل بس من الموقع (adat-academy.github.io).</p> : !meta || !meta.key ? (
                <>
                    <p className="text-slate-600 font-medium text-sm md:text-base mb-5 leading-relaxed">اضغط الزر ويعطيك الموقع كود خاص فيك، وتنحفظ عاداتك تلقائي. لو ضاع تلفونك أو بدلته، تكتب الكود بالجهاز اليديد وترجع كل عاداتك. <strong>بدون إيميل ولا كلمة سر:</strong> الكود اهو مفتاحك، فصوّره أو احفظه، ولا تعطيه لأحد.</p>
                    <button type="button" onClick={enable} disabled={busy} className="w-full sm:w-auto bg-violet-700 hover:bg-violet-800 disabled:opacity-50 text-white font-black px-6 py-4 rounded-2xl"><i className="fa-solid fa-cloud-arrow-up ml-2" aria-hidden="true"></i> {busy ? 'لحظة…' : 'احفظ عاداتي'}</button>
                    <div className="mt-6 pt-5 border-t border-slate-200">
                        <label htmlFor="sync-code" className="block font-black text-slate-700 mb-2">عندك كود من جهاز ثاني؟</label>
                        <form className="flex gap-2 flex-col sm:flex-row" onSubmit={(e) => { e.preventDefault(); if (askLink) link(); else tryLink(); }}>
                            <input id="sync-code" dir="ltr" value={code} onChange={(e) => setCode(normCode(e.target.value).slice(0, 24))} placeholder="XXXX-XXXX-XXXX-XXXX-XXXX" autoComplete="off" autoCapitalize="characters" spellCheck={false} className="flex-1 p-3 rounded-xl border-2 border-slate-200 bg-white font-mono font-black tracking-wider text-center outline-none focus:border-violet-500" />
                            {askLink ? (
                                <div className="flex gap-2"><button type="submit" disabled={busy} className="bg-rose-600 text-white font-black px-4 py-3 rounded-xl">{busy ? 'لحظة…' : 'إي، اربط'}</button><button type="button" onClick={() => setAskLink(false)} className="px-3 font-bold text-slate-500">لا</button></div>
                            ) : <button type="submit" disabled={busy || !code} className="bg-slate-900 disabled:opacity-70 text-white font-black px-5 py-3 rounded-xl">اربط هالجهاز</button>}
                        </form>
                        {askLink && <p className="mt-2 text-sm font-bold text-rose-700">⚠️ بيانات هالجهاز بتنمسح وتنحط مكانها بيانات الجهاز الثاني. أكيد؟</p>}
                    </div>
                </>
            ) : (
                <>
                    <p className="text-slate-600 font-medium text-sm md:text-base mb-4">✅ عاداتك تنحفظ تلقائي. هذا كودك: <strong>صوّره أو أرسله لنفسك</strong>، وإذا بدلت جهازك اكتبه هني وترجع كل شي. لا تعطيه لأحد.</p>
                    <div className="bg-violet-50 border-2 border-violet-200 rounded-2xl p-4 text-center mb-3">
                        <p dir="ltr" className="font-mono font-black text-[clamp(13px,4.4vw,22px)] whitespace-nowrap text-slate-800 select-all">{meta.key}</p>
                    </div>
                    <div className="flex flex-wrap gap-2 mb-3">
                        <button type="button" onClick={copy} className="bg-slate-900 text-white font-bold px-4 py-2.5 rounded-xl text-sm"><i className="fa-solid fa-copy ml-1" aria-hidden="true"></i> انسخ الكود</button>
                        <button type="button" onClick={share} className="bg-white border-2 border-slate-200 text-slate-700 font-bold px-4 py-2.5 rounded-xl text-sm"><i className="fa-solid fa-share-nodes ml-1" aria-hidden="true"></i> أرسله لنفسك</button>
                        <button type="button" onClick={() => pushNow()} className="bg-white border-2 border-slate-200 text-slate-700 font-bold px-4 py-2.5 rounded-xl text-sm"><i className="fa-solid fa-rotate ml-1" aria-hidden="true"></i> احفظ الحين</button>
                    </div>
                    <p className="text-xs font-bold text-slate-500">{st && st.state === 'saving' ? '☁️ قاعد يحفظ…' : st && st.state === 'error' ? '⚠️ ما قدرنا نحفظ الحين، بنحاول مرة ثانية.' : meta.pushedAt ? `☁️ آخر حفظ: ${when(meta.pushedAt)}` : ''}</p>
                    <div className="mt-4 pt-4 border-t border-slate-200">
                        {askOff ? (
                            <div className="space-y-2">
                                <p className="text-sm font-bold text-slate-600">عاداتك تتم بهالجهاز. شنو تبي بالنسخة الأونلاين؟</p>
                                <div className="flex gap-2 flex-wrap">
                                    <button type="button" onClick={() => { disableSync(); setMeta(null); setAskOff(false); }} className="min-h-[44px] bg-white border-2 border-slate-200 text-slate-700 font-bold px-3 rounded-xl text-sm">وقّف الحفظ، وخلها</button>
                                    <button type="button" disabled={busy} onClick={async () => { setBusy(true); setErr(''); try { await deleteOnline(); setMeta(null); setAskOff(false); onFlash('انمسحت النسخة الأونلاين'); } catch (e) { setErr('ما انمسحت، لأن ما قدرنا نوصل للسيرفر. تأكد من النت وجرّب مرة ثانية.'); } setBusy(false); }} className="min-h-[44px] bg-rose-600 disabled:opacity-50 text-white font-bold px-3 rounded-xl text-sm">وقّف الحفظ، وامسحها</button>
                                    <button type="button" onClick={() => setAskOff(false)} className="min-h-[44px] text-slate-500 font-bold text-sm px-2">رجوع</button>
                                </div>
                                <p className="text-xs font-bold text-slate-500">إذا مسحتها، الكود ما يرجع شي. وإذا عندك جهاز ثاني مربوط بالكود، وقّف الحفظ فيه بعد.</p>
                            </div>
                        ) : <button type="button" onClick={() => setAskOff(true)} className="min-h-[44px] text-sm font-bold text-slate-500 hover:text-rose-600">وقّف الحفظ أو امسح النسخة الأونلاين</button>}
                    </div>
                </>
            )}
            {err && <p className="mt-3 text-sm font-bold text-rose-700" role="alert">{err}</p>}
        </section>
    );
};

// ================= المراجعة المتباعدة =================
const Review = () => {
    const [rev, setRev] = useState(() => store.get('review', {}));
    useEffect(() => { const f = () => setRev(store.get('review', {}) || {}); window.addEventListener('habit-sync', f); return () => window.removeEventListener('habit-sync', f); }, []);
    const [current, setCurrent] = useState(null);
    const [chosen, setChosen] = useState(null);
    const [doneCount, setDoneCount] = useState(0);
    const today = dayStr();
    const all = useMemo(() => {
        const list = [];
        Object.entries(rev).forEach(([key, v]) => {
            const [page, i] = key.split(':');
            const lesson = LESSONS.find((l) => l.page === page);
            if (lesson && lesson.quiz[Number(i)]) list.push({ key, page, title: lesson.title, q: lesson.quiz[Number(i)], ...v });
        });
        return list;
    }, [rev]);
    const due = all.filter((c) => c.due <= today).sort((a, b) => (a.due < b.due ? -1 : 1));
    const others = current ? due.filter((c) => c.key !== current.key).length : 0; // غير اللي جدامه الحين
    const nextDue = all.filter((c) => c.due > today).map((c) => c.due).sort()[0];

    const start = () => { setCurrent(due[0] || null); setChosen(null); };
    const answer = (j) => {
        if (chosen !== null) return;
        setChosen(j);
        const correct = j === current.q.answer;
        const box = correct ? Math.min((current.box || 0) + 1, REVIEW_GAPS.length - 1) : 0;
        const next = { ...rev, [current.key]: { box, due: addDays(today, REVIEW_GAPS[box]) } };
        store.set('review', next);
        setDoneCount((c) => c + 1);
        setTimeout(() => setRev(next), 0);
    };
    const nextCard = () => {
        const remaining = all.filter((c) => c.due <= today && c.key !== current.key);
        setCurrent(remaining[0] || null); setChosen(null);
        if (!remaining[0]) burst(['#6366f1', '#10b981']);
    };

    if (current) {
        const order = shuffleOrder(current.q.options.length, current.q.seed || current.q.q);
        return (
            <div className="space-y-4">
                <div className="flex justify-between items-center text-sm font-bold text-slate-500"><span>من: {current.title}</span><span>{others ? `باقي ${countCards(others)}` : 'هذي آخر بطاقة'}</span></div>
                <div className="bg-slate-50 border-2 border-slate-200 rounded-2xl p-5">
                    <p className="font-black text-slate-800 text-lg mb-4 leading-relaxed">{current.q.q}</p>
                    <div className="grid gap-2">
                        {order.map((j) => {
                            const right = j === current.q.answer, picked = j === chosen;
                            const cls = chosen === null ? 'bg-white border-slate-200 hover:border-violet-400 text-slate-700' : right ? 'bg-emerald-50 border-emerald-500 text-emerald-800' : picked ? 'bg-rose-50 border-rose-500 text-rose-800' : 'bg-white border-slate-200 text-slate-400';
                            return <button key={j} type="button" onClick={() => answer(j)} disabled={chosen !== null} className={`text-right p-3 md:p-4 rounded-xl border-2 font-bold transition-all ${cls}`}>{current.q.options[j]}</button>;
                        })}
                    </div>
                    {chosen !== null && (
                        <div className="mt-4 space-y-3 animate-in">
                            {chosen !== current.q.answer && (
                                <div className="p-4 rounded-xl leading-relaxed bg-rose-50 text-rose-900 border-r-4 border-rose-500">
                                    <p className="font-black mb-1">ليش «{current.q.options[chosen]}» غلط؟</p>
                                    <p className="font-medium">{(current.q.why && current.q.why[chosen]) || 'هالجواب مو مثل اللي بالدرس.'}</p>
                                </div>
                            )}
                            <p className="p-4 rounded-xl font-medium leading-relaxed bg-emerald-500/10 text-emerald-800">
                                <strong>{chosen === current.q.answer ? 'كفو! بترجع لك بعد فترة أطول. ' : `الصح: «${current.q.options[current.q.answer]}». بترجع لك باجر عشان تثبت. `}</strong>{current.q.explain}
                            </p>
                            {chosen !== current.q.answer && current.q.step && (
                                <a href={`${pageHref(current.page)}#step-${current.q.step}`} className="inline-flex items-center gap-2 text-sm font-bold text-violet-700 bg-violet-50 hover:bg-violet-100 px-4 py-2.5 rounded-xl"><i className="fa-solid fa-book-open" aria-hidden="true"></i> راجع الخطوة بالدرس <i className="fa-solid fa-chevron-left text-xs" aria-hidden="true"></i></a>
                            )}
                            <button type="button" onClick={nextCard} className="w-full bg-violet-700 hover:bg-violet-800 text-white font-black py-3 rounded-xl">اللي بعده <i className="fa-solid fa-arrow-left mr-2" aria-hidden="true"></i></button>
                        </div>
                    )}
                </div>
            </div>
        );
    }
    return (
        <div className="text-center space-y-4">
            {all.length === 0 ? (
                <p className="text-slate-500 font-bold">ما في بطاقات للحين. جاوب اختبار أي درس، وأسئلته بترجع لك هني كل فترة عشان ما تنساها.</p>
            ) : due.length > 0 ? (
                <>
                    <div className="text-5xl">🧠</div>
                    <p className="text-slate-700 font-black text-lg">عندك {countCards(due.length)} للمراجعة اليوم</p>
                    <button type="button" onClick={start} className="bg-violet-700 hover:bg-violet-800 text-white font-black px-8 py-4 rounded-2xl shadow-lg">يلا نراجع</button>
                </>
            ) : (
                <>
                    <div className="text-5xl">✅</div>
                    <p className="text-slate-700 font-black text-lg">{doneCount > 0 ? `خلصت مراجعة اليوم (${countCards(doneCount)})! كفو.` : 'ما عليك مراجعة اليوم.'}</p>
                    {nextDue && <p className="text-slate-500 font-bold text-sm">المراجعة الياية: {new Date(nextDue + 'T12:00:00').toLocaleDateString('ar-KW-u-nu-latn', { weekday: 'long', day: 'numeric', month: 'long' })}</p>}
                </>
            )}
            <p className="text-slate-500 text-xs font-medium">إذا جاوبت صح، يرجع لك السؤال بعد فترة أطول، لين شهرين. وإذا غلطت، يرجع لك باجر.</p>
        </div>
    );
};

// ================= الصفحة =================
// ---------- تفاصيل العادة (لما تضغط على الكرت) ----------
const HabitDetail = ({ h, checks, today, onToggle, onRemind, onDesign, onWhy, onEdit, why, defIdentity, onClose }) => {
    const c = checks[h.id] || {};
    const info = streakInfo(c, h);
    const off = !info.dueToday;
    const last7 = Array.from({ length: 7 }, (_, i) => addDays(today, i - 6));
    const idn = S(h.identity) || defIdentity;
    const meta = [PRAYERS[h.prayer] ? `بعد صلاة ${PRAYERS[h.prayer]}` : '', h.time ? fmtTime(h.time) : '', daysLabel(daysOf(h))].filter(Boolean).join(' · ');
    return (
        <Sheet title={<span className="flex items-center gap-2"><span aria-hidden="true">{h.emoji || '⭐'}</span>{h.name}</span>} onClose={onClose} labelId="habit-detail-t">
            <p className="text-slate-500 font-bold text-sm -mt-2 mb-4">{meta}</p>
            <div className="grid grid-cols-3 gap-2 mb-4 text-center">
                <div className="bg-orange-50 rounded-2xl py-3"><p key={info.cur} className="hc-pop text-2xl font-black text-orange-600 tabular-nums">{info.cur}</p><p className="text-[11px] font-bold text-orange-700">🔥 السلسلة</p></div>
                <div className="bg-violet-50 rounded-2xl py-3"><p className="text-2xl font-black text-violet-700 tabular-nums">{info.best}</p><p className="text-[11px] font-bold text-violet-700">🏆 أطول سلسلة</p></div>
                <div className="bg-amber-50 rounded-2xl py-3"><p className="text-2xl font-black text-amber-700 tabular-nums">{info.total}</p><p className="text-[11px] font-bold text-amber-800 leading-snug break-words px-1">{idn ? `مرة أثبتّ إنك ${yours(idn)}` : '✅ المجموع'}</p></div>
            </div>
            <button type="button" onClick={() => onToggle(today)} aria-pressed={info.doneToday} disabled={off && !info.doneToday}
                className={`hc-check relative w-full min-h-[52px] flex items-center justify-center gap-3 rounded-2xl font-black text-base transition-all duration-300 ${info.doneToday ? 'is-done bg-emerald-50 text-emerald-700 border-2 border-emerald-300' : off ? 'bg-slate-50 text-slate-400 border-2 border-dashed border-slate-200 cursor-default' : 'bg-violet-600 text-white hover:bg-violet-700 active:scale-[.98]'}`}>
                <span className={`hc-tick w-7 h-7 rounded-full flex items-center justify-center text-xs ${info.doneToday ? 'bg-violet-700 text-white' : off ? 'bg-slate-200 text-white' : 'bg-white/20 text-white'}`}><i className="fa-solid fa-check" aria-hidden="true"></i></span>
                {info.doneToday ? 'سويتها اليوم 👏' : off ? 'مو من أيامها اليوم' : 'سويتها اليوم'}
            </button>
            <p className="text-xs font-black text-slate-500 mt-5 mb-2">آخر 7 أيام <span className="font-bold">(نسيت تسجل يوم؟ اضغط عليه)</span></p>
            <div className="grid grid-cols-7 gap-1.5" role="group" aria-label="آخر 7 أيام">
                {last7.map((d, k) => {
                    const isT = d === today, due = isDue(h, d), on = !!c[d];
                    const label = `${DAYS[wd(d)].long}${isT ? ' (اليوم)' : ''}: ${on ? 'مسجّلة' : due ? 'مو مسجّلة' : 'مو من أيامها'}`;
                    return (
                        <button key={d} type="button" onClick={() => onToggle(d)} aria-pressed={on} aria-label={label} title={label} style={{ '--k': k }}
                            className={`hc-day h-12 rounded-xl flex flex-col items-center justify-center text-[10px] font-black leading-none transition-all ${on ? 'bg-gradient-to-b from-violet-500 to-fuchsia-500 text-white shadow-[0_6px_14px_-6px_rgba(139,92,246,.9)]' : due ? (isT ? 'bg-white border-2 border-violet-400 text-violet-600' : 'bg-violet-50 text-violet-500') : 'bg-slate-50 text-slate-300'}`}>
                            <span className="text-[10px] tracking-tight">{DAYS[wd(d)].short}</span><span className="mt-1 text-xs">{on ? '✓' : due ? '•' : '–'}</span>
                        </button>
                    );
                })}
            </div>
            {(h.twoMin || S(h.stack) || S(h.place)) && (
                <div className="mt-4 space-y-2">
                    {h.twoMin && <p className="text-sm font-bold text-violet-800 bg-violet-50 rounded-xl px-3 py-2.5">⚡ يومك زحمة؟ سوّ نسخة الدقيقتين: {h.twoMin}</p>}
                    {(S(h.stack) || S(h.place)) && <p className="text-sm font-bold text-slate-700 bg-slate-50 rounded-xl px-3 py-2.5">🧩 «{designSentence(h)}»</p>}
                </div>
            )}
            <div className="grid grid-cols-4 gap-2 mt-5 text-xs font-black">
                <button type="button" onClick={onRemind} className="min-h-[64px] rounded-2xl bg-slate-50 hover:bg-violet-50 text-violet-700 flex flex-col items-center justify-center gap-1.5"><i className="fa-solid fa-bell text-base" aria-hidden="true"></i>تذكير</button>
                <button type="button" onClick={onDesign} className={`min-h-[64px] rounded-2xl bg-slate-50 hover:bg-violet-50 flex flex-col items-center justify-center gap-1.5 ${designScore(h) >= 4 ? 'text-violet-700' : 'text-fuchsia-600'}`}><i className="fa-solid fa-puzzle-piece text-base" aria-hidden="true"></i>{designScore(h) >= 4 ? 'التصميم' : 'صمّمها'}</button>
                <button type="button" onClick={onWhy} className={`min-h-[64px] rounded-2xl flex flex-col items-center justify-center gap-1.5 ${why ? 'bg-amber-50 text-amber-700 ring-2 ring-amber-300' : 'bg-slate-50 hover:bg-violet-50 text-violet-700'}`}><i className="fa-solid fa-stethoscope text-base" aria-hidden="true"></i>ليش وقفت؟</button>
                <button type="button" onClick={onEdit} className="min-h-[64px] rounded-2xl bg-slate-50 hover:bg-violet-50 text-violet-700 flex flex-col items-center justify-center gap-1.5"><i className="fa-solid fa-pen text-base" aria-hidden="true"></i>تعديل</button>
            </div>
        </Sheet>
    );
};

const App = () => {
    const [habits, setHabits] = useP('habits', []);
    const [checks, setChecks] = useP('checks', {});
    const [planEdit, setPlanEdit] = useState(null), [, redraw] = useState(0);
    useEffect(() => { const f = () => redraw((n) => n + 1); window.addEventListener('habit-sync', f); return () => window.removeEventListener('habit-sync', f); }, []);
    const [editing, setEditing] = useState(null);
    // جاي من درس بعد ما غيّر عادته: نفتح له الإضافة واسمها جاهز
    useEffect(() => {
        const name = /[#&]add\b/.test(window.location.hash || '') ? store.get('my-habits:add', '') : '';
        if (!name) return;
        store.set('my-habits:add', '', true); history.replaceState(null, '', window.location.pathname);
        if (habits.length < 5 && !habits.some((h) => h.name === name)) setEditing(fill({ name }));
    }, []); // null | {} (يديدة) | habit
    const [reminding, setReminding] = useState(null);
    const [designing, setDesigning] = useState(null); // { habit, focus }
    const [whyFor, setWhyFor] = useState(null);
    const [muhOpen, setMuhOpen] = useState(false);
    const [bads, setBads] = useP('bad', []);
    const [muh, setMuh] = useP('muhasaba', {});
    const [muhTime, setMuhTime] = useP('muhTime', '22:30');
    const [reviews, setReviews] = useP('weekly', {});
    const [prog, setProg] = useP('program', {});
    const TABS = [['today', 'اليوم'], ['review', 'مراجعتي'], ['bad', 'أتركها'], ['program', '30 يوم'], ['plan', 'خطتي']];
    const [detailId, setDetailId] = useState(null);
    const [tab, setTabState] = useState(() => { const m = /tab=(\w+)/.exec(window.location.hash || ''); return m && TABS.some((t) => t[0] === m[1]) ? m[1] : !habits.length && bads.length ? 'bad' : 'today'; }); // اللي يترك عادة بس، يفتح على عادته
    const [prompting, setPrompting] = useState(null);
    // بطاقة الدروس: التذكير أول، وهذي بعده. وإذا سكرها ما ترجع
    const [remBusy, setRemBusy] = useState(() => /[&#]new(bad)?=/.test(window.location.hash || ''));
    const [lesOff, setLesOff] = useState(() => store.get('my-habits:lessonsOff', false) === true);
    const [openSet, setOpenSet] = useState(() => (/sync/.test(window.location.hash || '') ? 'sync' : null));
    const toggleSet = (k) => setOpenSet((o) => (o === k ? null : k));
    useEffect(() => { if (openSet === 'sync') { const t = setTimeout(() => { const el = document.getElementById('sync'); if (el) el.scrollIntoView({ block: 'start' }); }, 300); return () => clearTimeout(t); } return undefined; }, []); // رابط الكود يفتح على خانته
    const setTab = (t) => { setTabState(t); try { history.replaceState(null, '', `#tab=${t}`); } catch (e) {} window.scrollTo({ top: 0, behavior: 'smooth' }); };
    const [toast, setToast] = useState('');
    const [certName, setCertName] = useP('certName', '');
    const [confirmReset, setConfirmReset] = useState(false);
    const [importMsg, setImportMsg] = useState('');
    const [installEvt, setInstallEvt] = useState(null);
    const [installed, setInstalled] = useState(false);
    const today = dayStr();

    useEffect(() => {
        const h = (e) => { e.preventDefault(); setInstallEvt(e); };
        window.addEventListener('beforeinstallprompt', h);
        window.addEventListener('appinstalled', () => setInstalled(true));
        if (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) setInstalled(true);
        return () => window.removeEventListener('beforeinstallprompt', h);
    }, []);

    // ---------- بيانات الدروس ----------
    const idx = get('index', 'identityData', {}) || {};
    const intention = get('first-law', 'intention', {}) || {};
    const stacking = get('first-law', 'stacking', {}) || {};
    const env = get('first-law', 'env', {}) || {};
    const inv1 = get('first-law', 'invert', {}) || {};
    const bundle = get('second-law', 'bundle', {}) || {};
    const mindset = get('second-law', 'mindset', {}) || {};
    const inv2 = get('second-law', 'invert', {}) || {};
    const friction = get('third-law', 'friction', {}) || {};
    const smallGoal = get('third-law', 'smallGoal', '');
    const inv3 = get('third-law', 'invert', {}) || {};
    const trackerName = get('fourth-law', 'trackerName', '');
    const contract = get('fourth-law', 'contract', {}) || {};
    const inv4 = get('fourth-law', 'invert', {}) || {};
    const good = get('summary', 'good', {}) || {};
    const bad = get('summary', 'bad', {}) || {};

    const done = LESSONS.map((l) => store.get(`done:${l.page}`, false) === true);
    const doneCount = done.filter(Boolean).length;
    const nextLesson = LESSONS.find((l, i) => !done[i]);

    const suggestions = [...new Set([S(good.target), S(intention.action), S(trackerName), S(contract.habit), S(bundle.need), S(idx.process)].filter(Boolean))]
        .filter((s) => !habits.some((h) => h.name === s)).slice(0, 4);

    const draft = habits.length === 0 ? firstHabitDraft() : null;
    const ideas = suggestions.filter((x) => !draft || x !== S(draft.name));
    // التذكير يطلع بروحه مرة وحدة بس، بعد أول عادة، من أي طريق انضافت. وبعدها يلقاه بتفاصيل العادة
    const askRemind = (h, wait) => {
        if (store.get('my-habits:remOnce', false) || habits.some((x) => x.remAsked && x.id !== h.id)) return false;
        store.set('my-habits:remOnce', true); setRemBusy(true); setTimeout(() => { lastPress = null; setPrompting(h); }, wait); return true;
    };
    useEffect(() => { // ياي من «خطة عادتك بدقيقة»
        const m = /[&#]new=(\w+)/.exec(window.location.hash || ''), h = m && habits.find((x) => x.id === m[1]);
        if (m) { try { history.replaceState(null, '', '#tab=today'); } catch (e) { /* */ } }
        if (!h || !askRemind(h, 500)) { if (h) flash('انحفظت عادتك'); setRemBusy(false); }
        const m2 = /[&#]newbad=(\w+)/.exec(window.location.hash || ''), b = m2 && bads.find((x) => String(x.id) === m2[1]);
        if (m2) { try { history.replaceState(null, '', '#tab=bad'); } catch (e) { /* */ } }
        if (b && !askRemind({ id: b.id, name: `أتركها: ${b.name}`, emoji: b.emoji, days: ALL_DAYS, isBad: true }, 500)) flash('بدا العداد');
    }, []);
    // شريط الخطة اللي ما سجلها: بعد التذكير، وبدال بطاقة الدروس مو وياها
    const waitingPlan = usePlanStrip(habits, bads, tab === 'bad'), strip = !remBusy && !prompting && /^(today|bad)$/.test(tab) ? waitingPlan : null;
    const box = draft && !(strip && strip.kind === 'good' && strip.name === seen(draft.name)) ? draft : null; // نفس العادة ما تنعرض مرتين
    const lessonsCard = (ready, quit = false) => !strip && !lesOff && !remBusy && !prompting && !lessonsAt().started && <LessonsCard quit={quit} ready={ready} onClose={() => { store.set('my-habits:lessonsOff', true); setLesOff(true); }} />;
    const flash = (t) => { setToast(t); setTimeout(() => setToast(''), 2600); };
    const saveHabit = (f) => {
        toLesson(f);
        if (f.id) { setHabits(habits.map((h) => (h.id === f.id ? { ...h, ...f } : h))); flash('انحفظ التعديل ✅'); }
        else if (habits.length < 5) {
            const nh = { ...f, id: Date.now().toString(36), created: today, remAsked: true };
            setHabits([...habits, nh]);
            setEditing(null);
            // نخلي ورقة الإضافة تتسكر أول، وبعدين تطلع ورقة التذكير من تحت بهدوء
            if (!askRemind(nh, 320)) flash('انضافت عادتك');
            return;
        }
        setEditing(null);
    };
    const removeHabit = (id) => {
        setHabits(habits.filter((h) => h.id !== id));
        const c = { ...checks }; delete c[id]; setChecks(c); setEditing(null); flash('انمسحت العادة');
    };
    const toggleDay = (id, d) => {
        const hc = { ...(checks[id] || {}) };
        if (hc[d]) delete hc[d]; else hc[d] = true;
        const nc = { ...checks, [id]: hc };
        setChecks(nc);
        if (d === today) setRewardFor(hc[d] ? id : null);
        if (d === today && hc[d] && habits.filter((h) => isDue(h, today)).every((h) => (nc[h.id] || {})[today])) sparkle();
    };
    // تذكير الرجعة: نسخة العادة نفسها أول، وإذا ما كتبها ناخذ اللي كتبه بالدروس لنفس العادة
    const [missHide, setMissHide] = useP('missHide', {});
    const gift4 = get('fourth-law', 'reward', {}) || {};
    const lessonHabit = S(gift4.habit) || S(intention.action) || S(store.get('index:firstHabit', '')), isLesson = (h) => !!lessonHabit && S(h.name) === lessonHabit;
    const smallOf = (h) => S(h.twoMin) || (isLesson(h) ? S(store.get('fourth-law:comeback', null) ?? smallGoal).replace(/^راح\s+/, '').replace(/\.$/, '') : '');
    const rewardOf = (h) => S(h.reward) || (isLesson(h) ? S(gift4.gift) : '');
    // نفتح التعديل وكلام الدروس جاهز فيه، وأي تغيير يوصل للدرس وخطتي بعد
    const fill = (h) => ({ ...h, twoMin: smallOf(h), reward: rewardOf(h) });
    const toLesson = (h) => { if (!isLesson(h)) return; store.set('fourth-law:comeback', S(h.twoMin)); store.set('fourth-law:reward', { ...(store.get('fourth-law:reward', {}) || {}), habit: lessonHabit, gift: S(h.reward) }); };
    const saveLine = (h, patch) => { const nh = { ...fill(h), ...patch }; setHabits((hs) => hs.map((x) => (x.id === h.id ? { ...x, twoMin: nh.twoMin, reward: nh.reward } : x))); toLesson(nh); flash('انحفظ التعديل'); };
    const [rewardFor, setRewardFor] = useState(null);
    useEffect(() => { const f = () => { if (!document.hidden) redraw((n) => n + 1); }; document.addEventListener('visibilitychange', f); window.addEventListener('habit-sync', f); return () => { document.removeEventListener('visibilitychange', f); window.removeEventListener('habit-sync', f); }; }, []); // إذا فتحها ثاني يوم والصفحة مفتوحة من أمس
    const dueToday = habits.filter((h) => isDue(h, today));
    const doneTodayN = dueToday.filter((h) => (checks[h.id] || {})[today]).length;
    const defIdentity = S((get('index', 'identityData', {}) || {}).identity);
    const votesOf = (h) => Object.keys(checks[h.id] || {}).filter((k) => (checks[h.id] || {})[k]).length;
    const identityVotes = (() => { const m = {}; habits.forEach((h) => { const id = S(h.identity) || defIdentity; if (id) m[id] = (m[id] || 0) + votesOf(h); }); return Object.entries(m).sort((a, b) => b[1] - a[1]); })();
    const nd = nightDay();
    const muhDone = !!muh[nd];
    const muhStreak = muhasabaStreak(muh);
    const muhSummary = [...habits.filter((h) => isDue(h, nd)).map((h) => ({ k: h.id, t: h.name, ok: !!(checks[h.id] || {})[nd] })), ...bads.map((b) => ({ k: b.id, t: `بدون ${b.name}`, ok: !(b.slips || []).some((x) => x.d === nd) }))];
    const needsWhy = (h, info) => info.warn || (() => { const due = Array.from({ length: 14 }, (_, i) => addDays(today, -i - 1)).filter((d) => d >= (h.created || today) && isDue(h, d)); return due.length >= 4 && due.filter((d) => (checks[h.id] || {})[d]).length / due.length < 0.5; })();
    const onTool = (t) => {
        if (t === 'addHabit') { setTab('today'); if (habits.length < 5) setEditing({}); }
        else if (t === 'design') { setTab('today'); if (habits[0]) setDesigning({ habit: fill(habits[0]) }); else setEditing({}); }
        else if (t === 'bad') setTab('bad');
        else if (t === 'weekly') setTab('review');
    };
    const weekReviewDue = !reviews[weekStart(today)] && [4, 5, 6].includes(wd(today)) && [...habits.map((h) => startOf(h, checks[h.id]) || '2000'), ...bads.map((b) => b.started || '2000')].some((d) => d <= addDays(today, -3)); // اليديد ما عنده شي يراجعه
    const bestCur = habits.reduce((m, h) => Math.max(m, streakInfo(checks[h.id] || {}, h).cur), 0);
    const detailHabit = habits.find((h) => h.id === detailId);
    const sorted = [...habits].sort((x, y) => (isDue(y, today) - isDue(x, today)) || ((x.time || '99') < (y.time || '99') ? -1 : 1));
    const last7 = Array.from({ length: 7 }, (_, i) => addDays(today, i - 6));

    // ---------- النسخ الاحتياطي ----------
    const exportData = () => {
        const data = {};
        for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k && k.startsWith('habits-v2:') && !/:(syncMeta|syncBase|vid)$/.test(k)) data[k] = localStorage.getItem(k); }
        const blob = new Blob([JSON.stringify({ app: 'habits-academy', version: 2, exported: new Date().toISOString(), data }, null, 2)], { type: 'application/json' });
        const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `habits-backup-${today}.json`;
        document.body.appendChild(a); a.click(); a.remove();
    };
    const [pending, setPending] = useState(null); // نسخة مقروءة تنطر «أكيد؟»
    const importData = (file) => {
        setPending(null); setImportMsg('');
        const fr = new FileReader();
        fr.onload = () => { const b = readBackup(String(fr.result || '')); if (b) setPending(b); else setImportMsg('هالملف مو نسخة من أكاديمية العادات، أو خربان. ما تغير شي عندك.'); };
        fr.onerror = () => setImportMsg('ما قدرنا نقرا الملف. ما تغير شي عندك.');
        fr.readAsText(file);
    };
    const doImport = () => {
        Object.entries(pending.data).forEach(([k, v]) => { try { localStorage.setItem(k, v); } catch (e) { /* */ } });
        markChanged(); setPending(null); setImportMsg('رجعت بياناتك ✅ لحظة..'); setTimeout(() => window.location.reload(), 700);
    };
    const resetAll = () => {
        const keys = [];
        for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k && k.startsWith('habits-v2:') && !['habits-v2:theme', 'habits-v2:syncMeta', 'habits-v2:syncBase', 'habits-v2:vid', 'habits-v2:noTrack'].includes(k)) keys.push(k); }
        keys.forEach((k) => localStorage.removeItem(k));
        markWiped();
        window.location.reload();
    };

    // ---------- خطتي ----------
    // كل صف: الجملة، والخانات اللي تتعدل هني، ورابط الخطوة. الخانة: [الاسم، مفتاح التخزين، الحقل، مثال، رقم؟]
    const swap2 = get('second-law', 'swap', {}) || {}, reward4 = get('fourth-law', 'reward', {}) || {}, H4 = Math.round(((Number(inv4.mins) || 0) * (Number(inv4.times) || 0) * 52) / 60), K4 = Math.round((Number(inv4.kd) || 0) * (Number(inv4.times) || 0) * 52);
    const fit5 = get('advanced-tactics', 'fit', {}) || {}, level5 = get('advanced-tactics', 'level', {}) || {}, rev5 = get('advanced-tactics', 'review', {}) || {};
    const L = (k) => S(store.get(k, ''));
    const plan = [
        { t: 'منو أبي أصير', v: S(idx.identity) && `أنا ${S(idx.identity)}`, href: 'intro.html#step-5', f: [['أنا...', 'index:identityData', 'identity', 'قارئ']] },
        { t: 'متى ووين', v: S(intention.action) && `راح ${S(intention.action)}${S(intention.time) ? ` ${atTime(intention.time)}` : ''}${S(intention.location) ? ` ${inPlace(intention.location)}` : ''}`, href: 'first-law.html#step-2', f: [['شنو عادتك؟', 'first-law:intention', 'action', 'أقرا كل يوم'], ['الساعة كم؟', 'first-law:intention', 'time', '9'], ['وين؟', 'first-law:intention', 'location', 'الصالة']] },
        { t: 'اللصقة', v: S(stacking.current) && S(stacking.newAction) && `بعد ما ${S(stacking.current)}، راح ${S(stacking.newAction)}`, href: 'first-law.html#step-3', f: [['بعد ما...', 'first-law:stacking', 'current', 'أشرب قهوتي'], ['راح...', 'first-law:stacking', 'newAction', 'أقرا صفحتين']] },
        { t: 'اللي يذكرني فيها', v: S(env.goodCue), href: 'first-law.html#step-4', f: [['شنو تحط جدامك؟', 'first-law:env', 'goodCue', 'كتاب على المخدة']] },
        { t: 'خلطتي', v: S(bundle.need) && S(bundle.want) && `${S(bundle.current) ? `بعد ما ${S(bundle.current)}، ` : ''}راح ${S(bundle.need)}، وبعدها ${S(bundle.want)}`, href: 'second-law.html#step-2', f: [['بعد ما...', 'second-law:bundle', 'current', 'أرد البيت'], ['راح...', 'second-law:bundle', 'need', 'أرتب البيت'], ['وبعدها...', 'second-law:bundle', 'want', 'أشوف حلقة']] },
        { t: 'اللي أجهزه لها', v: L('second-law:nice'), href: 'second-law.html#step-2', f: [['شنو تجهز قبلها؟', 'second-law:nice', null, 'كوب شاي أو قهوة']] },
        { t: 'نظرتي اليديدة', v: S(mindset.benefit) && `عندي فرصة ${S(mindset.benefit)}`, href: 'second-law.html#step-4', f: [['شنو الشي الثقيل عليك؟', 'second-law:mindset', 'chore', 'أدرس'], ['عندي فرصة...', 'second-law:mindset', 'benefit', 'أتعلم شي ينفعني']] },
        { t: 'شلون أسهّلها', v: S(seen(friction.good)), href: 'third-law.html#step-2', f: [['شنو تجهز من قبل؟', 'third-law:friction', 'good', 'أحط الكتاب على المخدة']] },
        { t: 'نسخة الدقيقتين', v: S(smallGoal), href: 'third-law.html#step-3', f: [['شنو أصغر نسخة من عادتك؟', 'third-law:smallGoal', null, 'أقرا صفحة وحدة']] },
        { t: 'مكافأتي', v: S(reward4.gift) && giftLine(reward4.habit, reward4.gift).replace(/\.$/, ''), href: 'fourth-law.html#step-1', f: [['بعد ما...', 'fourth-law:reward', 'habit', 'أقرا كل يوم'], ['على طول...', 'fourth-law:reward', 'gift', 'أشرب شي أحبه']] },
        { t: 'إذا طافني يوم', v: L('fourth-law:comeback') && `أرجع بـ"${L('fourth-law:comeback')}"`, href: 'fourth-law.html#step-2', f: [['بشنو ترجع؟', 'fourth-law:comeback', null, 'أقرا صفحة وحدة']] },
        { t: 'منو يتابع معاي', v: S(contract.partner) && `أتابع عادتي ويا ${S(contract.partner)} ${S(contract.when) || 'آخر كل أسبوع'}`, href: 'fourth-law.html#step-3', f: [['منو الشخص؟', 'fourth-law:contract', 'partner', 'أخوي'], ['متى يسألك؟', 'fourth-law:contract', 'when', 'آخر كل أسبوع']] },
        { t: 'اللي يناسبني', v: [fit5.who, fit5.place, fit5.time].map(S).filter(Boolean).join('، '), href: 'advanced-tactics.html#step-1', f: [['ويا منو؟', 'advanced-tactics:fit', 'who', 'بروحي'], ['وين؟', 'advanced-tactics:fit', 'place', 'بالبيت'], ['متى؟', 'advanced-tactics:fit', 'time', 'الصبح']] },
        { t: 'شنو أعدل بصعوبتها', v: S(level5.next), href: 'advanced-tactics.html#step-2', f: [['شنو بتعدل؟', 'advanced-tactics:level', 'next', 'أزيدها خمس دقايق']] },
        { t: 'اللي بركز عليه', v: L('advanced-tactics:focus'), href: 'advanced-tactics.html#step-3', f: [['شنو الشي الواحد؟', 'advanced-tactics:focus', null, 'أسويها على مهلي']] },
        { t: 'مراجعتي', v: [S(rev5.keep) && `أكمل: ${S(rev5.keep)}`, S(rev5.change) && `أغير: ${S(rev5.change)}`, S(rev5.drop) && `أترك: ${S(rev5.drop)}`].filter(Boolean).join('، '), href: 'advanced-tactics.html#step-4', f: [['شنو تكمل عليه؟', 'advanced-tactics:review', 'keep', 'أقرا كل يوم'], ['شنو تغير؟', 'advanced-tactics:review', 'change', 'وقت التمرين'], ['شنو تترك؟', 'advanced-tactics:review', 'drop', 'السهر']] },
        { bad: 1, t: 'اللي بتركه', v: S(inv1.habit) && `${S(inv1.habit)}${S(inv1.hide) ? `: ${S(inv1.hide)}` : ''}`, href: 'first-law.html#step-5', f: [['شنو العادة اللي بتتركها؟', 'first-law:invert', 'habit', 'أسهر على التلفون'], ['شلون تبعدها عن عينك؟', 'first-law:invert', 'hide', 'أحط التلفون بعيد عن الفراش']] },
        { bad: 1, t: 'شنو أخسر بسببها', v: [inv2.c1, inv2.c2, inv2.c3].map(S).filter(Boolean).join('، '), href: 'second-law.html#step-5', f: [['أول شي', 'second-law:invert', 'c1', 'نومي'], ['ثاني شي', 'second-law:invert', 'c2', 'وقتي'], ['ثالث شي', 'second-law:invert', 'c3', 'تركيزي']] },
        { bad: 1, t: 'شنو أسوي بدالها', v: S(swap2.alt), href: 'second-law.html#step-5', f: [['شنو البديل؟', 'second-law:swap', 'alt', 'أتمشى شوي']] },
        { bad: 1, t: 'شلون أصعّبها', v: S(friction.bad), href: 'third-law.html#step-5', f: [['شنو قررت؟', 'third-law:friction', 'bad', 'أقفل التطبيق بوقت محدد']] },
        { bad: 1, t: 'خسارتها بالسنة', v: [K4 > 0 && `${K4.toLocaleString('en-US')} دينار`, H4 > 0 && `${H4.toLocaleString('en-US')} ساعة`].filter(Boolean).join(' و'), href: 'fourth-law.html#step-4', f: [['كم مرة بالأسبوع؟', 'fourth-law:invert', 'times', '5', 1], ['كم دقيقة كل مرة؟', 'fourth-law:invert', 'mins', '30', 1], ['كم دينار كل مرة؟', 'fourth-law:invert', 'kd', '0', 1]] },
        { t: 'شلون ببنيها (من الملخص)', v: S(good.target) && [S(good.target), atTime(good.time), S(good.location)].filter(Boolean).join('، '), href: 'summary.html', f: [['شنو العادة؟', 'summary:good', 'target', 'أقرا كل يوم'], ['متى؟', 'summary:good', 'time', '5 العصر'], ['وين؟', 'summary:good', 'location', 'الصالة']] },
        { bad: 1, t: 'شلون بتركها (من الملخص)', v: S(bad.target), href: 'summary.html', f: [['شنو العادة اللي بتتركها؟', 'summary:bad', 'target', 'السهر على التلفون']] },
    ].filter((x) => x.v);
    const savePlan = (row, vals) => {
        row.f.forEach(([, k, field], n) => {
            const v = S(vals[n]);
            if (k === 'fourth-law:reward' && field === 'gift') { const old = S((store.get(k, {}) || {}).gift); if (old) setHabits((hs) => hs.map((x) => (S(x.reward) === old ? { ...x, reward: v } : x))); }
            if (k === 'fourth-law:comeback') { const old = S(store.get(k, '')); if (old) setHabits((hs) => hs.map((x) => (S(x.twoMin) === old ? { ...x, twoMin: v } : x))); }
            store.set(k, field ? { ...(store.get(k, {}) || {}), [field]: v } : v);
            // جملة القانون الثالث تطلع من اختياراته، فنخلي النص اليديد اهو الأساس
            if (k === 'third-law:friction' && field === 'good') store.set('third-law:easy', { ...(store.get('third-law:easy', {}) || {}), picks: [], own: v });
            if (k === 'third-law:friction' && field === 'bad') store.set('third-law:invert', { ...(store.get('third-law:invert', {}) || {}), devices: [], own: v });
        });
        setPlanEdit(null); flash('انحفظ التعديل');
    };

    const isIos = typeof navigator !== 'undefined' && /iphone|ipad|ipod/i.test(navigator.userAgent);
    const dateLabel = new Date().toLocaleDateString('ar-KW-u-nu-latn', { weekday: 'long', day: 'numeric', month: 'long' });

    const goSync = () => { setOpenSet('sync'); setTabState('plan'); setTimeout(() => { const el = document.getElementById('sync'); if (el) el.scrollIntoView({ block: 'start', behavior: 'smooth' }); }, 60); };
    const blank = habits.length === 0 && bads.length === 0 && !done.some(Boolean);
    return (
        <div className="max-w-3xl mx-auto px-4 md:px-8 pt-4 md:pt-8 space-y-4 md:space-y-6 pb-12">
            <style>{`
                @keyframes hcRise{from{opacity:0;transform:translateY(22px) scale(.98)}to{opacity:1;transform:none}}
                .hc-card{animation:hcRise .6s cubic-bezier(.2,.8,.2,1) both;animation-delay:calc(var(--i,0)*90ms)}
                .hc-head{background-size:200% 100%}
                .hc-shine{position:absolute;inset:0;background:linear-gradient(115deg,transparent 30%,rgba(255,255,255,.28) 45%,transparent 60%);transform:translateX(120%);animation:hcShine 5.5s ease-in-out infinite;animation-delay:calc(var(--i,0)*400ms + 1.2s);pointer-events:none}
                @keyframes hcShine{0%,70%{transform:translateX(120%)}100%{transform:translateX(-120%)}}
                @keyframes hcFloat{0%,100%{transform:translateY(0) rotate(0)}50%{transform:translateY(-4px) rotate(-4deg)}}
                .hc-emoji{animation:hcFloat 4.5s ease-in-out infinite}
                @keyframes hcPop{0%{transform:scale(.4);opacity:0}60%{transform:scale(1.25)}100%{transform:scale(1);opacity:1}}
                .hc-pop{animation:hcPop .55s cubic-bezier(.2,.9,.3,1.4) both}
                .hc-check.is-done .hc-tick{animation:hcPop .5s cubic-bezier(.2,.9,.3,1.4) both}
                .hc-ring{position:absolute;inset:-3px;border-radius:9999px;border:3px solid #A78BFA;animation:hcRing .9s ease-out forwards;pointer-events:none}
                @keyframes hcRing{from{opacity:.9;transform:scale(1)}to{opacity:0;transform:scale(1.5)}}
                .hc-day{animation:hcRise .45s ease both;animation-delay:calc(var(--i,0)*90ms + var(--k)*45ms + .25s)}
                .hc-day:hover{transform:translateY(-2px)}
                .bd-card{animation:hcRise .6s cubic-bezier(.2,.8,.2,1) both;animation-delay:calc(var(--i,0)*90ms)}
                @media (prefers-reduced-motion:reduce){.hc-card,.hc-day,.bd-card,.hc-pop,.hc-check .hc-tick{animation:none!important;opacity:1}.hc-emoji{animation:none!important}.hc-shine,.hc-ring{animation:none!important;display:none}}
            `}</style>
            {/* الترحيب والتقدم */}
            <header className={`hc-hero relative overflow-hidden rounded-[1.75rem] text-white ${tab === 'today' ? 'p-5 md:p-7' : 'p-4 md:p-5'} shadow-[0_24px_50px_-26px_rgba(46,16,101,.9)]`} style={{ background: 'radial-gradient(110% 95% at 70% 20%, #6D28D9 0%, #4C1D95 50%, #1E0B45 100%)' }}>
                <svg width="260" height="260" className="absolute -top-[90px] -left-[90px] opacity-35 pointer-events-none" aria-hidden="true"><circle cx="130" cy="130" r="110" fill="none" stroke="#C4B5FD" strokeWidth="1.2" strokeDasharray="2 10" /></svg>
                <div className="relative flex items-center gap-4">
                    <div className="flex-1 min-w-0">
                        <p className="text-violet-200 font-bold text-sm flex items-center gap-2"><img src="icon-192.png" alt="" width="24" height="24" className="w-6 h-6 rounded-full ring-1 ring-violet-300/30" />{dateLabel}</p>
                        <h1 className="text-3xl md:text-4xl font-black mt-0.5">عاداتي</h1>
                        {bestCur > 0 ? <p className="text-violet-100 font-bold text-sm max-[359px]:text-xs leading-6 h-6 whitespace-nowrap mt-1"><Gem /> أطول سلسلة: {countDays(bestCur)}</p>
                            : <p className="text-violet-100 font-bold text-sm leading-6 h-6 mt-1">{tab === 'bad' && bads.length ? 'كل يوم بدونها ينحسب لك.' : 'سجّل عادتك اليوم.'}</p>}
                    </div>
                    {habits.length > 0 && <Ring value={doneTodayN} total={dueToday.length} size={tab === 'today' ? 76 : 56} />}
                </div>
                {tab === 'today' && identityVotes.length > 0 && <p className="relative mt-3 w-fit max-w-full bg-white/15 border border-white/20 font-black text-xs px-3 py-1.5 rounded-full"><Hold mid all={identityVotes.flatMap(([id]) => [idLine(id, 0), idLine(id, 10)])}>{idLine(...identityVotes[0])}</Hold></p>}
                {tab !== 'today' ? null : nextLesson ? (
                    <a href={pageHref(nextLesson.page)} className="relative mt-4 pt-3.5 border-t border-violet-300/20 flex items-center justify-between gap-3 min-h-[44px] text-violet-300 hover:text-white font-bold text-sm transition-colors">
                        <span>خلصت {doneCount} من {LESSONS.length} دروس · <span className="font-black">كمّل <i className="fa-solid fa-chevron-left text-[10px]" aria-hidden="true"></i></span></span>
                        <span className="flex gap-1.5" aria-hidden="true">{LESSONS.map((l, i) => <Gem key={l.page} on={!!done[i]} s={15} c="#FFFFFF" />)}</span>
                    </a>
                ) : (
                    <button type="button" onClick={() => setTab('plan')} className="relative mt-4 inline-flex items-center gap-2 bg-amber-300 text-slate-900 font-black px-4 py-2.5 rounded-xl text-sm">خلصت الدورة! شوف شهادتك</button>
                )}
            </header>

            {/* التبويبات */}
            <nav className="mh-tabs sticky top-0 lg:top-16 z-30 -mx-4 md:mx-0 px-4 md:px-0 py-2 backdrop-blur" aria-label="أقسام عاداتي">
                <div className="relative flex gap-1 bg-white border border-slate-200 rounded-2xl p-1 shadow-sm" role="tablist">
                    {TABS.map(([k, l]) => (
                        <button key={k} type="button" role="tab" aria-selected={tab === k} onClick={() => setTab(k)} className={`relative flex-1 min-h-[44px] px-1.5 rounded-xl font-black text-sm whitespace-nowrap transition-colors ${tab === k ? 'bg-violet-700 text-white shadow' : 'text-slate-600 hover:bg-slate-100'}`}>{l}{k === 'review' && weekReviewDue && tab !== k && <span className="absolute -top-0.5 -left-0.5 w-2.5 h-2.5 rounded-full bg-rose-500" aria-label="عندك مراجعة"></span>}</button>
                    ))}
                </div>
            </nav>

            {prompting && <RemindPrompt habit={prompting} onClose={() => { setPrompting(null); setRemBusy(false); }} onSaveTime={(v) => !prompting.isBad && setHabits((hs) => hs.map((h) => (h.id === prompting.id ? { ...h, ...v } : h)))} />}
            {tab === 'today' && (<>
            {/* عادات اليوم */}
            <section id="today" aria-labelledby="today-t">
                <div className="flex items-center justify-between gap-3 mb-4">
                    <div className="min-w-0">
                        <h2 id="today-t" className="text-xl max-[359px]:text-lg md:text-2xl font-black text-slate-800">{habits.length === 0 ? 'عادات اليوم' : dueToday.length === 0 ? 'اليوم راحة 😌' : <Hold all={dueToday.map((_, i) => leftTitle(i)).concat(leftTitle(dueToday.length))}>{leftTitle(dueToday.length - doneTodayN)}</Hold>}</h2>
                        <p className="text-slate-500 font-bold text-sm mt-0.5">{habits.length === 0 ? 'ابدأ بعادة وحدة أو ثنتين بس، وزيد بعدين.' : dueToday.length === 0 ? 'ما عندك عادات اليوم.' : `خلصت ${doneTodayN} من ${dueToday.length}`}</p>
                    </div>
                    {habits.length < 5 && habits.length > 0 && (
                        <button type="button" onClick={() => setEditing({})} className="shrink-0 min-h-[44px] bg-violet-700 hover:bg-violet-800 text-white font-black px-4 rounded-2xl shadow-md flex items-center gap-2 text-sm"><i className="fa-solid fa-plus" aria-hidden="true"></i> عادة يديدة</button>
                    )}
                </div>

                {strip && <div className="mb-4"><PlanStrip plan={strip} /></div>}
                {habits.length === 0 && (
                    <div className="text-center bg-white border-2 border-dashed border-slate-300 rounded-3xl p-8">
                        <div className="text-5xl mb-3">🌱</div>
                        <p className="font-black text-slate-700 text-lg mb-1">{bads.length ? 'ما عندك عادة تبنيها للحين' : 'ما عندك عادات للحين'}</p>
                        <p className="text-slate-500 font-medium mb-5">{box ? 'ضيف أول عادة، وتقدر تعدلها بأي وقت.' : 'سو أول عادة لك بكم ضغطة، وتقدر تعدلها بأي وقت.'}</p>
                        {box ? (
                            <div className="bg-violet-50 border border-violet-200 rounded-2xl p-4 text-right mb-4">
                                <p className="text-xs font-black text-violet-700 mb-1">من خطتك بالقانون الأول</p>
                                <p className="font-black text-slate-900 text-lg">{draft.name}</p>
                                {(draft.when || draft.stack || draft.place) && <p className="text-sm font-bold text-slate-600">{[draft.when, draft.stack, draft.place].filter(Boolean).join(' · ')}</p>}
                                <button type="button" onClick={() => setEditing(fill({ name: draft.name, place: draft.place, stack: draft.stack, time: draft.time, said: draft.when }))} className="mt-3 w-full min-h-[48px] bg-violet-700 hover:bg-violet-800 text-white font-black rounded-xl">ضيفها</button>
                            </div>
                        ) : null}
                        {!box && <div className="grid gap-2 max-w-sm mx-auto">
                            <a href="khitta.html" className="min-h-[54px] flex items-center justify-center gap-2 bg-violet-700 hover:bg-violet-800 text-white font-black rounded-2xl">أبني عادة <i className="fa-solid fa-chevron-left text-xs" aria-hidden="true"></i></a>
                            <a href="khitta.html#tark" className="min-h-[54px] flex items-center justify-center gap-2 bg-white border-2 border-violet-200 hover:border-violet-400 text-violet-700 font-black rounded-2xl">أترك عادة <i className="fa-solid fa-chevron-left text-xs" aria-hidden="true"></i></a>
                        </div>}
                        <button type="button" onClick={() => setEditing({})} className="mt-2 min-h-[44px] text-violet-700 font-black px-4">{box ? '+ أو ضيف عادة ثانية' : 'أو اكتبها بنفسك'}</button>
                        {blank && <button type="button" onClick={goSync} className="block mx-auto min-h-[44px] text-slate-600 font-bold text-sm underline underline-offset-4">عندك عادات بجهاز ثاني؟ رجّعها</button>}
                    </div>
                )}

                {sorted.length > 0 && <div className="ix bg-white rounded-3xl border border-slate-200 px-3 md:px-4 divide-y divide-slate-100 shadow-[0_12px_30px_-24px_rgba(76,29,149,.45)]">
                    {sorted.map((h, idx) => {
                        const c = checks[h.id] || {};
                        const info = streakInfo(c, h);
                        const off = !info.dueToday;
                        const showMiss = info.warn && missHide[h.id] !== today, why = needsWhy(h, info) && !showMiss && !info.doneToday;
                        return (
                            <article key={h.id} style={{ '--i': idx }} className={`hc-card relative py-3 ${off ? 'opacity-75' : ''}`}>
                                <div className="flex items-center gap-3">
                                    <button type="button" onClick={() => setDetailId(h.id)} aria-label={`افتح ${h.name}: الأسبوع والأدوات`} className="flex-1 min-w-0 flex items-center gap-3 text-right rounded-2xl">
                                        <span className="relative shrink-0">
                                            <span className={`hc-emoji w-12 h-12 md:w-14 md:h-14 rounded-2xl flex items-center justify-center text-2xl md:text-3xl bg-violet-50`} aria-hidden="true">{h.emoji || '⭐'}</span>
                                        </span>
                                        <span className="flex-1 min-w-0">
                                            <span className="block font-black text-slate-900 text-base md:text-lg leading-snug truncate">{h.name}</span>
                                            <span className="block text-slate-500 text-xs md:text-sm font-bold mt-0.5 truncate">
                                                {PRAYERS[h.prayer] && <span className="inline-block ml-1.5 text-[11.5px] font-black text-violet-700 bg-violet-50 rounded-full px-2 py-0.5">بعد {PRAYERS[h.prayer]}</span>}{[h.time ? fmtTime(h.time) : !PRAYERS[h.prayer] ? S(h.stack) : '', daysOf(h).length < 7 ? daysLabel(daysOf(h)) : '', off ? 'مو اليوم' : ''].filter(Boolean).join(' · ') || (PRAYERS[h.prayer] ? '' : 'كل يوم')}
                                            </span>
                                            {(info.cur > 0 || why) && <span className="block text-xs font-black mt-0.5">{info.cur > 0 && <span key={info.cur} className="hc-pop inline-block text-violet-700 tabular-nums"><Gem s={11} c="#6D28D9" /> {countDays(info.cur)}</span>}{why && <span className="text-amber-700">{info.cur > 0 ? ' · ' : ''}طافتك؟ اضغط وشوف ليش</span>}</span>}
                                        </span>
                                    </button>
                                    <button type="button" onClick={(e) => { holdPage(e.currentTarget); toggleDay(h.id, today); }} aria-pressed={info.doneToday} disabled={off && !info.doneToday} aria-label={`${info.doneToday ? 'شيل تسجيل' : 'سجّل'} ${h.name} لليوم`}
                                        className={`hc-check relative shrink-0 self-start w-14 h-14 rounded-full flex items-center justify-center text-xl transition-all duration-300 ${info.doneToday ? 'is-done bg-violet-700 text-white shadow-[0_10px_20px_-8px_rgba(109,40,217,.8)]' : off ? 'border-2 border-dashed border-slate-200 text-slate-300 cursor-default' : 'border-[3px] border-violet-300 text-violet-300 hover:border-violet-500 hover:text-violet-500 active:scale-95 bg-white'}`}>
                                        <i className="hc-tick fa-solid fa-check" aria-hidden="true"></i>
                                        {info.doneToday && <span className="hc-ring rounded-full" aria-hidden="true"></span>}
                                    </button>
                                </div>
                                {showMiss && <MissCard h={h} small={smallOf(h)} prev={info.prev} miss={info.miss} cur={info.cur} today={today} onSmall={(v) => saveLine(h, { twoMin: v })} onHide={() => setMissHide({ ...missHide, [h.id]: today })} onForgot={() => { toggleDay(h.id, info.prev); flash('انحسبت لك'); }} />}
                                {rewardFor === h.id && info.doneToday && rewardOf(h) && <RewardCard h={h} reward={rewardOf(h)} onSave={(v) => saveLine(h, { reward: v })} onHide={() => setRewardFor((x) => (x === h.id ? null : x))} />}
                            </article>
                        );
                    })}
                </div>}

                {habits.length > 0 && lessonsCard(habits.some((h) => seen(S(h.name)) === seen(S(intention.action))))}

                {/* محاسبة النفس قبل النوم */}
                <article className={`mt-3 rounded-3xl p-4 ${muhDone ? 'border-2 border-violet-300 bg-violet-50' : 'text-white'}`} style={muhDone ? undefined : { background: 'linear-gradient(160deg, #2E1065 0%, #1E0B45 100%)' }}>
                    <div className="flex items-center gap-3 md:gap-4">
                        <button type="button" onClick={() => setMuhOpen(true)} aria-label="افتح محاسبة النفس" className={`w-14 h-14 md:w-16 md:h-16 rounded-2xl shrink-0 flex items-center justify-center text-2xl md:text-3xl border-2 ${muhDone ? 'bg-violet-700 border-violet-700 text-white' : 'bg-white/10 border-white/20'}`}>{muhDone ? <i className="fa-solid fa-check" aria-hidden="true"></i> : '🌙'}</button>
                        <div className="flex-1 min-w-0">
                            <p className={`font-black text-base md:text-lg ${muhDone ? 'text-violet-900' : ''}`}>محاسبة النفس قبل النوم</p>
                            <p className={`text-xs md:text-sm font-bold mt-1 ${muhDone ? 'text-violet-700' : 'text-violet-200'}`}>{muhDone ? 'حاسبت نفسك الليلة ✓ تصبح على خير' : 'دقيقة وحدة: شنو سويت زين؟ بشنو قصّرت؟ وشنو أغيّر باجر؟'}{muhTime ? ` · ⏰ ${fmtTime(muhTime)}` : ''}</p>
                        </div>
                        <div className="text-center shrink-0 px-1"><p className={`text-xl md:text-2xl font-black leading-none tabular-nums ${muhStreak ? 'text-amber-300' : muhDone ? 'text-violet-400' : 'text-white/70'}`}>{muhStreak}</p><p className={`text-[11px] font-bold mt-1 ${muhDone ? 'text-violet-600' : 'text-violet-300'}`}>{muhStreak >= 3 && muhStreak <= 10 ? 'ليالي' : 'ليلة'}</p></div>
                    </div>
                    <div className="flex gap-2 mt-3">
                        <button type="button" onClick={() => setMuhOpen(true)} className={`flex-1 font-black py-2.5 rounded-xl text-sm ${muhDone ? 'bg-white border border-violet-200 text-violet-700' : 'hc-gold hover:brightness-105'}`}>{muhDone ? 'شوف / عدّل محاسبتي' : 'حاسب نفسك الحين'}</button>
                        <button type="button" onClick={() => setReminding({ id: 'muhasaba', name: 'محاسبة النفس قبل النوم', emoji: '🌙', time: muhTime, days: ALL_DAYS, lead: 0, isMuh: true })} className={`px-4 rounded-xl text-sm font-bold ${muhDone ? 'bg-white border border-violet-200 text-violet-700' : 'bg-transparent border border-violet-300/40 text-violet-100'}`}><i className="fa-solid fa-bell ml-1" aria-hidden="true"></i> تذكير</button>
                    </div>
                </article>

                {habits.length > 0 && !(syncMeta() || {}).key && /^https?:$/.test(window.location.protocol) && (
                    <button type="button" onClick={goSync} className="mt-3 w-full flex items-center gap-3 text-right bg-white border border-slate-200 hover:border-violet-300 rounded-2xl p-3.5 transition-colors">
                        <span className="w-10 h-10 shrink-0 rounded-xl bg-violet-50 text-violet-700 flex items-center justify-center" aria-hidden="true"><i className="fa-solid fa-cloud"></i></span>
                        <span className="flex-1"><span className="block font-black text-slate-900">لا تضيّع عاداتك</span><span className="block text-slate-500 font-bold text-xs">احفظها بكود عشان ترجعها لو بدلت تلفونك</span></span>
                        <i className="fa-solid fa-chevron-left text-violet-600 text-xs" aria-hidden="true"></i>
                    </button>
                )}
                {habits.length > 0 && <p className="mt-4 text-xs font-bold text-slate-500 text-center">💡 اضغط على العادة عشان تشوف أسبوعها وتسجل يوم نسيته.</p>}
                {habits.length >= 5 && <p className="mt-2 text-slate-500 font-bold text-sm text-center">وصلت 5 عادات. ركّز عليهم أول قبل لا تزيد 💪</p>}
                {habits.length < 5 && ideas.length > 0 && (
                    <div className="mt-5 flex flex-wrap gap-2 items-center">
                        <span className="text-xs font-bold text-slate-500">من خطتك بالدروس:</span>
                        {ideas.map((sg) => <button key={sg} type="button" onClick={() => setEditing(fill({ name: sg }))} className="text-xs bg-white hover:bg-violet-50 border border-slate-200 hover:border-violet-300 text-slate-700 px-3 py-1.5 rounded-lg font-bold">+ {sg}</button>)}
                    </div>
                )}
                <div className="mt-6"><PrivacyNote /></div>
            </section>

            {detailHabit && <HabitDetail h={detailHabit} checks={checks} today={today} defIdentity={defIdentity} onClose={() => setDetailId(null)}
                why={needsWhy(detailHabit, streakInfo(checks[detailHabit.id] || {}, detailHabit))}
                onToggle={(d) => toggleDay(detailHabit.id, d)}
                onRemind={() => { setDetailId(null); setReminding(detailHabit); }}
                onDesign={() => { setDetailId(null); setDesigning({ habit: fill(detailHabit) }); }}
                onWhy={() => { setDetailId(null); setWhyFor(detailHabit); }}
                onEdit={() => { setDetailId(null); setEditing(fill(detailHabit)); }} />}
            {editing && <HabitSheet initial={editing} onClose={() => setEditing(null)} onSave={saveHabit} onDelete={editing.id ? () => removeHabit(editing.id) : null} />}
            {reminding && <ReminderSheet habit={reminding} onClose={() => setReminding(null)} onSaveTime={(v) => (reminding.isMuh ? setMuhTime(v.time) : setHabits(habits.map((h) => (h.id === reminding.id ? { ...h, ...v } : h))))} />}
            {designing && <DesignSheet habit={designing.habit} focus={designing.focus} defIdentity={defIdentity} onClose={() => setDesigning(null)} onSave={(f) => { setHabits(habits.map((h) => (h.id === f.id ? { ...h, ...f, identity: S(f.identity), stack: S(f.stack), place: S(f.place), env: S(f.env), bundle: S(f.bundle), twoMin: S(f.twoMin), reward: S(f.reward) } : h))); toLesson(f); setDesigning(null); flash('انحفظ التصميم 🧩'); }} />}
            {whyFor && <WhySheet habit={whyFor} onClose={() => setWhyFor(null)}
                onLog={(r) => setHabits(habits.map((h) => (h.id === whyFor.id ? { ...h, stops: [...(h.stops || []), { d: today, r }].slice(-30) } : h)))}
                onAction={(kind, arg) => {
                    const h = habits.find((x) => x.id === whyFor.id) || whyFor;
                    if (kind === 'design') { setWhyFor(null); setDesigning({ habit: fill(h), focus: arg }); }
                    else if (kind === 'remind') { setWhyFor(null); setReminding(h); }
                    else if (kind === 'edit') { setWhyFor(null); setEditing(fill(h)); }
                    else if (kind === 'two') { saveLine(h, { twoMin: arg }); setWhyFor(null); flash('صارت عندك نسخة الدقيقتين ⚡'); }
                }} />}
            {muhOpen && <MuhasabaSheet day={nd} entry={muh[nd]} summary={muhSummary} onClose={() => setMuhOpen(false)} onSave={(e) => { setMuh({ ...muh, [nd]: e }); setMuhOpen(false); burst(['#6366f1', '#fbbf24']); flash('الله يتقبل 🤲 تصبح على خير'); }} />}
            {toast && <div className="fixed bottom-24 lg:bottom-6 left-1/2 -translate-x-1/2 z-[10002] bg-slate-900 text-white font-bold px-5 py-3 rounded-2xl shadow-xl animate-in" role="status">{toast}</div>}

            </>)}

            {tab === 'bad' && <PlanStrip plan={strip} />}
            {tab === 'bad' && <BadList bads={bads} setBads={setBads} onFlash={flash} skip={strip && strip.kind === 'bad' ? strip.name : ''} />}
            {tab === 'bad' && bads.length > 0 && lessonsCard(bads.some((b) => S(b.name) === S(inv1.habit)), true)}
            {tab === 'program' && <Program prog={prog} setProg={setProg} onTool={onTool} />}

            {tab === 'review' && (<>
            <WeeklyReview habits={habits} checks={checks} bads={bads} muh={muh} reviews={reviews} setReviews={setReviews} onFlash={flash} />
            {Object.keys(muh).length > 0 && (
                <details className="bg-white p-5 md:p-6 rounded-3xl border border-slate-200 shadow-sm">
                    <summary className="cursor-pointer font-black text-slate-800 text-lg">🌙 دفتر المحاسبة ({countNights(Object.keys(muh).length)})</summary>
                    <div className="space-y-2 mt-4">{Object.keys(muh).sort().reverse().slice(0, 14).map((d) => (
                        <div key={d} className="bg-slate-50 rounded-xl p-3 text-sm font-medium text-slate-700 leading-relaxed">
                            <p className="font-black text-slate-500 text-xs mb-1">{new Date(`${d}T12:00:00`).toLocaleDateString('ar-KW-u-nu-latn', { weekday: 'long', day: 'numeric', month: 'long' })}</p>
                            {S(muh[d].good) && <p>🤲 {muh[d].good}</p>}{S(muh[d].short) && <p>🌧️ {muh[d].short}</p>}{S(muh[d].tomorrow) && <p>🌅 {muh[d].tomorrow}</p>}
                        </div>
                    ))}</div>
                </details>
            )}
            {/* المراجعة */}
            <Section id="review" icon="fa-brain" title="مراجعة اليوم" sub="أسئلة من الدروس ترجع لك كل فترة، عشان ما تنسى اللي تعلمته.">
                <Review />
            </Section>

            </>)}

            {tab === 'plan' && (<>
            {planEdit && <PlanSheet row={planEdit} onClose={() => setPlanEdit(null)} onSave={(vals) => savePlan(planEdit, vals)} />}
            <HabitChange page="my-habits" goTo={() => {}} />
            {/* خطتي */}
            <Section id="plan" icon="fa-map" title="خطتي كاملة" sub="كل اللي كتبته بالدروس بمكان واحد. اضغط على أي شي وعدّله هني.">
                {plan.length === 0 ? (
                    <p className="text-slate-500 font-bold">للحين ما عبّيت شي بالدروس. ابدأ من <a href="intro.html" className="text-violet-600 underline whitespace-nowrap">المقدمة <i className="fa-solid fa-chevron-left text-xs" aria-hidden="true"></i></a> وكل اللي تكتبه بيطلع هني.</p>
                ) : (
                    <div className="space-y-6">
                        {[['عادتي الزينة', plan.filter((x) => !x.bad)], ['العادة اللي بتركها', plan.filter((x) => x.bad)]].map(([name, rows]) => rows.length > 0 && (
                            <div key={name}>
                                <h3 className="font-black text-slate-800 text-lg mb-2">{name}</h3>
                                <div className="grid md:grid-cols-2 gap-3">
                                    {rows.map((x) => { const inner = (<>
                                        <span className="flex items-center justify-between gap-2 text-sm font-black text-violet-700 mb-1">{x.t}<span className="shrink-0 flex items-center gap-1.5 text-xs bg-white border border-violet-200 rounded-full px-3 py-1"><i className={`fa-solid ${x.f ? 'fa-pen' : 'fa-arrow-up-right-from-square'} text-[10px]`} aria-hidden="true"></i>{x.f ? 'عدّل' : 'افتح'}</span></span>
                                        <span className="block font-bold text-slate-800 leading-relaxed">{x.v}</span></>), cls = 'block w-full text-right bg-slate-50 hover:bg-violet-50 border border-slate-200 hover:border-violet-300 rounded-2xl p-4 transition-colors';
                                        return x.f ? <button key={x.t} type="button" onClick={() => setPlanEdit(x)} className={cls}>{inner}</button> : <a key={x.t} href={x.href} className={cls}>{inner}</a>; })}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </Section>

            {/* الشهادة */}
            <Section id="certificate" icon="fa-graduation-cap" title="شهادة إتمام الدورة" sub={doneCount === LESSONS.length ? 'خلصت كل الدروس! اكتب اسمك وطلّع شهادتك.' : 'تنفتح لما تخلص كل الدروس.'}>
                {doneCount === LESSONS.length ? (
                    <div className="space-y-5 text-center">
                        <div className="bg-gradient-to-br from-violet-950 to-violet-800 text-white rounded-3xl p-6 md:p-10 border-2 border-amber-300/60 shadow-xl">
                            <img src="logo.webp" alt="شعار أكاديمية العادات" width="96" height="96" className="w-24 h-24 mx-auto mb-4 rounded-full border-2 border-amber-300" />
                            <p className="text-amber-200 font-bold mb-2">أكاديمية العادات تعطي هالشهادة حق</p>
                            <input type="text" maxLength={40} value={certName} onChange={(e) => setCertName(e.target.value)} placeholder="اكتب اسمك هني" aria-label="اسمك" className="w-full max-w-md mx-auto block p-3 rounded-xl bg-black/30 border-2 border-amber-400/50 text-center text-2xl font-black text-white outline-none focus:border-amber-300 mb-3" />
                            <p className="text-amber-100 font-bold">على إتمام دورة أكاديمية العادات كاملة</p>
                        </div>
                        <ShareCard className="!bg-violet-700 !text-white !border-violet-200 !shadow-none" fileName="shahadat-itmam" label="صوّر شهادتك وشاركها" shareText="خلصت دورة أكاديمية العادات adat-academy.github.io" note="مبروك! نزلها ستوري أو دزها لأهلك وربعك."
                            draw={() => drawCert({ name: S(certName), line: S(idx.identity) && `أنا ${S(idx.identity)}`, date: new Date().toLocaleDateString('ar-KW-u-nu-latn', { year: 'numeric', month: 'long', day: 'numeric' }) })} />
                    </div>
                ) : (
                    <ul className="grid grid-cols-2 gap-2">
                        {LESSONS.map((l, i) => (
                            <li key={l.page}><a href={pageHref(l.page)} className={`flex items-center gap-2 min-h-[46px] px-3 rounded-xl border text-sm font-black ${done[i] ? 'bg-violet-50 border-violet-100 text-violet-900' : 'bg-white border-slate-200 text-slate-600 hover:border-violet-300'}`}><Gem s={12} c="#6D28D9" ring="#A78BFA" on={!!done[i]} />{!done[i] && <span className="sr-only">(للحين)</span>}<span className="flex-1">{l.title}</span><i className="fa-solid fa-chevron-left text-[10px] opacity-60" aria-hidden="true"></i></a></li>
                        ))}
                    </ul>
                )}
            </Section>

            {/* الإعدادات والنسخ الاحتياطي */}
            <section id="settings" className="bg-white px-5 md:px-8 pt-5 pb-1 rounded-3xl border border-slate-200 shadow-sm">
                <h2 className="text-xl md:text-2xl font-black text-slate-800 mb-1">الإعدادات والنسخ الاحتياطي</h2>
                <SetRow id="sync" icon="fa-cloud" title="احفظ عاداتي بكود" sub={(syncMeta() || {}).key ? 'شغال: عاداتك تنحفظ تلقائي' : 'ترجعها لو بدلت تلفونك، بدون إيميل'} open={openSet === 'sync'} onToggle={() => toggleSet('sync')}>
                    <SyncCard onFlash={flash} bare />
                </SetRow>
                <SetRow id="install" icon="fa-mobile-screen-button" title="حط الموقع على شاشة تلفونك" sub="عشان تشوفه كل يوم، وتطبق القانون الأول" open={openSet === 'install'} onToggle={() => toggleSet('install')}>
                    {installed ? (
                        <p className="text-emerald-700 font-bold">✅ الموقع مثبت عندك كتطبيق.</p>
                    ) : installEvt ? (
                        <button type="button" onClick={async () => { installEvt.prompt(); const r = await installEvt.userChoice; if (r && r.outcome === 'accepted') setInstalled(true); setInstallEvt(null); }} className="bg-violet-700 hover:bg-violet-800 text-white font-black px-6 py-3 rounded-xl"><i className="fa-solid fa-download ml-2" aria-hidden="true"></i> ثبّت التطبيق</button>
                    ) : (
                        <div className="text-slate-600 font-medium leading-relaxed space-y-2">
                            {isIos ? <p>📱 <strong>آيفون:</strong> افتح الموقع من Safari، اضغط زر المشاركة <i className="fa-solid fa-arrow-up-from-bracket" aria-hidden="true"></i>، واختار <strong>"إضافة إلى الشاشة الرئيسية"</strong>.</p> : null}
                            <p>📱 <strong>أندرويد:</strong> من قائمة المتصفح (⋮) اختار <strong>"تثبيت التطبيق"</strong> أو <strong>"إضافة إلى الشاشة الرئيسية"</strong>.</p>
                            {!isIos && <p>📱 <strong>آيفون:</strong> من Safari، زر المشاركة ← <strong>"إضافة إلى الشاشة الرئيسية"</strong>.</p>}
                        </div>
                    )}
                </SetRow>
                <SetRow id="data" icon="fa-file-arrow-down" title="نسخة احتياطية كملف" sub="نزّل نسخة أو رجّع وحدة قديمة" open={openSet === 'data'} onToggle={() => toggleSet('data')}>
                    <div className="flex flex-col sm:flex-row gap-3 flex-wrap">
                        <button type="button" onClick={exportData} className="bg-slate-800 hover:bg-slate-700 text-white font-bold px-5 py-3 rounded-xl"><i className="fa-solid fa-file-export ml-2" aria-hidden="true"></i> نزّل نسخة احتياطية</button>
                    <label className="bg-white border-2 border-slate-200 hover:border-violet-400 text-slate-700 font-bold px-5 py-3 rounded-xl cursor-pointer text-center">
                        <i className="fa-solid fa-file-import ml-2" aria-hidden="true"></i> رجّع من نسخة
                        <input type="file" accept="application/json,.json" className="hidden" onChange={(e) => { if (e.target.files[0]) importData(e.target.files[0]); e.target.value = ''; }} />
                    </label>
                    </div>
                    {pending && (
                        <div className="mt-3 bg-amber-50 border border-amber-200 rounded-xl p-3.5" role="alert">
                            <p className="font-bold text-slate-800 leading-relaxed">هالنسخة{pending.date ? ` من ${pending.date.toLocaleDateString('ar-KW-u-nu-latn', { day: 'numeric', month: 'long', year: 'numeric' })}` : ''}، وفيها {pending.habits === 0 ? 'ولا عادة' : pending.habits === 1 ? 'عادة وحدة' : pending.habits === 2 ? 'عادتين' : `${pending.habits} عادات`}. {habits.length ? 'إذا رجعتها، بتنحط مكان عاداتك الموجودة الحين. أكيد؟' : 'نرجعها؟'}</p>
                            <div className="flex gap-2 mt-3"><button type="button" onClick={doImport} className="min-h-[44px] bg-violet-700 text-white font-black px-5 rounded-xl">إي، رجّعها</button><button type="button" onClick={() => setPending(null)} className="min-h-[44px] text-slate-600 font-bold px-4">لا</button></div>
                        </div>
                    )}
                    {importMsg && <p className="mt-3 font-bold text-slate-700" role="status">{importMsg}</p>}
                </SetRow>
                <SetRow id="reset" icon="fa-trash" title="امسح كل بياناتي" danger open={openSet === 'reset'} onToggle={() => { setConfirmReset(false); toggleSet('reset'); }}>
                    <p className="text-slate-600 font-bold text-sm mb-3">بينمسح كل شي بهالجهاز: عاداتك، ومحاسبتك، ومراجعاتك، واللي كتبته بالدروس.</p>
                    {confirmReset ? (
                        <button type="button" onClick={resetAll} className="bg-rose-600 hover:bg-rose-700 text-white font-bold px-5 py-3 rounded-xl">{(syncMeta() || {}).key ? 'أكيد؟ بيمسح كل شي، حتى المحفوظ بكودك' : 'أكيد؟ بيمسح كل شي'}</button>
                    ) : (
                        <button type="button" onClick={() => setConfirmReset(true)} className="bg-white border-2 border-rose-200 hover:border-rose-400 text-rose-600 font-bold px-5 py-3 rounded-xl"><i className="fa-solid fa-trash ml-2" aria-hidden="true"></i> امسح كل بياناتي</button>
                    )}
                </SetRow>
            </section>
            </>)}
        </div>
    );
};

createRoot(document.getElementById('root')).render(<App />);
