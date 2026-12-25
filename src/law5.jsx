import React from 'react';
import { Guy, Defs } from './law1.jsx';
import { Room, Shade } from './law2.jsx';

// رسمات الختام: شلون تستمر. نفس الشخصية، وكل حركة هي الفكرة نفسها
const at = (x, y = 0) => ({ transform: `translate(${x}px, ${y}px)` });
const TX = { fontFamily: 'Tajawal, sans-serif', fontWeight: 900 };

// ---- 1: المكان والوقت واللي وياه يتغيرون حسب اختياره
const SKY = { 'الصبح': '#BFE3FF', 'العصر': '#FFC98A', 'بالليل': '#2A2068' };
const Orb = ({ time, x, y, r }) => (time === 'بالليل' ? <path d={`M${x + r * 0.5} ${y - r} a${r} ${r} 0 1 0 ${r * 0.7} ${r * 1.5} a${r * 0.86} ${r * 0.86} 0 0 1 -${r * 0.7} -${r * 1.5}Z`} fill="#FFE9A8" /> : <circle cx={x} cy={time === 'العصر' ? y + r * 0.8 : y} r={r} fill={time === 'العصر' ? '#F97316' : '#FBBF24'} />);
export const Fit = ({ who, place, time }) => {
    const out = place === 'برا البيت', sky = SKY[time] || '#DCEBFA', n = [who, place, time].filter(Boolean).length;
    return (
        <svg viewBox="0 0 340 216" role="img" aria-label={n ? `يسويها ${[who, place, time].filter(Boolean).join('، ')}` : 'ينطر تختار شلون يسويها'}>
            <Defs />
            <g clipPath="url(#gClip)">
                <rect className="ft-sky" width="340" height="216" style={{ fill: sky }} />
                {time && out && <g key={time} className="a-in"><Orb time={time} x={66} y={52} r={22} /></g>}
                <g className="cz-halo" style={{ opacity: out ? 1 : 0 }}><path d="M0 170 Q90 138 190 166 T340 158 V216 H0Z" fill={time === 'بالليل' ? '#1F5C49' : '#6CCB94'} /><path d="M296 186 V128" stroke="#7A4B2A" strokeWidth="10" strokeLinecap="round" /><circle cx="296" cy="106" r="32" fill={time === 'بالليل' ? '#17684C' : '#2FA36B'} /><circle cx="276" cy="122" r="18" fill={time === 'بالليل' ? '#17684C' : '#2FA36B'} /></g>
                <g className="cz-halo" style={{ opacity: out ? 0 : 1 }}><path d="M0 0 H340 V216 H0Z M34 30 V108 H122 V30Z" fillRule="evenodd" fill="url(#gWall)" />{time && !out && <g key={time} className="a-in"><Orb time={time} x={82} y={60} r={15} /></g>}<path d="M34 30 H122 V108 H34Z M78 30 V108 M34 69 H122" fill="none" stroke="#B79AE8" strokeWidth="6" strokeLinejoin="round" /><rect y="172" width="340" height="44" fill="url(#gFloor)" /><path d="M262 172 V112" stroke="#6B4DB3" strokeWidth="6" strokeLinecap="round" /><path d="M242 116 H282 L272 88 H252Z" fill="#F59E0B" /></g>
                <g className="rd-go" style={at(who === 'ويا أحد' ? 116 : -60)}><Shade x={0} /><Guy x={0} y={198} s={0.94} mood="happy" fill="#0F9D76" /></g>
                <Shade x={190} /><g key={n} className={n ? 'rd-hop' : ''}><Guy x={190} y={198} mood={n > 1 ? 'happy' : 'look'} /></g>
            </g>
        </svg>
    );
};

// ---- 2: العارضة. واطية يمل، عالية يتعايز، وشوي فوق مستواه ينقزها
export const Level = ({ k }) => {
    const say = { easy: 'سهلة وايد، فيمل', ok: 'أصعب شوي، فيتطور', hard: 'صعبة وايد، فيتركها' }[k];
    const y = { easy: 188, ok: 150, hard: 76 }[k] || 150;
    return (
        <Room label={{ easy: 'العارضة على الأرض، ومل ونام', ok: 'العارضة فوق مستواه بشوي، ونقزها', hard: 'العارضة عالية وايد، وتعايز' }[k] || 'عارضة وينطر يعرف ارتفاعها'}>
            <path d="M112 198 V44 M178 198 V44" stroke="#6B4DB3" strokeWidth="8" strokeLinecap="round" />
            <g className="lv-bar" style={at(0, y)}><rect x="106" y="-5" width="78" height="10" rx="5" fill={k === 'ok' ? '#10B981' : k ? '#E11D48' : '#F59E0B'} /><text x="145" y="-13" textAnchor="middle" fill="#4C3290" style={{ ...TX, fontSize: 16 }}>عادتك</text></g>
            {say && <text key={say} className="a-in" x="170" y="28" textAnchor="middle" fill={k === 'ok' ? '#047857' : '#BE123C'} style={{ ...TX, fontSize: 19 }}>{say}</text>}
            {k !== 'ok' && <Shade x={258} />}
            <g key={k || 'n'} className={k === 'ok' ? 'lv-jump' : ''}><Guy x={k === 'ok' ? 54 : 258} y={198} s={0.94} mood={{ easy: 'sleep', ok: 'happy', hard: 'tired' }[k] || 'look'} to={[-4, -1]} /></g>
            {k === 'easy' && <g fill="#6B4DB3" style={TX}><text x="284" y="114" style={{ fontSize: 18 }}>z</text><text x="298" y="96" style={{ fontSize: 26 }}>z</text></g>}
        </Room>
    );
};

// ---- 3: السرحان يدور بمكانه، والمنتبه يصعد
export const Climb = ({ on }) => (
    <Room label={on ? 'انتبه لشي واحد، وصار يصعد درجة درجة' : 'يسويها واهو سرحان، ويدور بنفس المكان'}>
        <g className="cz-halo" style={{ opacity: on ? 0 : 1 }}><ellipse cx="170" cy="186" rx="104" ry="17" fill="none" stroke="#FFE9A8" strokeWidth="5" strokeDasharray="3 13" strokeLinecap="round" /></g>
        {[0, 1, 2, 3].map((i) => <rect key={i} className="cl-st" x={206 - 58 * i} y={174 - 30 * i} width="60" height={42 + 30 * i} rx="6" fill="url(#gWood)" style={{ transform: on ? 'none' : 'translateY(150px)', transitionDelay: on ? `${i * 0.1}s` : '0s' }} />)}
        <g className="cz-halo" style={{ opacity: on ? 1 : 0, transitionDelay: on ? '1.4s' : '0s' }}><circle cx="62" cy="34" r="40" fill="url(#gHalo)" /></g>
        {on ? <g key="on" className="cl-up"><Guy x={62} y={84} s={0.72} mood="happy" /></g> : <g key="off" className="cl-round"><Guy x={170} y={188} s={0.8} mood="sleep" /></g>}
    </Room>
);

// ---- 4: ثلاث صناديق: أكمل، أغير، أترك
const BOX = [[272, 'أكمل', '#10B981', 'M-7 0 l5 5 l9 -10'], [170, 'أغيّر', '#F59E0B', 'M-7 3 a8 8 0 0 1 13 -7 M7 -3 a8 8 0 0 1 -13 7 M6 -9 v5 h-5 M-6 9 v-5 h5'], [68, 'أترك', '#E11D48', 'M-6 -6 L6 6 M6 -6 L-6 6']];
export const Sort = ({ on = [] }) => {
    const n = on.filter(Boolean).length;
    return (
        <Room label={n ? `رتب ${n} من 3: يكمل، يغير، يترك` : 'ثلاث صناديق فاضية: أكمل، أغير، أترك'}>
            <Guy x={170} y={152} s={1.15} mood={n === 3 ? 'happy' : 'look'} to={[0, 3]} />
            {BOX.map(([x, name, c, d], i) => (
                <g key={name}>
                    <g className="so-ball" style={on[i] ? { transform: 'none', opacity: 1 } : { ...at(0, -170), opacity: 0 }}><circle cx={x} cy="126" r="17" fill={c} /><path d={d} transform={`translate(${x} 126)`} fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" /></g>
                    <rect x={x - 43} y="138" width="86" height="62" rx="9" fill="url(#gWood)" /><rect x={x - 32} y="154" width="64" height="30" rx="8" fill="#fff" /><text x={x} y="175" textAnchor="middle" fill="#1E1B3A" style={{ ...TX, fontSize: 16 }}>{name}</text>
                </g>))}
        </Room>
    );
};
