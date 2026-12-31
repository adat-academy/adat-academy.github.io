import React, { useState, useEffect, useRef } from 'react';
import { Guy } from './law1.jsx';

// "يوم واحد"، "يومين"، "5 أيام"، "12 يوم"
export const countDays = (n) => (n === 1 ? 'يوم واحد' : n === 2 ? 'يومين' : `${n} ${daysWord(n)}`);
export const daysWord = (n) => (n === 1 ? 'يوم' : n === 2 ? 'يومين' : n <= 10 ? 'أيام' : 'يوم');

// نفس القاعدة لأي كلمة: 1 "بطاقة وحدة"، 2 "بطاقتين"، 3 لين 10 "3 بطاقات"، 11 وفوق "28 بطاقة"
const count = (one, two, few, many) => (n) => (n === 1 ? one : n === 2 ? two : `${n} ${n >= 3 && n <= 10 ? few : many}`);
export const countCards = count('بطاقة وحدة', 'بطاقتين', 'بطاقات', 'بطاقة');
export const countNights = count('ليلة وحدة', 'ليلتين', 'ليالي', 'ليلة');

// الشخصية تمشي سنة كاملة: بطاقة تصعد (تتقدم) وبطاقة تنزل (تتراجع)
export const CurveCard = ({ up, id }) => {
    const [days, setDays] = useState(1), [run, setRun] = useState(false);
    const raf = useRef(0);
    useEffect(() => () => cancelAnimationFrame(raf.current), []);
    const stop = () => { cancelAnimationFrame(raf.current); setRun(false); };
    const play = () => {
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setDays(365); return; }
        let t0 = 0; cancelAnimationFrame(raf.current); setRun(true);
        const tick = (now) => { if (!t0) t0 = now; const p = Math.min(1, (now - t0) / 5000); setDays(Math.max(1, Math.round(1 + 364 * p))); if (p < 1) raf.current = requestAnimationFrame(tick); else setRun(false); };
        raf.current = requestAnimationFrame(tick);
    };
    const base = up ? 1.01 : 0.99, f = (k) => Math.pow(base, k), v = f(days), full = f(365);
    const X = (k) => 364 - 322 * k / 365, Y = (n) => (up ? 152 - 100 * (n - 1) / (full - 1) : 60 + 104 * (1 - n));
    const line = (d) => Array.from({ length: 61 }, (_, i) => d * i / 60).map((k) => `${X(k).toFixed(1)},${Y(f(k)).toFixed(1)}`).join(' ');
    const when = days === 1 ? 'اليوم الأول' : days === 2 ? 'بعد يومين' : days === 365 ? 'بعد سنة كاملة' : `بعد ${days} ${daysWord(days)}`;
    const c = 'var(--k)', same = days < 8;
    const res = same ? 'للحين ما تحس بفرق' : up ? (v >= 1.95 && v < 2.05 ? 'صرت أحسن بمرتين' : v < 2 ? `صرت أحسن بـ⁦${Math.round((v - 1) * 100)}%⁩` : `صرت أحسن بـ⁦${v >= 10 ? Math.floor(v) : v.toFixed(1)}⁩ ${v >= 2.95 && v < 10.5 ? 'مرات' : 'مرة'}`) : `بقى ⁦${Math.round(v * 100)}%⁩ من مستواك`;
    return (
        <div className={`cv ${up ? 'cv-up' : 'cv-dn'}`}>
            <p className="cv-t"><span>{up ? 'إذا تحسّنت' : 'إذا تراجعت'} ⁦1%⁩ كل يوم</span><span className="cv-b"><i className={`fa-solid ${up ? 'fa-arrow-up' : 'fa-arrow-down'}`} aria-hidden="true"></i>{up ? 'تتقدم' : 'تتراجع'}</span></p>
            <svg viewBox="0 0 400 214" role="img" aria-label={`${when}: ${res}`}>
                <polygon points={`${X(0)},184 ${line(365)} ${X(365)},184`} fill={c} opacity=".1" /><polygon points={`${X(0)},184 ${line(days)} ${X(days)},184`} fill={c} opacity=".24" />
                <path d={`M388 ${Y(1)} H12`} stroke="#94A3B8" strokeWidth="2" strokeDasharray="3 7" strokeLinecap="round" />
                <text x={up ? 250 : 60} y={up ? 173 : Y(1) - 9} textAnchor="middle" fill="var(--kt)">مستواك اليوم</text>
                <polyline points={line(365)} fill="none" stroke={c} strokeWidth="3" opacity=".3" strokeLinecap="round" /><polyline points={line(days)} fill="none" stroke={c} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M388 185 H12" stroke="#94A3B8" strokeWidth="2" strokeLinecap="round" /><text x="388" y="206" fill="var(--kt)">اليوم</text><text x="12" y="206" textAnchor="end" fill="var(--kt)">بعد سنة</text>
                <Guy x={X(days)} y={Y(v)} s={0.56} mood={same ? 'look' : up ? 'happy' : 'tired'} to={[-4, up ? -3 : 3]} fill={same || up ? '#6D4FE0' : '#7C8499'} />
            </svg>
            <p className="cv-n">{res}</p>
            <label htmlFor={id} className="block cv-w">{when}</label>
            <input id={id} type="range" min="1" max="365" value={days} onChange={(e) => { stop(); setDays(+e.target.value); }} aria-valuetext={`${when}: ${res}`} />
            <button type="button" className="cv-go" onClick={play} disabled={run}>{run ? 'السنة تمشي...' : days === 365 ? 'شوفها مرة ثانية' : 'شوف سنة كاملة'}</button>
        </div>
    );
};
