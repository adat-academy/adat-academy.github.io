import React, { useState, useEffect, useRef } from 'react';

// مكعب الثلج: كل الشكل دالة وحدة من m (من 0 لـ 4)، فالمكعب نفسه ينعم ويصير ماي بدون قطع
const P = { T: [170, 34], R: [226, 62], Rb: [226, 122], B: [170, 152], Lb: [114, 122], L: [114, 62], C: [170, 92] };
const mix = (a, b, k) => a + (b - a) * k;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (a, b, v) => { const k = clamp((v - a) / (b - a)); return k * k * (3 - 2 * k); };
// مضلع بزوايا ناعمة: rr قريب من 0 حاد، و0.5 دائري بالكامل
const soft = (pts, rr) => {
    const n = pts.length; let d = '';
    pts.forEach((p, i) => {
        const a = pts[(i + n - 1) % n], b = pts[(i + 1) % n];
        const s = [mix(p[0], a[0], rr), mix(p[1], a[1], rr)], e = [mix(p[0], b[0], rr), mix(p[1], b[1], rr)];
        d += `${i ? 'L' : 'M'}${s[0].toFixed(2)} ${s[1].toFixed(2)}Q${p[0].toFixed(2)} ${p[1].toFixed(2)} ${e[0].toFixed(2)} ${e[1].toFixed(2)}`;
    });
    return d + 'Z';
};

export const Ice = ({ heat, label }) => {
    const [s, setS] = useState({ m: heat, p: 1, from: heat });
    const cur = useRef(heat), raf = useRef(0);
    useEffect(() => {
        const from = cur.current, to = heat;
        if (from === to) return undefined;
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { cur.current = to; setS({ m: to, p: 1, from: to }); return undefined; }
        const T = to < from ? 1300 : to === 4 ? 3600 : 1300; let t0 = 0;
        const tick = (now) => {
            if (!t0) t0 = now;
            const p = clamp((now - t0) / T), e = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
            cur.current = mix(from, to, e); setS({ m: cur.current, p, from });
            if (p < 1) raf.current = requestAnimationFrame(tick);
        };
        raf.current = requestAnimationFrame(tick);
        return () => cancelAnimationFrame(raf.current);
    }, [heat]);

    const { m, p, from } = s, up = heat >= from;
    const k = m <= 1 ? 0 : m <= 2 ? mix(0, 0.07, m - 1) : m <= 3 ? mix(0.07, 0.2, m - 2) : mix(0.2, 1, m - 3);
    const h = mix(1, 0.13, Math.pow(k, 1.15)), w = mix(1, 1.62, k * k), rr = mix(0.05, 0.5, smooth(0, 0.62, k));
    const q = Object.fromEntries(Object.entries(P).map(([n, [x, y]]) => [n, [170 + (x - 170) * w, 152 - (152 - y) * h]]));
    const face = 1 - smooth(0.3, 0.85, k), rot = up && p < 1 && heat < 4 ? Math.sin(p * Math.PI * 4) * (1 - p) * 1.5 : 0;
    const crack = smooth(1.35, 2, m) * (1 - smooth(0.24, 0.42, k)), pool = smooth(1.5, 4, m);
    const inset = 0.03 + rr * 0.75, ln = (a, b) => [mix(a[0], b[0], inset), mix(a[1], b[1], inset)];
    const drops = !up || p >= 1 ? [] : heat === 2 ? [[212, 0.25]] : heat === 3 ? [[128, 0.1], [216, 0.36]] : heat === 4 ? [[122, 0.02], [220, 0.12], [150, 0.22]] : [];
    const last = heat === 4 && up ? p : 0;
    return (
        <svg viewBox="0 0 340 216" role="img" aria-label={label}>
            <defs>
                <radialGradient id="iGlow"><stop offset="0" stopColor="#C084FC" stopOpacity=".5" /><stop offset=".55" stopColor="#A78BFA" stopOpacity=".18" /><stop offset="1" stopColor="#A78BFA" stopOpacity="0" /></radialGradient>
                <radialGradient id="iShade"><stop offset="0" stopColor="#3B1E8F" stopOpacity=".32" /><stop offset="1" stopColor="#3B1E8F" stopOpacity="0" /></radialGradient>
                <linearGradient id="iL" x1="0" y1="0" x2=".5" y2="1"><stop offset="0" stopColor="#C4B5FD" /><stop offset="1" stopColor="#7C5CF0" /></linearGradient>
                <linearGradient id="iR" x1="0" y1="0" x2=".3" y2="1"><stop offset="0" stopColor="#8B6CF5" /><stop offset="1" stopColor="#4C2FC4" /></linearGradient>
                <linearGradient id="iT" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#FBF9FF" /><stop offset="1" stopColor="#CFC2FE" /></linearGradient>
            </defs>
            <ellipse cx="170" cy="100" rx="140" ry="98" fill="url(#iGlow)" opacity={0.25 + 0.75 * clamp(m / 4)} />
            <ellipse cx="170" cy={mix(156, 150, k)} rx={mix(84, 118, k)} ry={mix(13, 17, k)} fill="url(#iShade)" />
            {[0, 1].map((i) => { const r = clamp((last - 0.62 - i * 0.12) / 0.26); return r > 0 && r < 1 ? <ellipse key={i} cx="170" cy="146" rx={90 + r * 46} ry={9 + r * 9} fill="none" stroke="#A78BFA" strokeWidth="2" opacity={(1 - r) * 0.7} /> : null; })}
            <ellipse cx="170" cy="150" rx={mix(24, 88, pool)} ry={mix(3, 9, pool)} fill="#A996FB" opacity={smooth(1.4, 2, m) * 0.85 * (1 - smooth(0.55, 0.9, k))} />
            <g transform={`rotate(${rot.toFixed(3)} 170 152)`}>
                <path d={soft([q.T, q.R, q.Rb, q.B, q.Lb, q.L], rr)} fill="url(#iL)" />
                <path d={soft([q.C, q.R, q.Rb, q.B], rr)} fill="url(#iR)" opacity={face} />
                <path d={soft([q.T, q.R, q.C, q.L], Math.max(rr, 0.05))} fill="url(#iT)" opacity={mix(0.75, 1, face)} />
                <path d={`M${ln(q.L, q.C)} L${q.C} L${ln(q.R, q.C)} M${q.C} L${ln(q.B, q.C)}`} fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" opacity={0.8 * Math.pow(1 - smooth(0.1, 0.5, k), 1.5)} />
                <path d={`M${mix(q.L[0], q.C[0], 0.2)} ${mix(q.L[1], q.Lb[1], 0.42)} V${mix(q.L[1], q.Lb[1], 0.95)}`} stroke="#fff" strokeWidth="6" strokeLinecap="round" opacity={0.55 * face} />
                <path transform={`translate(170 152) scale(${w} ${h}) translate(-170 -152)`} d="M197 92 L189 101 L199 109 L192 124 M189 101 L180 106 M199 109 L210 111" pathLength="1" strokeDasharray="1 1" strokeDashoffset={1 - smooth(1.35, 3, m)} fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" opacity={crack * 0.9} />
            </g>
            {drops.map(([x, d0]) => { const t = clamp((p - d0) / 0.5); if (t <= 0 || t >= 1) return null; const g = smooth(0, 0.35, t), y = mix(112, 146, Math.pow(clamp((t - 0.3) / 0.7), 2)); return <path key={x} transform={`translate(${x} ${y}) scale(${g * 0.75})`} d="M0 -9 C4 -3 6 0 6 3 A6 6 0 0 1 -6 3 C-6 0 -4 -3 0 -9Z" fill="#DDD3FF" opacity={0.95 * (1 - smooth(0.8, 1, t))} />; })}
            <path d="M290 188 H50" stroke="var(--ln)" strokeWidth="6" strokeLinecap="round" /><path d={`M290 188 H${290 - 60 * m}`} stroke="currentColor" strokeWidth="6" strokeLinecap="round" />
            {[0, 1, 2, 3, 4].map((i) => { const on = m >= i - 0.02; return <circle key={i} cx={290 - i * 60} cy="188" r="8" fill={on ? 'currentColor' : 'var(--card)'} stroke={on ? 'currentColor' : 'var(--ln)'} strokeWidth="3" style={{ transition: 'fill .3s, stroke .3s' }} />; })}
            <text x="290" y="214" textAnchor="middle" fill="var(--txt)" direction="ltr">-4°</text><text x="50" y="214" textAnchor="middle" fill="var(--c)" direction="ltr">0°</text>
        </svg>
    );
};
