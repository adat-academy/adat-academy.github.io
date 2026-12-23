import React, { useState } from 'react';

// دورة العادة بمثال الدار الظلمة: الزائر يشغل الليت بإيده. كل خطوة بلون قانونها
const STEPS = [
    ['الإشارة', 'دشيت الدار، وهي ظلمة.', 'شي تشوفه أو تسمعه ينبه مخك.', 'وبعدها؟'],
    ['التوق', 'ما تشوف شي، وودك تشوف.', 'إنت ما تبي المفتاح، تبي الراحة اللي وراه.', 'وبعدها؟'],
    ['الاستجابة', 'إيدك راحت للمفتاح.', 'كل ما الفعل أسهل، كل ما سويته أسرع.', 'شغّل الليت'],
    ['المكافأة', 'نورت الدار، وارتحت.', 'كم مرة فكرت قبل لا تضغطه؟ ولا مرة. هذي هي العادة.', 'وشلون أتحكم فيها؟'],
];
const POS = [[170, 34], [44, 165], [170, 296], [291, 165]];
const ARC = ['M110 52 A128 128 0 0 0 46 133', 'M46 197 A128 128 0 0 0 108 277', 'M232 277 A128 128 0 0 0 294 197', 'M294 133 A128 128 0 0 0 230 52'];

export const LoopScene = ({ step, max, onStep, onLaws }) => {
    const on = (i) => max === 4 || i < max - 1, lit = step === 4;
    return (
        <>
            <div className={`lp lx-${step}`}>
                <svg viewBox="0 0 340 330" aria-hidden="true" data-step={step}>
                    <defs>
                        <clipPath id="rmClip"><circle cx="170" cy="165" r="101" /></clipPath>
                        <linearGradient id="rmWall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFF3D6" /><stop offset="1" stopColor="#F3E4FF" /></linearGradient>
                        <linearGradient id="rmFloor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#B79AE8" /><stop offset="1" stopColor="#8E6FD0" /></linearGradient>
                        <linearGradient id="rmBody" x1="0" y1="0" x2=".4" y2="1"><stop offset="0" stopColor="#7C5CF0" /><stop offset="1" stopColor="#4330B8" /></linearGradient>
                        <radialGradient id="rmLight" cx=".5" cy="0" r="1"><stop offset="0" stopColor="#FFE08A" stopOpacity=".95" /><stop offset="1" stopColor="#FFE9B0" stopOpacity="0" /></radialGradient>
                        <radialGradient id="rmHalo"><stop offset=".7" stopColor="#FFD35C" stopOpacity=".55" /><stop offset="1" stopColor="#FFD35C" stopOpacity="0" /></radialGradient>
                        <radialGradient id="rmDark" cx=".34" cy=".36" r=".8"><stop offset="0" stopColor="#231A4F" /><stop offset="1" stopColor="#0A0620" /></radialGradient>
                    </defs>
                    <circle className="rm-halo" cx="170" cy="165" r="146" fill="url(#rmHalo)" opacity={lit ? 1 : 0} />
                    {ARC.map((d, i) => <g key={d} className={`lx-${i + 1}`} fill="none" strokeWidth="6" strokeLinecap="round"><path d={d} stroke="var(--hair)" /><path className="lp-arc" d={d} pathLength="1" stroke="var(--c)" style={{ strokeDashoffset: on(i) ? 0 : 1, opacity: on(i) ? 1 : 0 }} /></g>)}
                    <g clipPath="url(#rmClip)">
                        <rect x="66" y="60" width="208" height="210" fill="url(#rmWall)" /><rect x="66" y="216" width="208" height="56" fill="url(#rmFloor)" />
                        <ellipse cx="170" cy="240" rx="74" ry="12" fill="#fff" opacity=".28" />
                        <rect x="92" y="112" width="44" height="54" rx="7" fill="#2A2160" stroke="#fff" strokeWidth="5" /><path d="M114 112 V166 M92 139 H136" stroke="#fff" strokeWidth="3" /><path d="M126 124 a8 8 0 1 0 3 11 a7 7 0 0 1 -3 -11Z" fill="#FFE9A8" />
                        <path d="M100 224 h24 l-4 22 h-16Z" fill="#E98A5B" /><path d="M112 224 C110 206 98 202 94 194 C108 194 113 204 112 214 C112 200 120 190 130 188 C130 202 118 208 112 224Z" fill="#2FA36B" />
                        <path className="rm-beam" d="M170 104 L108 262 H232Z" fill="url(#rmLight)" opacity={lit ? 1 : 0} />
                        <path d="M170 60 V88" stroke="#5B4A9E" strokeWidth="4" /><path d="M150 106 C150 92 160 86 170 86 C180 86 190 92 190 106Z" fill="#5B4A9E" /><circle className="rm-bulb" cx="170" cy="107" r="8" fill={lit ? '#FFD84D' : '#C9C3E6'} />
                        <g transform="translate(-13 0)"><g className="rm-guy"><path d="M144 240 V192 C144 174 155 164 170 164 C185 164 196 174 196 192 V240 C196 245 144 245 144 240Z" fill="url(#rmBody)" /><path className="rm-arm" d={step >= 3 ? 'M190 206 C204 206 214 196 226 182' : 'M190 206 C202 212 206 222 204 232'} fill="none" stroke="#5A43CF" strokeWidth="12" strokeLinecap="round" /></g></g>
                        <circle className="rm-dark" key={lit ? 'lit' : 'dark'} cx="170" cy="165" r="103" fill="url(#rmDark)" opacity={lit ? 0 : 0.94} />
                        {!lit && <g fill="none" stroke="#6F62B8" strokeWidth="2.5" opacity=".55"><rect x="92" y="112" width="44" height="54" rx="7" /></g>}{!lit && <path d="M126 124 a8 8 0 1 0 3 11 a7 7 0 0 1 -3 -11Z" fill="#FFE9A8" opacity=".9" />}
                        <g transform="translate(-13 0)"><g className="rm-eyes" key={`e${step}`}>{lit ? <><path d="M154 190 q5 -7 10 0 M176 190 q5 -7 10 0" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" /><path d="M159 201 C164 209 176 209 181 201" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" /></>
                            : <><ellipse cx="159" cy="188" rx="8" ry="9" fill="#fff" /><ellipse cx="181" cy="188" rx="8" ry="9" fill="#fff" /><g className="rm-pupil" style={step === 3 ? { transform: 'translate(4px, -1px)' } : undefined}><circle cx="159" cy="189" r="4" fill="#120B33" /><circle cx="181" cy="189" r="4" fill="#120B33" /></g></>}</g></g>
                        {step === 2 && <text className="rm-ask" x="183" y="164" textAnchor="middle" fill="#F9A8CB" style={{ fontSize: 30 }}>؟</text>}
                    </g>
                    <g className="rm-switch" transform="translate(-14 0)"><rect x="219" y="156" width="26" height="36" rx="7" fill="#fff" stroke={step === 3 ? '#34D399' : '#CFC6EE'} strokeWidth="3" opacity={step < 3 ? 0.16 : 1} /><rect className="rm-knob" x="226" y={lit ? 162 : 174} width="12" height="12" rx="3" fill={lit ? '#F59E0B' : '#8B80BF'} opacity={step < 3 ? 0.2 : 1} />{step === 3 && <circle className="lp-tap" cx="232" cy="174" r="21" fill="none" stroke="#34D399" strokeWidth="4" />}</g>
                    <circle cx="170" cy="165" r="101" fill="none" stroke="var(--card)" strokeWidth="5" />
                </svg>
                {step === 3 && <button type="button" className="rm-hit" aria-label="شغّل الليت" onClick={() => onStep(4)}></button>}
                {STEPS.map(([n], i) => <button key={n} type="button" className={`lp-node lx-${i + 1}`} aria-pressed={step === i + 1} disabled={i + 1 > max + 1} data-on={i + 1 <= max || undefined} style={{ left: `${POS[i][0] / 3.4}%`, top: `${POS[i][1] / 3.3}%` }} onClick={() => onStep(i + 1)}>{n}</button>)}
            </div>
            <div className={`lp-say lx-${step}`} aria-live="polite"><div key={step}><b>{STEPS[step - 1][1]}</b><p>{STEPS[step - 1][2]}</p></div></div>
            <button type="button" className="lx-btn" onClick={() => (step < 4 ? onStep(step + 1) : onLaws())}>{STEPS[step - 1][3]}</button>
        </>
    );
};

const LAWS = [
    ['الإشارة', ['خلها واضحة', 'fa-eye'], ['خلها مخفية', 'fa-eye-slash']],
    ['التوق', ['خلها جذابة', 'fa-heart'], ['خلها منفّرة', 'fa-heart-crack']],
    ['الاستجابة', ['خلها سهلة', 'fa-feather'], ['خلها صعبة', 'fa-lock']],
    ['المكافأة', ['خلها مشبعة', 'fa-star'], ['خلها مو مشبعة', 'fa-user-check']],
];
export const FourLaws = React.forwardRef((_, ref) => {
    const [side, setSide] = useState(1);
    return (
        <section className="lw" ref={ref} tabIndex={-1}>
            <h3>أربع خطوات، أربع قوانين</h3>
            <div className="lw-tabs" data-side={side} role="group" aria-label="شنو تبي تسوي">
                <button type="button" aria-pressed={side === 1} onClick={() => setSide(1)}>أبني عادة زينة</button><button type="button" aria-pressed={side === 2} onClick={() => setSide(2)}>أكسر عادة شينة</button>
            </div>
            <ol>{LAWS.map((l, i) => { const [name, ic] = l[side]; return (
                <li key={l[0]} className={`lx-${i + 1}`} style={{ '--d': `${i * 90}ms` }}>
                    <span className="lw-ic" key={ic}><i className={`fa-solid ${ic}`} aria-hidden="true"></i></span>
                    <div key={side}><small>{l[0]}، القانون {['الأول', 'الثاني', 'الثالث', 'الرابع'][i]}</small><b>{name}</b></div>
                </li>); })}</ol>
        </section>
    );
});
