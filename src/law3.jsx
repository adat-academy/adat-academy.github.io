import React from 'react';
import { Guy, Item } from './law1.jsx';
import { Room, Shade } from './law2.jsx';

// رسمات القانون الثالث: خلها سهلة. نفس الشخصية، وكل حركة هي الفكرة نفسها
const at = (x, y = 0) => ({ transform: `translate(${x}px, ${y}px)` });

// ---- 1: أول خطة تبين الطريق والعلم. التخطيط الزايد يركّضه بمكانه، والفعل يقربه
export const Road = ({ pos = 0, mode, map, say }) => (
    <Room label={say || (map ? 'الطريق واضح والعلم بآخره' : 'ما يدري وين يروح، الطريق مو باين')}>
        <g className="rd-map" style={{ opacity: map ? 1 : 0 }}>
            {[0, 1, 2, 3, 4, 5, 6].map((i) => <rect key={i} className={mode === 'map' ? 'rd-tile' : ''} style={{ animationDelay: `${i * 0.12}s` }} x={272 - i * 34} y="198" width="20" height="6" rx="3" fill="#FFE9A8" />)}
            <path d="M34 196 V92" stroke="#6B4DB3" strokeWidth="6" strokeLinecap="round" /><path className={pos > 2 ? 'rd-wave' : ''} d="M37 94 H84 L72 110 L84 126 H37Z" fill="#10B981" />
        </g>
        <g className="rd-map" style={{ opacity: map ? 0 : 1 }} fill="#8E6FD0"><text x="64" y="150" textAnchor="middle" style={{ fontSize: 54, fontWeight: 900 }}>؟</text><text x="128" y="112" textAnchor="middle" opacity=".6" style={{ fontSize: 32, fontWeight: 900 }}>؟</text><text x="170" y="154" textAnchor="middle" opacity=".45" style={{ fontSize: 24, fontWeight: 900 }}>؟</text></g>
        <g className="rd-go" style={at(290 - 58 * Math.min(pos, 3))}>
            <g className="rd-mill" style={{ opacity: mode === 'plan' ? 1 : 0 }}><rect x="-44" y="184" width="88" height="16" rx="8" fill="#1E1B3A" /><path className="rd-belt" d="M-38 192 H38" stroke="#A78BFA" strokeWidth="4" strokeDasharray="8 8" /><path d="M-40 188 V140 H-28" fill="none" stroke="#1E1B3A" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" /></g>
            {mode !== 'plan' && <Shade x={0} />}
            <g key={`${mode}${pos}`} className={mode === 'plan' ? 'rd-run' : mode === 'act' ? 'rd-hop' : ''}><Guy x={0} y={mode === 'plan' ? 186 : 198} s={0.92} mood={mode === 'plan' ? 'tired' : mode ? 'happy' : 'look'} to={[-4, -1]} /></g>
            {mode === 'plan' && <g className="rd-sweat" fill="#38BDF8"><circle cx="30" cy="112" r="4" /><circle cx="38" cy="126" r="3" /></g>}
        </g>
    </Room>
);

// ---- 2: كل شي تجهزه يشيل صندوق من الطريق ويقربه من عادته
export const Clear = ({ n = 0 }) => {
    const k = Math.min(n, 3);
    return (
        <Room label={k ? `انشال ${k} من 3 صناديق، وصار أقرب من عادته` : 'ثلاث صناديق بينه وبين عادته'}>
            <circle className="cz-halo" cx="48" cy="150" r="64" fill="url(#gHalo)" style={{ opacity: 0.25 + k * 0.25 }} />
            <circle cx="48" cy="164" r="25" fill="#10B981" /><path d="M37 165 l8 8 l15 -17" fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
            {[222, 166, 110].map((x, i) => <g key={x} className="cl-box" style={i < k ? { transform: 'translate(0, -190px) rotate(-14deg)', opacity: 0 } : undefined}><Item k="box" x={x} y={176} z={1.02} /></g>)}
            <g className="rd-go" style={at(290 - 56 * k)}><Shade x={0} r={28} /><g key={k} className={k ? 'rd-hop' : ''}><Guy x={0} y={198} s={0.9} mood={k ? 'happy' : 'tired'} /></g></g>
        </Room>
    );
};

// ---- 3: الطوفة العالية تصغر لين تصير درجة، ويصعد عليها
export const Tiny = ({ on }) => (
    <Room label={on ? 'الطوفة صارت درجة صغيرة، وصعد عليها' : 'طوفة عالية جدامه، والبداية صعبة'}>
        <rect className="tn-wall" x="40" y="48" width="150" height="150" rx="10" fill="url(#gWood)" style={{ transform: on ? 'scaleY(.21)' : 'none' }} />
        <g className="cz-halo" style={{ opacity: on ? 0 : 1 }}><path d="M40 98 H190 M40 148 H190 M115 48 V98 M78 98 V148 M152 98 V148 M115 148 V198" stroke="#5B3FA8" strokeWidth="3" /><rect x="66" y="106" width="98" height="34" rx="10" fill="#fff" /><text x="115" y="129" textAnchor="middle" fill="#4330B8" style={{ fontSize: 17, fontWeight: 900 }}>كبيرة علي</text></g>
        <text className="cz-halo" x="115" y="188" textAnchor="middle" fill="#fff" style={{ fontSize: 16, fontWeight: 900, opacity: on ? 1 : 0 }}>دقيقتين</text>
        <g className="tn-guy" style={on ? at(115, -32) : at(256)}>{!on && <Shade x={0} />}<Guy x={0} y={198} s={0.95} mood={on ? 'happy' : 'tired'} /></g>
    </Room>
);

// ---- 4: كورة على نزلة. يدفعها مرة وحدة، وتكمل بروحها لين النهاية
export const Auto = ({ on }) => (
    <Room label={on ? 'دفع الكورة مرة وحدة، وكملت بروحها لين وصلت للنجمة' : 'الكورة واقفة فوق النزلة، تنطر دفعة وحدة'}>
        <circle className="cz-halo" cx="44" cy="170" r="60" fill="url(#gHalo)" style={{ opacity: on ? 1 : 0, transitionDelay: on ? '1.6s' : '0s' }} />
        <path d="M340 112 H230 C180 112 150 198 92 198 H0 V216 H340Z" fill="url(#gWood)" /><path d="M340 112 H230 C180 112 150 198 92 198 H0" fill="none" stroke="#CDBBEF" strokeWidth="5" />
        <path className="bl-star" d="M42 144 l8 17 l18.5 2.5 l-13.5 13 l3.5 18.5 l-16.5 -9 l-16.5 9 l3.5 -18.5 l-13.5 -13 l18.5 -2.5Z" style={{ fill: on ? '#F59E0B' : '#CDBBEF', transitionDelay: on ? '1.6s' : '0s' }} />
        <g key={on ? 'r' : 's'} className={on ? 'bl-roll' : ''} style={{ transform: on ? 'translate(-138.0px, 86.0px)' : 'none' }}><g transform="translate(230.0 97.0)"><g className={on ? 'bl-spin' : ''}><circle r="14" fill="#EC4899" /><path d="M-14 0 H14 M0 -14 C8 -6 8 6 0 14" fill="none" stroke="#fff" strokeWidth="3" /></g></g></g>
        <g key={on ? 'on' : 'off'} className={on ? 'bl-push' : ''}><Guy x={282} y={111} s={0.95} mood={on ? 'happy' : 'look'} to={[-4, 1]} /></g>
    </Room>
);

// ---- 5: كل قرار يعلّي الطوفة بينه وبين العادة الشينة
export const Wall = ({ n = 0, kind = 'phone' }) => {
    const k = Math.min(n, 3);
    return (
        <Room label={k ? `الطوفة بينه وبين العادة الشينة ارتفعت ${k} من 3` : 'العادة الشينة قريبة وما بينهم شي'}>
            <circle className="cz-halo" cx="282" cy="122" r="66" fill="url(#gHalo)" style={{ opacity: 1 - k * 0.4 < 0 ? 0 : 1 - k * 0.4 }} />
            <path d="M246 160 H318 V168 H246Z" fill="#6B4DB3" /><path d="M256 168 V198 M308 168 V198" stroke="#6B4DB3" strokeWidth="7" strokeLinecap="round" />
            <g className="cz-halo" style={{ opacity: 1 - k * 0.2 }}><Item k={kind} x={282} y={kind === 'jar' ? 130 : 133} z={1.2} /></g>
            {[0, 1, 2].map((i) => { const y = 162 - 38 * i; return <g key={i} className="wl-b" style={i < k ? undefined : { ...at(0, -200), opacity: 0 }}><rect x="122" y={y} width="104" height="37" rx="4" fill="#C2693D" /><path d={`M122 ${y + 18.5} H226 M157 ${y} v18.5 M191 ${y} v18.5 M140 ${y + 18.5} v18.5 M174 ${y + 18.5} v18.5 M208 ${y + 18.5} v18.5`} stroke="#F6D9B8" strokeWidth="3" /></g>; })}
            <Shade x={68} /><Guy x={68} y={198} mood={k > 1 ? 'happy' : 'look'} to={[4, -1]} />
        </Room>
    );
};
