import React from 'react';
import { Guy, Item } from './law1.jsx';
import { Room, Shade } from './law2.jsx';

// رسمات القانون الرابع: خلها ممتعة. نفس الشخصية، وكل حركة هي الفكرة نفسها
const at = (x, y = 0) => ({ transform: `translate(${x}px, ${y}px)` });
const TX = { fontFamily: 'Tajawal, sans-serif', fontWeight: 900 };
const STAR = 'M0 -24 l7 15 l16.5 2.2 l-12 11.5 l3 16.3 l-14.5 -8 l-14.5 8 l3 -16.3 l-12 -11.5 l16.5 -2.2Z';

// ---- 1: النجمة الكبيرة بعيدة، والهدية الصغيرة توصله الحين
export const Reward = ({ on }) => (
    <Room label={on ? 'خذ مكافأة صغيرة الحين، وكمل طريقه للنجمة الكبيرة' : 'تعب الحين، والنجمة الكبيرة بعيدة'}>
        <circle cx="50" cy="118" r="58" fill="url(#gHalo)" opacity=".55" /><path d="M50 136 V178" stroke="#6B4DB3" strokeWidth="6" strokeLinecap="round" /><g transform="translate(50 122) scale(1.25)"><path d={STAR} fill="#F59E0B" /></g>
        <text x="50" y="206" textAnchor="middle" fill="#1E1B3A" style={{ ...TX, fontSize: 16 }}>بعدين</text>
        <path d="M92 190 H176" stroke="#FFE9A8" strokeWidth="5" strokeLinecap="round" strokeDasharray="3 13" />
        <circle className="cz-halo" cx="208" cy="150" r="54" fill="url(#gHalo)" style={{ opacity: on ? 1 : 0 }} />
        <rect x="188" y="156" width="40" height="32" rx="6" fill="none" stroke="#fff" strokeWidth="3" strokeDasharray="6 6" className="cz-halo" style={{ opacity: on ? 0 : 0.85 }} />
        <g className="rw-gift" style={on ? undefined : { ...at(0, -190), opacity: 0 }}><rect x="188" y="156" width="40" height="32" rx="5" fill="#DB2777" /><rect x="184" y="148" width="48" height="12" rx="4" fill="#F472B6" /><path d="M208 148 V188" stroke="#FCE7F3" strokeWidth="7" /><path d="M208 148 C196 128 184 142 208 148 C232 142 220 128 208 148Z" fill="none" stroke="#F472B6" strokeWidth="5" /></g>
        <text x="208" y="209" textAnchor="middle" fill="#1E1B3A" style={{ ...TX, fontSize: 16 }}>الحين</text>
        <Shade x={280} /><g key={on ? 1 : 0} className={on ? 'rd-hop' : ''}><Guy x={280} y={198} mood={on ? 'happy' : 'tired'} /></g>
    </Room>
);

// ---- 2: أيام مثل الدرجات، يوم منهم طاف. يرجع على طول، ولا يطول بالحفرة؟
const DAY = (i) => 306 - 46 * i;
export const Miss = ({ s }) => {
    const x = s === 'back' ? DAY(6) : s === 'double' ? DAY(3) : DAY(2), y = s === 'back' || s === 'double' ? 150 : 206;
    return (
        <Room label={{ back: 'رجع اليوم اللي بعده وكمل باقي الأيام', wait: 'قعد بالحفرة ينطر أول الأسبوع، والأيام تروح', double: 'رجع بس شايل ضعف الحمل وتعب' }[s] || 'طافه يوم وطاح بالحفرة'}>
            {[0, 1, 2, 3, 4, 5, 6].map((i) => i !== 2 && <g key={i} className="cz-halo" style={{ opacity: s === 'wait' && i > 2 ? 0.25 : 1 }}><rect x={DAY(i) - 20} y="150" width="40" height="66" rx="6" fill="url(#gWood)" />
                {(i < 2 || s === 'back') && <g className={i < 2 ? '' : 'ms-ok'} style={{ animationDelay: `${0.25 + (i - 3) * 0.24}s` }}><circle cx={DAY(i)} cy="176" r="12" fill="#10B981" /><path d={`M${DAY(i) - 5} 176 l4 4 l7 -8`} fill="none" stroke="#fff" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" /></g>}</g>)}
            <g className="ms-go" data-s={s || undefined} style={at(x, y)}><g key={s || 'n'} className={s === 'back' ? 'ms-hops' : ''}><Guy x={0} y={0} s={0.62} mood={s === 'back' ? 'happy' : s === 'wait' ? 'sleep' : 'tired'} />{s === 'double' && <g className="a-pop"><Item k="box" x={-12} y={-62} z={0.62} /><Item k="box" x={14} y={-64} z={0.62} /><Item k="box" x={0} y={-86} z={0.62} /></g>}</g></g>
            {s === 'wait' && <g fill="#6B4DB3" style={TX}><text x={DAY(2) + 14} y="140" style={{ fontSize: 16 }}>z</text><text x={DAY(2) + 24} y="124" style={{ fontSize: 22 }}>z</text></g>}
        </Room>
    );
};

// ---- 3: واحد يعرف عادته ويسأله عنها
export const Follow = ({ on }) => (
    <Room label={on ? 'واحد يثق فيه يسأله عن عادته، واهو مستانس' : 'بروحه، وما أحد يدري بعادته'}>
        <path className="cz-halo" d="M124 188 H214" stroke="#FFE9A8" strokeWidth="5" strokeLinecap="round" strokeDasharray="2 12" style={{ opacity: on ? 1 : 0 }} />
        <g className="rd-go" style={at(on ? 88 : -60)}><Shade x={0} /><Guy x={0} y={198} mood="happy" fill="#0F9D76" /></g>
        {on && <g className="fo-say"><path d="M44 28 H172 a14 14 0 0 1 14 14 V66 a14 14 0 0 1 -14 14 H112 L96 98 L94 80 H44 a14 14 0 0 1 -14 -14 V42 a14 14 0 0 1 14 -14Z" fill="#fff" /><text x="108" y="61" textAnchor="middle" fill="#1E1B3A" style={{ ...TX, fontSize: 18 }}>شلون عادتك؟</text></g>}
        {on && <g className="fo-ok"><circle cx="250" cy="76" r="20" fill="#10B981" /><path d="M241 76 l7 7 l12 -14" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" /></g>}
        <Shade x={250} /><Guy x={250} y={198} mood={on ? 'happy' : 'look'} to={[-4, 0]} />
    </Room>
);

// ---- 4: الفاتورة تطلع وتبين له شكثر يخسر بالسنة
export const Bill = ({ kind, kd = 0, hrs = 0 }) => {
    const rows = [kd > 0 && [kd.toLocaleString('en-US'), 'دينار'], hrs > 0 && [hrs.toLocaleString('en-US'), 'ساعة']].filter(Boolean), on = rows.length > 0;
    return (
        <Room label={on ? `فاتورة السنة: ${rows.map((r) => r.join(' ')).join(' و')}` : 'العادة الشينة جدامه، والفاتورة للحين فاضية'}>
            <path d="M242 160 H318 V168 H242Z" fill="#6B4DB3" /><path d="M252 168 V198 M308 168 V198" stroke="#6B4DB3" strokeWidth="7" strokeLinecap="round" />
            <circle className="cz-halo" cx="280" cy="122" r="60" fill="url(#gHalo)" style={{ opacity: on ? 0.15 : 1 }} /><Item k={kind} x={280} y={kind === 'jar' ? 130 : 133} z={1.15} />
            <rect x="112" y="14" width="116" height="14" rx="7" fill="#3B2A78" />
            <g className="bi-p" style={{ transform: on ? 'none' : 'scaleY(.16)' }}><path d="M120 22 H220 V168 l-10 -8 l-10 8 l-10 -8 l-10 8 l-10 -8 l-10 8 l-10 -8 l-10 8 l-10 -8 l-10 8Z" fill="#fff" /></g>
            {on && <g key={rows.join()} className="bi-t" textAnchor="middle" fill="#1E1B3A" style={TX}><text x="170" y="52" fill="#64748B" style={{ fontSize: 15 }}>خسارة السنة</text>{rows.map(([n, u], i) => { const y = rows.length === 1 ? 98 : 84 + i * 46; return <g key={u}><text x="170" y={y} fill="#BE123C" style={{ fontSize: 25 }}>{n}</text><text x="170" y={y + 17} style={{ fontSize: 14 }}>{u}</text></g>; })}</g>}
            <Shade x={62} /><Guy x={62} y={198} mood={on ? 'yuck' : 'look'} to={[4, -1]} />
        </Room>
    );
};
