import React, { useState, useEffect } from 'react';
import { clockOf } from './shared.jsx';

// رسمات القانون الأول، بنفس شخصية المقدمة
// sleep: عيونه مسكرة، look: يطالع ناحية معينة، happy: يبتسم
export const Guy = ({ x = 0, y = 0, s = 1, mood = 'look', to = [0, 0], fill }) => (
    <g transform={`translate(${x} ${y}) scale(${s}) translate(-170 -244)`}><g className={`g-body g-${mood}`}>
        <path d="M144 240 V192 C144 174 155 164 170 164 C185 164 196 174 196 192 V240 C196 245 144 245 144 240Z" fill="url(#gBody)" />
        <path className="g-tint" d="M144 240 V192 C144 174 155 164 170 164 C185 164 196 174 196 192 V240 C196 245 144 245 144 240Z" style={{ fill: fill || '#5B45D0', opacity: fill ? 1 : 0 }} />
        <g key={mood} className="g-face">
            {mood === 'sleep' && <path d="M153 190 q6 5 12 0 M175 190 q6 5 12 0" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" />}
            {mood === 'happy' && <path d="M154 190 q5 -7 10 0 M176 190 q5 -7 10 0 M159 201 C164 209 176 209 181 201" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" />}
            {mood === 'yuck' && <path d="M153 183 l9 5 l-9 5 M187 183 l-9 5 l9 5 M158 206 q4 -5 8 0 t8 0 t8 0" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />}
            {mood === 'tired' && <path d="M153 188 h12 M175 188 h12 M161 206 q9 -6 18 0" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" />}
            {mood === 'look' && <g className="g-eyes"><ellipse cx="159" cy="188" rx="8" ry="9" fill="#fff" /><ellipse cx="181" cy="188" rx="8" ry="9" fill="#fff" /><g className="g-pupil" style={{ transform: `translate(${to[0]}px, ${to[1]}px)` }}><circle cx="159" cy="189" r="4" fill="#120B33" /><circle cx="181" cy="189" r="4" fill="#120B33" /></g></g>}
        </g>
    </g></g>
);
export const Defs = () => (
    <defs>
        <linearGradient id="gBody" x1="0" y1="0" x2=".4" y2="1"><stop offset="0" stopColor="#7C5CF0" /><stop offset="1" stopColor="#4330B8" /></linearGradient>
        <linearGradient id="gWall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFF3D6" /><stop offset="1" stopColor="#F3E4FF" /></linearGradient>
        <linearGradient id="gFloor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#B79AE8" /><stop offset="1" stopColor="#8E6FD0" /></linearGradient>
        <linearGradient id="gWood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8E6FD0" /><stop offset="1" stopColor="#6B4DB3" /></linearGradient>
        <radialGradient id="gHalo"><stop offset="0" stopColor="#FFC93C" stopOpacity=".95" /><stop offset="1" stopColor="#FFC93C" stopOpacity="0" /></radialGradient>
        <clipPath id="gClip"><rect x="0" y="0" width="340" height="216" rx="26" /></clipPath>
    </defs>
);

// ---- 1: يومك خط من الصبح لليل. كل عادة نقطة، وتتلون لما تلاحظها
export const TYPES = { '+': ['تنفعك', '#059669'], '=': ['عادية', '#64748B'], '-': ['تضرك', '#E11D48'] };
export const DayScene = ({ habits, now }) => {
    const list = habits.slice(-9), n = list.length, rated = habits.filter((h) => h.type).length;
    const at = (i) => { const t = n === 1 ? 0.5 : 0.1 + (0.8 * i) / (n - 1), a = Math.PI * t; return [170 + 138 * Math.cos(a), 150 - 112 * Math.sin(a)]; };
    return (
        <svg viewBox="0 0 340 186" role="img" aria-label={`يومك من الصبح لليل، ولاحظت ${rated} من ${habits.length} عادات`}>
            <Defs />
            <path d="M308 150 A138 112 0 0 0 32 150" fill="none" stroke="var(--ln)" strokeWidth="5" strokeLinecap="round" />
            <g fill="none" stroke="#F59E0B" strokeWidth="4" strokeLinecap="round"><circle cx="316" cy="168" r="7" fill="#F59E0B" stroke="none" /><path d="M316 154 v-1 M302 168 h-1 M330 168 h1 M306 158 l-1 -1 M326 158 l1 -1" /></g>
            <path d="M28 158 a11 11 0 1 0 8 17 a10 10 0 0 1 -8 -17Z" fill="#7C5CF0" />
            <ellipse cx="170" cy="172" rx="46" ry="7" fill="#3B1E8F" opacity=".14" />
            <Guy x={170} y={172} mood={!rated ? 'sleep' : rated === habits.length ? 'happy' : 'look'} to={[0, -3]} />
            {!rated && <g className="g-z" fill="var(--c)"><text x="206" y="92">z</text><text x="218" y="76" style={{ fontSize: 18 }}>z</text></g>}
            {list.map((h, i) => { const [x, y] = at(i), on = !!h.type; return (
                <g key={h.id}>
                    {h.id === now && <circle className="g-ping" cx={x} cy={y} r="17" fill="none" stroke="var(--c)" strokeWidth="3" />}
                    <circle className="g-dot" cx={x} cy={y} r={on ? 13 : 10} fill={on ? TYPES[h.type][1] : 'var(--card)'} stroke={on ? 'var(--card)' : h.id === now ? 'var(--c)' : '#A8B2C4'} strokeWidth="3" />
                    {on && <path className="a-pop" d={h.type === '+' ? `M${x - 5} ${y} h10 M${x} ${y - 5} v10` : h.type === '-' ? `M${x - 5} ${y} h10` : `M${x - 5} ${y - 3} h10 M${x - 5} ${y + 3} h10`} stroke="#fff" strokeWidth="3" strokeLinecap="round" />}
                </g>); })}
        </svg>
    );
};

// ---- 2: "باجر ببلش" يضيع، والوقت والمكان يوصلونك
export const cut = (t, n) => (t.length > n ? `${t.slice(0, n)}…` : t);
// عقارب الساعة على وقت الزائر. فاضي = 9 مثل المثال، و«8» بروحها تكفي، واللي ما ينقرا (بعد المغرب) بدون عقارب
const BARE = /^(الساعة\s*)?[\d٠-٩]{1,2}([:.٫][\d٠-٩]{2})?(\s*(ونص|وربع|وثلث|إلا ربع|الا ربع))?$/;
const handsOf = (time) => {
    const t = (time || '9 بالليل').trim(), c = clockOf(t) || (BARE.test(t) ? clockOf(`${t} ص`) : '');
    if (!c) return null;
    const [h, m] = c.split(':').map(Number);
    return [(h % 12) * 30 + m / 2, m * 6];
};
export const WhenScene = ({ time, place }) => { const hd = handsOf(time); return (
    <svg viewBox="0 0 340 186" role="img" aria-label={'"باجر ببلش" طريق يضيع، وتحديد الوقت والمكان طريق يوصل'}>
        <text x="332" y="20" fill="var(--txt)">"باجر ببلش"</text>
        <path className="a-lost" d="M328 46 C292 22 284 80 250 54 S214 30 202 60 S168 78 160 50 S132 34 124 58" fill="none" stroke="#8A94A8" strokeWidth="4" strokeLinecap="round" strokeDasharray="2 11" />
        <text className="a-in" style={{ animationDelay: '1.8s', fontSize: 24 }} x="100" y="62" textAnchor="middle" fill="#8A94A8">؟</text>
        <path d="M322 152 H64" stroke="var(--ln)" strokeWidth="5" strokeLinecap="round" /><path className="a-run" d="M322 152 H64" pathLength="1" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
        <g className="a-pop" style={{ animationDelay: '1.1s' }}><circle cx="232" cy="152" r="22" fill="var(--card)" stroke="currentColor" strokeWidth="4" />{[0, 90, 180, 270].map((a) => <path key={a} d="M232 135.5 V137" transform={`rotate(${a} 232 152)`} stroke="currentColor" strokeWidth="2" strokeLinecap="round" opacity=".5" />)}{hd && <g className="wh-hd" data-h={hd[0]} data-m={hd[1]} fill="none" stroke="currentColor" strokeLinecap="round"><path d="M232 152 V139" strokeWidth="2.6" transform={`rotate(${hd[1]} 232 152)`} /><path d="M232 152 V144.5" strokeWidth="4.2" transform={`rotate(${hd[0]} 232 152)`} /></g>}</g>
        <g className="a-pop" style={{ animationDelay: '2.5s' }}><path d="M46 172 C30 152 24 142 24 130 A22 22 0 0 1 68 130 C68 142 62 152 46 172Z" fill="currentColor" /><circle cx="46" cy="130" r="8" fill="var(--card)" /></g>
        <text x="232" y="120" textAnchor="middle" fill="var(--ink)">{cut(time || '9 بالليل', 16)}</text><text x="84" y="128" fill="var(--ink)" textAnchor="end">{cut(place || 'غرفتي', 14)}</text>
    </svg>
); };

// ---- 3: قطعتين يلصقون ببعض
export const StackScene = ({ a, b }) => {
    const on = !!(a && b);
    return (
        <div className="sk" data-on={on || undefined} role="img" aria-label={on ? `بعد ما ${a}، راح ${b}` : 'عادة قديمة وعادة يديدة ينطرون يلتصقون'}>
            <div className="sk-a"><small>عادة تسويها</small><b>{a || 'أفرش أسناني'}</b></div>
            <i className="sk-m" aria-hidden="true"></i>
            <div className="sk-b"><small>عادة يديدة</small><b>{b || 'أقرا صفحتين'}</b></div>
        </div>
    );
};

// ---- 4: الدار. تختار الإشارة وتشوفها تنحط بمكانها
export const CUES = [
    ['book', 'كتاب على المخدة', [4, 0]],
    ['shoe', 'جوتي عند الباب', [-4, 2]],
    ['cup', 'ماي على الطاولة', [4, 0]],
    ['mat', 'سجادة مفروشة', [0, 4]],
    ['note', 'دفتر على الطاولة', [4, 0]],
];
const SPOT = { book: [282, 130], shoe: [84, 190], cup: [222, 131], mat: [168, 200], note: [222, 140] };
const Thing = ({ k }) => ({
    book: <g transform="rotate(-10 282 130)"><rect x="264" y="121" width="36" height="13" rx="3" fill="#E11D48" /><path d="M267 131 H299" stroke="#fff" strokeWidth="3" /></g>,
    shoe: <g fill="#F97316"><path d="M64 196 V182 H72 C75 189 84 188 88 193 C90 197 88 199 86 199 H66 C64 199 64 198 64 196Z" /><path d="M82 200 V186 H90 C93 193 102 192 106 197 C108 201 106 203 104 203 H84 C82 203 82 202 82 200Z" /><path d="M65 199 H88 M83 203 H106" stroke="#fff" strokeWidth="3" strokeLinecap="round" /></g>,
    cup: <g><path d="M212 116 H232 L229 144 H215Z" fill="#fff" stroke="#60A5FA" strokeWidth="2.5" strokeLinejoin="round" /><path d="M214 125 H230 L228 142 H216Z" fill="#60A5FA" /></g>,
    mat: <g><path d="M116 192 H220 L234 212 H102Z" fill="#0F9D76" /><path d="M126 196 H210 L219 208 H117Z" fill="none" stroke="#FDE68A" strokeWidth="2.5" /><path d="M160 207 C160 201 168 198 168 198 C168 198 176 201 176 207Z" fill="#FDE68A" /></g>,
    note: <g><path d="M222 142 L202 138 V130 L222 134 L242 130 V138Z" fill="#fff" stroke="#7C5CF0" strokeWidth="2.5" strokeLinejoin="round" /><path d="M222 134 V142" stroke="#7C5CF0" strokeWidth="2.5" /></g>,
}[k]);
export const RoomScene = ({ cue }) => {
    const c = CUES.find((x) => x[0] === cue);
    return (
        <svg viewBox="0 0 340 216" role="img" aria-label={c ? `الدار، و${c[1]} جدام العين` : 'دار مرتبة، وما فيها شي يذكرك بعادتك'}>
            <Defs />
            <g clipPath="url(#gClip)">
                <rect width="340" height="216" fill="url(#gWall)" /><rect y="172" width="340" height="44" fill="url(#gFloor)" />
                <rect x="24" y="62" width="54" height="112" rx="6" fill="url(#gWood)" /><circle cx="68" cy="122" r="3.5" fill="#FFE9A8" />
                <rect x="118" y="34" width="66" height="56" rx="8" fill="#BFE3FF" stroke="#fff" strokeWidth="6" /><path d="M151 34 V90 M118 62 H184" stroke="#fff" strokeWidth="4" /><circle cx="136" cy="50" r="7" fill="#FFD84D" />
                <rect x="198" y="144" width="48" height="6" rx="3" fill="#6B4DB3" /><path d="M204 150 V182 M240 150 V182" stroke="#6B4DB3" strokeWidth="5" strokeLinecap="round" />
                <rect x="326" y="96" width="14" height="92" fill="#6B4DB3" /><path d="M252 150 H340 V184 H252Z" fill="#fff" /><path d="M252 158 H340 V184 H252Z" fill="#A78BFA" /><rect x="260" y="134" width="60" height="18" rx="9" fill="#fff" stroke="#DDD6FE" strokeWidth="2" /><path d="M257 184 V194 M334 184 V194" stroke="#6B4DB3" strokeWidth="6" strokeLinecap="round" />
                {c && <circle key={`h${cue}`} className="g-halo" cx={SPOT[cue][0]} cy={SPOT[cue][1]} r="42" fill="url(#gHalo)" />}
                {cue === 'mat' && <g key="mat" className="a-pop"><Thing k="mat" /></g>}
                <ellipse cx="150" cy="198" rx="34" ry="5" fill="#3B1E8F" opacity=".25" />
                <Guy x={150} y={198} mood="look" to={c ? c[2] : [0, 0]} />
                {c && cue !== 'mat' && <g key={cue} className="a-pop"><Thing k={cue} /></g>}
            </g>
        </svg>
    );
};

// ---- 5: الكبت. تسكره ويختفي الحلاو من عينه ومن باله
// اللي بالكبت يتغير حسب العادة اللي يكتبها، والاقتراحات بعد
const KINDS = [
    ['game', /سوني|لعب|قيم/, ['أحط يد السوني بالدرج', 'أشيل الفيش بعد ما أخلص', 'أسكّر إشعارات الألعاب']],
    ['cup', /قهو|بيبسي|غازي|كوفي/, ['أحط ماي مكانه', 'أحطه آخر الثلاجة', 'أمشي من طريق ثاني']],
    ['phone', /مطعم|مطاعم|أطلب|توصيل/, ['أسكّر إشعارات تطبيق التوصيل', 'أشيل التطبيق من أول شاشة', 'أحط أكل جاهز بالثلاجة']],
    ['jar', /حلا|سكر|[آأا]كل|كاكاو|شيبس/, ['أحطه بكبت عالي', 'أحط الفاكهة مكانه', 'أسكّر إشعارات تطبيق التوصيل']],
    ['phone', /سهر|تلفون|تيك|انستا|سناب|تطبيق|أجل|اجل/, ['أحط التلفون بعيد عن الفراش', 'أطفي إشعارات التلفون', 'أشيل التطبيق من أول شاشة']],
];
const ANY = ['أحطه بكبت عالي', 'أحطه بمكان ما أشوفه', 'أبعد عن مكانه'];
export const badKind = (t) => { const k = KINDS.find(([, re]) => re.test(t)); return k ? { kind: k[0], ideas: k[2] } : { kind: t ? 'box' : 'jar', ideas: ANY }; };
export const Item = ({ k, x, y, z = 1 }) => (
    <g transform={`translate(${x} ${y}) scale(${z})`}>{{
        jar: <g><rect x="-23" y="-20" width="46" height="43" rx="9" fill="#fff" stroke="#E9E3FB" strokeWidth="1.5" /><rect x="-19" y="-28" width="38" height="10" rx="4" fill="#F59E0B" /><circle cx="-11" cy="13" r="7" fill="#F43F5E" /><circle cx="3" cy="14" r="7" fill="#10B981" /><circle cx="13" cy="6" r="7" fill="#F59E0B" /><circle cx="-5" cy="0" r="7" fill="#3B82F6" /><circle cx="7" cy="-6" r="6" fill="#F43F5E" /></g>,
        phone: <g><rect x="-13" y="-24" width="26" height="44" rx="6" fill="#1E1B3A" /><rect x="-10" y="-19" width="20" height="33" rx="2.5" fill="#7DD3FC" /><circle cx="11" cy="-22" r="7" fill="#F43F5E" stroke="#fff" strokeWidth="2" /><path d="M-5 -9 h10 M-5 -2 h10 M-5 5 h6" stroke="#fff" strokeWidth="3" strokeLinecap="round" /></g>,
        game: <g><path d="M-18 -10 H18 C30 -10 32 18 24 18 C17 18 15 8 9 8 H-9 C-15 8 -17 18 -24 18 C-32 18 -30 -10 -18 -10Z" fill="#fff" stroke="#C9BDF2" strokeWidth="1.5" /><path d="M-15 -5 v8 M-19 -1 h8" stroke="#4330B8" strokeWidth="3.5" strokeLinecap="round" /><circle cx="13" cy="-4" r="3" fill="#F43F5E" /><circle cx="19" cy="1" r="3" fill="#10B981" /></g>,
        cup: <g><path d="M-14 -12 H14 L10 20 H-10Z" fill="#fff" stroke="#E9E3FB" strokeWidth="1.5" /><path d="M-12.5 0 H12.5 L11 11 H-11Z" fill="#B45309" /><rect x="-17" y="-18" width="34" height="8" rx="3" fill="#B45309" /></g>,
        box: <g><rect x="-22" y="-16" width="44" height="37" rx="4" fill="#D9A066" /><path d="M-22 -4 H22" stroke="#B97F45" strokeWidth="2" /><rect x="-7" y="-16" width="14" height="19" fill="#F3D9B1" /></g>,
    }[k]}</g>
);
export const HideScene = ({ shut, kind = 'jar' }) => (
    <svg viewBox="0 0 340 216" role="img" aria-label={shut ? 'الكبت مسكر، واللي يذكره مو جدام عينه، وارتاح' : 'اللي يذكره جدام عينه، وقاعد يفكر فيه'}>
        <Defs />
        <g clipPath="url(#gClip)">
            <rect width="340" height="216" fill="url(#gWall)" /><rect y="172" width="340" height="44" fill="url(#gFloor)" />
            <rect x="186" y="38" width="126" height="140" rx="10" fill="url(#gWood)" /><rect x="194" y="46" width="110" height="124" rx="5" fill="#3B2A78" /><path d="M194 112 H304" stroke="#6B4DB3" strokeWidth="6" />
            <g key={kind} className="a-in"><Item k={kind} x={249} y={kind === 'jar' ? 86 : 90} /></g>
            <g fill="#C4B5FD"><rect x="206" y="138" width="14" height="28" rx="2" /><rect x="223" y="132" width="12" height="34" rx="2" fill="#A78BFA" /><rect x="262" y="146" width="30" height="20" rx="4" /></g>
            <g className="g-door g-dr" data-shut={shut || undefined}><rect x="249" y="44" width="58" height="128" rx="5" fill="#9B7CE0" /><circle cx="258" cy="108" r="4" fill="#FFE9A8" /></g>
            <g className="g-door g-dl" data-shut={shut || undefined}><rect x="191" y="44" width="58" height="128" rx="5" fill="#A78BEA" /><circle cx="240" cy="108" r="4" fill="#FFE9A8" /></g>
            <g className="g-think" style={{ opacity: shut ? 0 : 1 }}><circle cx="112" cy="106" r="4" fill="#fff" /><circle cx="122" cy="94" r="6" fill="#fff" /><path d="M112 74 a17 17 0 0 1 12 -30 a22 22 0 0 1 40 2 a15 15 0 0 1 2 29 Z" fill="#fff" /><g key={kind} className="a-in"><Item k={kind} x={142} y={59} z={0.56} /></g></g>
            <ellipse cx="84" cy="198" rx="34" ry="5" fill="#3B1E8F" opacity=".25" />
            <Guy x={84} y={198} mood={shut ? 'happy' : 'look'} to={[4, -3]} />
        </g>
    </svg>
);

// ---- 6: يومه مثل القصة، كل لقطة من كلامه
const SHOT = 5200;
export const DayFilm = ({ shots, label = 'شغّل يومك' }) => {
    const [at, setAt] = useState(-1), [run, setRun] = useState(false);
    const n = shots.length, over = at >= n - 1;
    useEffect(() => {
        if (!run || over) return undefined;
        const t = setTimeout(() => setAt(at + 1), SHOT);
        return () => clearTimeout(t);
    }, [run, at, over]);
    const start = () => { setAt(0); setRun(true); };
    const s = shots[Math.max(at, 0)];
    return (
        <div className="fm">
            <div className="fm-bar" aria-hidden="true">{shots.map((x, i) => <i key={x.k} data-s={i < at ? 'done' : i === at ? (run && !over ? 'run' : 'done') : undefined}></i>)}</div>
            <div className="fm-view">
                <div key={at} className="fm-shot">{s.art}</div>
                {at < 0 && <button type="button" className="fm-play" onClick={start}><i className="fa-solid fa-play" aria-hidden="true"></i>{label}</button>}
            </div>
            {at >= 0 && <p key={`c${at}`} className="fm-cap" role="status">{s.t}</p>}
            {at >= 0 && (over ? <button type="button" className="lx-btn lx-alt" onClick={start}>مرة ثانية</button>
                : <div className="fm-ctl"><button type="button" className="lx-btn lx-alt" onClick={() => setRun(!run)}>{run ? 'وقّف' : 'كمّل'}</button><button type="button" className="lx-btn lx-alt" onClick={() => setAt(at + 1)}>اللي بعدها</button></div>)}
        </div>
    );
};
