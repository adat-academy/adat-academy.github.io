import React, { useState, useEffect, useRef } from 'react';
import { Guy, Defs, Item, cut } from './law1.jsx';

const Room = ({ children, label }) => (
    <svg viewBox="0 0 340 216" role="img" aria-label={label}>
        <Defs />
        <g clipPath="url(#gClip)"><rect width="340" height="216" fill="url(#gWall)" /><rect y="172" width="340" height="44" fill="url(#gFloor)" />{children}</g>
    </svg>
);
const Shade = ({ x, y = 198, r = 34 }) => <ellipse cx={x} cy={y} rx={r} ry="5" fill="#3B1E8F" opacity=".25" />;

// ---- 1: الهدية مرتين. أول مرة مفاجأة فالحماس يطلع لما تنفتح، وثاني مرة يطلع وهو ناطر
const WAIT = 4.2, END = 7;
const level = (t, r) => (t <= WAIT ? (r === 1 ? 0.13 + 0.05 * Math.sin(t * 2.2) : 0.13 + 0.87 * Math.pow(t / WAIT, 1.5))
    : r === 1 ? 0.13 + 0.05 * Math.sin(WAIT * 2.2) + 0.85 * Math.min(1, (t - WAIT) / 0.45) * Math.exp(-Math.max(0, t - WAIT - 0.7) * 0.75) : 0.3 + 0.7 * Math.exp(-(t - WAIT) * 1.3));
export const Gift = () => {
    const [t, setT] = useState(-1), [r, setR] = useState(1);
    const raf = useRef(0);
    useEffect(() => () => cancelAnimationFrame(raf.current), []);
    const play = (round) => {
        setR(round);
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setT(END); return; }
        let t0 = 0; cancelAnimationFrame(raf.current);
        const tick = (now) => { if (!t0) t0 = now; const v = Math.min(END, (now - t0) / 1000); setT(v); if (v < END) raf.current = requestAnimationFrame(tick); };
        raf.current = requestAnimationFrame(tick);
    };
    const idle = t < 0, open = t >= WAIT, done = t >= END, k = idle ? 0 : Math.min(1, t / WAIT);
    const X = (v) => 318 - (296 * v) / END, Y = (v) => 306 - 62 * level(v, r);
    const path = (to, rr) => Array.from({ length: 90 }, (_, i) => (to * i) / 89).map((v) => `${X(v).toFixed(1)},${(306 - 62 * level(v, rr)).toFixed(1)}`).join(' ');
    const know = r === 2; // يدري شنو داخلها
    const shake = open || idle ? 0 : know ? Math.sin(t * (9 + 13 * k)) * (1 + 6 * k * k) : Math.sin(t * 5) * 1.2, pop = open ? Math.min(1, (t - WAIT) / 0.5) : 0, e = 1 - Math.pow(1 - pop, 3);
    return (
        <div>
            <svg viewBox="0 0 340 326" role="img" aria-label={!done ? 'هدية مسكرة، وتحتها خط الحماس' : know ? 'ثاني مرة: خط الحماس ارتفع وهو ناطر، قبل ما تنفتح الهدية' : 'أول مرة: خط الحماس ارتفع لما انفتحت الهدية'}>
                <Defs />
                <g clipPath="url(#gClip)">
                    <rect width="340" height="216" fill="url(#gWall)" /><rect y="172" width="340" height="44" fill="url(#gFloor)" />
                    <circle cx="224" cy="140" r={56 + 34 * k} fill="url(#gHalo)" opacity={idle ? 0.25 : open ? 0.9 - 0.4 * pop : know ? 0.25 + 0.65 * k : 0.25} />
                    <Shade x={92} /><Guy x={92} y={198 - (open || idle ? 0 : Math.abs(Math.sin(t * 7)) * (know ? 8 * k : 0))} mood={open ? 'happy' : 'look'} to={[4, 1]} />
                    {know && !open && <g className="a-in"><circle cx="112" cy="104" r="4" fill="#fff" /><circle cx="122" cy="92" r="6" fill="#fff" /><circle cx="144" cy="66" r="25" fill="#fff" /><path transform="translate(144 67) scale(.68)" d="M0 -24 L7 -8 L24 -6 L11 5 L15 22 L0 13 L-15 22 L-11 5 L-24 -6 L-7 -8Z" fill="#FFC93C" /></g>}
                    <Shade x={224} r={44} />
                    <g transform={`rotate(${shake.toFixed(2)} 224 196) translate(224 196)`}>
                        {open && <g transform={`translate(0 ${-46 - 44 * e}) scale(${0.3 + 0.7 * e})`}><path d="M0 -24 L7 -8 L24 -6 L11 5 L15 22 L0 13 L-15 22 L-11 5 L-24 -6 L-7 -8Z" fill="#FFC93C" stroke="#fff" strokeWidth="3" strokeLinejoin="round" /></g>}
                        <rect x="-36" y="-50" width="72" height="50" rx="7" fill="#DB2777" /><rect x="-7" y="-50" width="14" height="50" fill="#FFD9EA" />
                        <g transform={`translate(${64 * e} ${-26 * Math.sin(Math.PI * e) + 32 * e}) rotate(${58 * e})`}><rect x="-42" y="-66" width="84" height="18" rx="6" fill="#F472B6" /><rect x="-7" y="-66" width="14" height="18" fill="#FFD9EA" /><path d="M0 -66 C-8 -88 -30 -84 -22 -70 C-18 -64 -6 -66 0 -66 C8 -88 30 -84 22 -70 C18 -64 6 -66 0 -66Z" fill="none" stroke="#FFD9EA" strokeWidth="6" strokeLinejoin="round" /></g>
                    </g>
                    {open && Array.from({ length: 14 }, (_, i) => { const a = (i * 137.5 * Math.PI) / 180, r = (40 + (i % 5) * 16) * e, f = Math.min(1, (t - WAIT) / 1.8); return <rect key={i} x="-3" y="-5" width="6" height="10" rx="1.5" fill={['#F43F5E', '#10B981', '#3B82F6', '#F59E0B'][i % 4]} opacity={1 - f} transform={`translate(${224 + Math.cos(a) * r} ${124 + Math.sin(a) * r + 60 * f * f}) rotate(${i * 40 + 200 * f})`} />; })}
                </g>
                <path d="M322 312 H18" stroke="var(--ln)" strokeWidth="3" strokeLinecap="round" /><text x="322" y="238" fill="var(--txt)">الحماس</text>
                {open && <g className="a-in"><path d={`M${X(WAIT)} 238 V312`} stroke="var(--c)" strokeWidth="2" strokeDasharray="4 5" /><text x={X(WAIT) - 8} y="233" textAnchor="start" fill="var(--c)">انفتحت</text></g>}
                {know && <g><polyline points={path(END, 1)} fill="none" stroke="#94A3B8" strokeWidth="4" strokeLinecap="round" strokeDasharray="1 8" /></g>}
                {!idle && <><polyline points={path(t, r)} fill="none" stroke="var(--c)" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" /><circle cx={X(t)} cy={Y(t)} r="7.5" fill="var(--c)" stroke="var(--card)" strokeWidth="3" /></>}
            </svg>
            {know && <p className="gf-key"><span><i style={{ background: '#94A3B8' }}></i>أول مرة</span><span><i style={{ background: 'var(--c)' }}></i>ثاني مرة</span></p>}
            <button type="button" className="lx-btn" onClick={() => play(idle ? 1 : know ? 1 : 2)} disabled={!idle && !done}>{idle ? 'افتح الهدية' : done ? (know ? 'عيدها من الأول' : 'جرّبها مرة ثانية') : open ? 'انفتحت' : `انطر... ${Math.ceil(WAIT - t)}`}</button>
            <div role="status">{done && (know
                ? <p className="lx-out"><b>ثاني مرة تحمست وإنت ناطر</b>لأنك صرت تدري شنو داخلها. وهالحماس اللي قبل الشي اهو اللي يخليك تقوم وتسويه.<small className="gf-n">الرسمة تقرّب الفكرة، مو قياس لمخك.</small></p>
                : <p className="lx-out"><b>أول مرة تحمست لما انفتحت</b>لأنها مفاجأة وما كنت تدري شنو داخلها. جرّبها مرة ثانية وشوف الفرق.</p>)}</div>
        </div>
    );
};

// ---- 2: الخلاط
export const Blend = ({ need, want }) => {
    const on = !!(need && want), n = (need ? 1 : 0) + (want ? 1 : 0);
    return (
        <Room label={on ? `الخلطة جاهزة: ${need}، وبعدها ${want}` : 'خلاط ينطر شي لازم تسويه وشي تحبه'}>
            <Shade x={84} /><Guy x={84} y={198} mood={on ? 'happy' : 'look'} to={[4, -1]} />
            <Shade x={222} r={48} />
            <g className="bl" data-on={on || undefined}>
                <path d="M190 172 H254 L262 198 H182Z" fill="#6B4DB3" /><circle cx="222" cy="186" r="6" fill={on ? '#10B981' : '#FFE9A8'} />
                <clipPath id="blJar"><path d="M178 66 H266 L254 172 H190Z" /></clipPath>
                <path d="M178 66 H266 L254 172 H190Z" fill="#fff" opacity=".75" />
                <g clipPath="url(#blJar)">
                    <rect className="bl-l" x="170" y="60" width="104" height="112" fill="#0EA5E9" style={{ transform: `translateY(${need ? (want ? 28 : 66) : 112}px)` }} />
                    <rect className="bl-l" x="170" y="60" width="104" height="112" fill="#EC4899" style={{ transform: `translateY(${want ? (need ? 70 : 66) : 112}px)` }} />
                    <g className="bl-mix"><rect x="170" y="86" width="104" height="90" fill="#A855F7" /><g className="bl-sp"><path d="M222 100 a30 30 0 1 1 -30 30 a22 22 0 1 0 22 -22 a14 14 0 1 1 -14 14" fill="none" stroke="#F5D0FE" strokeWidth="7" strokeLinecap="round" /></g></g>
                </g>
                <path d="M178 66 H266 L254 172 H190Z" fill="none" stroke="#C4B5FD" strokeWidth="4" strokeLinejoin="round" /><path d="M264 84 C290 84 288 142 257 144" fill="none" stroke="#C4B5FD" strokeWidth="7" strokeLinecap="round" />
                <rect x="172" y="54" width="100" height="14" rx="6" fill="#6B4DB3" /><rect x="212" y="42" width="20" height="14" rx="5" fill="#8E6FD0" />
            </g>
            {n < 2 && <g className="a-in">
                {!need && <g className="bl-ing"><rect x="178" y="8" width="38" height="28" rx="9" fill="#0EA5E9" /><path d="M189 22 l6 6 l11 -12" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" /></g>}
                {!want && <g className="bl-ing"><rect x="228" y="8" width="38" height="28" rx="9" fill="#EC4899" /><path d="M247 30 C236 23 236 14 242 14 C245 14 247 17 247 18 C247 17 249 14 252 14 C258 14 258 23 247 30Z" fill="#fff" /></g>}
            </g>}
        </Room>
    );
};

// ---- 3: الشلة. لونه يصير مثل لونهم
export const PALS = [
    [1, 'يتمرنون', true], [3, 'يدرسون ويجتهدون', true], [5, 'يحافظون على صلاتهم', true],
    [6, 'يقرون', true], [2, 'يسهرون للفجر', false], [4, 'يتحلطمون وايد', false],
];
const PROP = {
    1: <path d="M-9 -5 v10 M9 -5 v10 M-13 -2 v4 M13 -2 v4 M-9 0 h18" stroke="#1E1B3A" strokeWidth="4" strokeLinecap="round" />,
    3: <path d="M-10 7 L6 -9 L11 -4 L-5 12 L-12 13Z M3 -6 l5 5" fill="#F59E0B" stroke="#1E1B3A" strokeWidth="2" strokeLinejoin="round" />,
    5: <path d="M-11 9 C-11 0 0 -5 0 -11 C0 -5 11 0 11 9Z M-11 9 h22" fill="#0F9D76" stroke="#0F9D76" strokeWidth="2" strokeLinejoin="round" />,
    6: <path d="M0 -6 C-5 -10 -11 -9 -13 -8 V8 C-10 7 -5 7 0 10 C5 7 10 7 13 8 V-8 C11 -9 5 -10 0 -6Z M0 -6 V10" fill="#fff" stroke="#E11D48" strokeWidth="2.5" strokeLinejoin="round" />,
    2: <path d="M4 -11 a11 11 0 1 0 8 16 a10 10 0 0 1 -8 -16Z" fill="#7C5CF0" />,
    4: <path d="M-9 7 a7 7 0 0 1 1 -14 a9 9 0 0 1 17 3 a6 6 0 0 1 0 11Z" fill="#64748B" />,
};
const SEAT = [[116, 0.72], [224, 0.72], [66, 0.66], [274, 0.66], [24, 0.58], [316, 0.58]];
const mixc = (a, b, k) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * k)).join(',')})`;
export const Circle = ({ ids }) => {
    const on = ids.map((i) => PALS.find((p) => p[0] === i)).filter(Boolean), good = on.filter((p) => p[2]).length, bad = on.length - good, k = on.length ? (good - bad) / on.length : 0;
    const main = mixc([91, 69, 208], k >= 0 ? [5, 150, 105] : [100, 116, 139], Math.min(1, Math.abs(k)) * Math.min(1, on.length / 2));
    return (
        <Room label={!on.length ? 'قاعد بروحه' : k > 0 ? 'قاعد ويا ربع يسوون عادات زينة، وصار لونه مثلهم' : k < 0 ? 'قاعد ويا ربع عاداتهم تضره، وصار لونه مثلهم' : 'ربعه نص بنص'}>
            <rect x="24" y="28" width="292" height="3" rx="2" fill="#C4B5FD" opacity=".7" />{[40, 92, 144, 196, 248, 300].map((x, i) => <circle key={x} cx={x} cy={i % 2 ? 36 : 34} r="5" fill={['#F59E0B', '#EC4899', '#10B981'][i % 3]} />)}
            {on.map((p, i) => { const [x, s] = SEAT[i], y = 196 - (i > 1 ? 8 : 2) - (i > 3 ? 6 : 0); return (
                <g key={p[0]} className="pal"><Shade x={x} y={y} r={26 * s + 6} /><Guy x={x} y={y} s={s} mood={p[0] === 2 ? 'sleep' : p[0] === 4 ? 'tired' : 'happy'} fill={p[2] ? '#059669' : '#64748B'} />
                    <g transform={`translate(${x} ${y - 82 * s - 22})`}><circle r="19" fill="#fff" /><g transform="scale(.82)">{PROP[p[0]]}</g></g></g>); })}
            <Shade x={170} y={204} r={38} /><Guy x={170} y={204} s={1.12} mood={!on.length ? 'look' : k < 0 ? 'tired' : k > 0 ? 'happy' : 'look'} fill={main} />
        </Room>
    );
};

// ---- 4: الصخرة تصير بالون
export const Night = ({ on }) => (
    <svg viewBox="0 0 340 216" role="img" aria-label={on ? 'ليل ونجوم، ونور نازل على سجادته' : 'ليل، وصخرة مكتوب عليها ثقيل على راسه'}>
        <Defs />
        <defs><linearGradient id="nySky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#120B33" /><stop offset="1" stopColor="#3B2A78" /></linearGradient><linearGradient id="nyRay" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFF3C4" stopOpacity=".75" /><stop offset="1" stopColor="#FFF3C4" stopOpacity=".08" /></linearGradient></defs>
        <g clipPath="url(#gClip)" className="lf ny" data-on={on || undefined}>
            <rect width="340" height="216" fill="url(#nySky)" />
            <g className="ny-st" fill="#FFF3C4">{[[40, 40], [84, 78], [118, 30], [226, 26], [262, 88], [304, 120], [22, 112], [198, 62], [142, 72], [316, 52]].map(([x, y], i) => <circle key={x} cx={x} cy={y} r={i % 3 ? 2 : 3.2} style={{ animationDelay: `${i * 0.35}s` }} />)}</g>
            <path d="M286 30 a20 20 0 1 0 14 34 a17 17 0 0 1 -14 -34Z" fill="#FFE9A8" />
            <path d="M0 186 Q170 174 340 186 V216 H0Z" fill="#241A57" />
            <path className="ny-ray" d="M150 0 H190 L236 204 H104Z" fill="url(#nyRay)" />
            <path d="M118 190 H222 L238 210 H102Z" fill="#0F9D76" /><path d="M128 194 H212 L222 206 H118Z" fill="none" stroke="#FDE68A" strokeWidth="2.5" />
            <g className="lf-sq"><Guy x={170} y={200} s={0.95} mood={on ? 'happy' : 'tired'} /></g>
            <Rock word="ثقيل" />
        </g>
    </svg>
);
const Rock = ({ word }) => <g className="lf-rock"><path d="M122 132 L112 104 L132 76 L172 68 L212 80 L228 108 L216 132Z" fill="#64748B" /><path d="M132 76 L148 98 L112 104 M148 98 L172 68 M148 98 L156 132" fill="none" stroke="#475569" strokeWidth="2.5" strokeLinejoin="round" /><text x="186" y="112" textAnchor="middle" fill="#fff" style={{ fontSize: 19 }}>{word}</text></g>;
export const Lift = ({ on }) => (
    <svg viewBox="0 0 340 216" role="img" aria-label={on ? 'كلمة فرصة صارت بالون يرفعه' : 'صخرة مكتوب عليها ثقيل على راسه'}>
        <Defs />
        <defs><linearGradient id="lfSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#BFE3FF" /><stop offset="1" stopColor="#F3E4FF" /></linearGradient></defs>
        <g clipPath="url(#gClip)" className="lf" data-on={on || undefined}>
            <rect width="340" height="216" fill="url(#lfSky)" />
            <g className="lf-cloud" fill="#fff" opacity=".85"><path d="M34 74 a14 14 0 0 1 4 -27 a20 20 0 0 1 38 4 a12 12 0 0 1 2 23Z" /><path d="M262 104 a12 12 0 0 1 3 -23 a17 17 0 0 1 32 3 a10 10 0 0 1 2 20Z" /></g>
            <path d="M0 184 Q170 164 340 184 V216 H0Z" fill="#86D9A8" />
            <ellipse className="lf-sh" cx="170" cy="196" rx="38" ry="5" fill="#14532D" opacity=".3" />
            <g className="lf-guy">
                <g className="lf-bal"><path d="M170 112 C168 122 172 130 170 138" fill="none" stroke="#9D174D" strokeWidth="2.5" /><path d="M170 108 C134 86 132 22 170 22 C208 22 206 86 170 108Z" fill="#EC4899" /><path d="M164 112 L170 106 L176 112Z" fill="#BE185D" /><path d="M150 44 C152 36 158 32 162 31" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" opacity=".8" /><text x="170" y="70" textAnchor="middle" fill="#fff" style={{ fontSize: 17 }}>فرصة</text></g>
                <g className="lf-sq"><Guy x={170} y={196} s={0.8} mood={on ? 'happy' : 'tired'} /></g>
            </g>
            <Rock word="ثقيل" />
        </g>
    </svg>
);

// ---- 5: كل خسارة تنلصق عليها، ولمعتها تروح
const TAG = [[262, 46, 7], [166, 62, -8], [276, 112, 5]];
export const Cost = ({ kind, costs }) => {
    const n = costs.length;
    return (
        <Room label={n ? `بانت خساراتها: ${costs.join('، ')}` : 'العادة تلمع، وما يشوف إلا متعتها'}>
            <circle className="cs-glow" cx="220" cy="118" r="78" fill="url(#gHalo)" style={{ opacity: 1 - n / 2.2 < 0 ? 0 : 1 - n / 2.2 }} />
            <path d="M176 160 H264 V168 H176Z" fill="#6B4DB3" /><path d="M188 168 V198 M252 168 V198" stroke="#6B4DB3" strokeWidth="7" strokeLinecap="round" />
            <g className="cs-it" data-n={n}><Item k={kind} x={220} y={kind === 'jar' ? 126 : 130} z={1.45} /></g>
            <g className="cs-st" style={{ opacity: n / 3 }} fill="none" stroke="#65A30D" strokeWidth="4" strokeLinecap="round"><path d="M196 88 q-7 -9 0 -18 t0 -18" /><path d="M220 80 q-7 -9 0 -18 t0 -18" /><path d="M244 88 q-7 -9 0 -18 t0 -18" /></g>
            {!n && <g className="cs-sp" fill="#fff"><path d="M178 84 l3 8 l8 3 l-8 3 l-3 8 l-3 -8 l-8 -3 l8 -3Z" /><path d="M268 72 l2.5 7 l7 2.5 l-7 2.5 l-2.5 7 l-2.5 -7 l-7 -2.5 l7 -2.5Z" /></g>}
            {costs.map((c, i) => { const w = Math.max(52, cut(c, 11).length * 8.6 + 20); return <g key={c} transform={`translate(${Math.min(TAG[i][0], 332 - w / 2)} ${TAG[i][1]}) rotate(${TAG[i][2]})`}><g className="a-pop"><rect x={-w / 2} y="-15" width={w} height="30" rx="8" fill="#BE123C" stroke="#fff" strokeWidth="2.5" /><text y="5" textAnchor="middle" fill="#fff">{cut(c, 11)}</text></g></g>; })}
            <g className="cs-guy" data-n={n}><Shade x={80} /><Guy x={80} y={198} mood={n > 1 ? 'yuck' : 'look'} to={n ? [2, 3] : [4, -1]} fill={n > 1 ? '#5E8C3A' : undefined} /></g>
        </Room>
    );
};
