import React, { useState } from 'react';

export const daysWord = (n) => (n === 1 ? 'يوم' : n === 2 ? 'يومين' : n <= 10 ? 'أيام' : 'يوم');

// تحسنك وتراجعك: كل واحد بطاقة لحاله، وشريط لحاله
export const CurveCard = ({ up, id, small }) => {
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
                <p className={`font-black leading-tight tabular-nums ${small ? 'text-3xl' : 'text-4xl'} ${up ? 'text-violet-800' : 'text-slate-600'}`} dir="ltr">×{v >= 10 ? v.toFixed(1) : v.toFixed(2)}</p>
            </div>
            <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto -scale-x-100 my-2" dir="ltr" aria-hidden="true">
                <line x1={P} x2={W - P} y1={Y(1)} y2={Y(1)} stroke={up ? '#C4B5FD' : '#CBD5E1'} strokeWidth="2" strokeDasharray="5 6" />
                <polyline points={line(365)} fill="none" stroke={c} strokeWidth="3" strokeLinecap="round" opacity=".18" />
                <polyline points={line(days)} fill="none" stroke={c} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
                <circle cx={X(days)} cy={Y(v)} r="8" fill={c} stroke="#fff" strokeWidth="3" />
            </svg>
            <label htmlFor={id} className={`block font-black mb-2 ${up ? 'text-violet-900' : 'text-slate-700'}`}><span className="tabular-nums">{when}</span></label>
            <input id={id} type="range" min="1" max="365" value={days} onChange={(e) => setDays(+e.target.value)} className={up ? '' : 'rg-down'} aria-valuetext={`${when}: ${v.toFixed(2)} من مستواك اليوم`} />
        </div>
    );
};
