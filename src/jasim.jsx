import React, { useState, useEffect, useRef } from 'react';
import { Guy, Defs, Item } from './law1.jsx';

// «شلون سواها جاسم؟»: مثال واحد يمشي بكل الدروس والملخص. الكلام كله من هني، وما ينقرا ولا ينكتب أي شي من أجوبة الزاير
const Couch = ({ x, w }) => (
    <g><path d={`M${x + 8} 98 V108 M${x + w - 8} 98 V108`} stroke="#6B4DB3" strokeWidth="7" strokeLinecap="round" /><rect x={x + 4} y="36" width={w - 8} height="60" rx="16" fill="#D9536F" /><rect x={x + 12} y="70" width={w - 24} height="28" rx="9" fill="#F0718B" /><rect x={x - 6} y="58" width="24" height="44" rx="11" fill="#F0718B" /><rect x={x + w - 18} y="58" width="24" height="44" rx="11" fill="#F0718B" /></g>
);
// كتاب مسكر على ظهره
const Shut = ({ x, y, c, w = 58 }) => <g transform={`translate(${x} ${y})`}><rect width={w} height="13" rx="3" fill={c} /><rect x="5" y="3" width={w - 5} height="7" fill="#fff" /><path d={`M10 6.5 H${w - 4}`} stroke="#D8D2EA" strokeWidth="1.4" /></g>;
// كتاب مفتوح من جدام، والشخصية ماسكته
const Held = ({ x, y, c }) => <g transform={`translate(${x} ${y})`}><path d="M0 5 C-9 -2 -21 -2 -28 1 V24 C-21 21 -9 21 0 27 C9 21 21 21 28 24 V1 C21 -2 9 -2 0 5Z" fill={c} /><path d="M0 5 V27" stroke="#fff" strokeOpacity=".55" strokeWidth="2.4" /><path d="M-24 2 C-17 0 -8 1 0 7 C8 1 17 0 24 2" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" /></g>;
const Sh = ({ x, y = 112, r = 26 }) => <ellipse cx={x} cy={y} rx={r} ry="4" fill="#3B1E8F" opacity=".25" />;
const Table = ({ x }) => <g><path d={`M${x + 8} 76 V110 M${x + 36} 76 V110`} stroke="#6B4DB3" strokeWidth="5" strokeLinecap="round" /><rect x={x} y="71" width="44" height="7" rx="3.5" fill="#6B4DB3" /></g>;
const Window = ({ night }) => <g><rect x="140" y="12" width="56" height="44" rx="7" fill={night ? '#2B2467' : '#BFE3FF'} stroke="#fff" strokeWidth="5" />{night ? <path d="M160 22 a10 10 0 1 0 11 15 a9 9 0 0 1 -11 -15Z" fill="#FFE9A8" /> : <circle cx="156" cy="27" r="7" fill="#FFD84D" />}<path d="M168 12 V56" stroke="#fff" strokeWidth="3.5" /></g>;
// الفراش وجاسم نايم: الغطا فوق الشخصية
const Bed = () => <g><rect x="322" y="42" width="12" height="68" rx="4" fill="#6B4DB3" /><rect x="220" y="84" width="104" height="22" rx="6" fill="#fff" /><rect x="272" y="66" width="48" height="20" rx="9" fill="#fff" stroke="#DDD6FE" strokeWidth="2" /><g transform="rotate(90 300 74)"><Guy x={300} y={128} s={0.72} mood="sleep" /></g><path d="M214 104 V84 C214 70 226 66 238 66 H266 C274 66 276 74 276 84 V104Z" fill="#A78BFA" /><path d="M276 84 C276 74 274 66 266 66 H262 C269 68 270 76 270 84 V104 H276Z" fill="#EDE9FE" /><path d="M224 104 V111 M326 104 V111" stroke="#6B4DB3" strokeWidth="6" strokeLinecap="round" /></g>;
const tick = (x, y, k = 1) => `M${x + 6 * k} ${y - 5 * k} L${x - 2 * k} ${y + 5 * k} L${x - 7 * k} ${y}`;

const ART = {
    intro: ['جاسم، ويمه أربع كتب مسكرة', <>
        <Sh x={226} /><Guy x={226} y={112} s={0.92} mood="look" to={[-4, 3]} />
        <ellipse cx="124" cy="112" rx="42" ry="4" fill="#3B1E8F" opacity=".25" /><Shut x={90} y={98} c="#0F9D76" w={68} /><Shut x={98} y={85} c="#E11D48" w={60} /><Shut x={92} y={72} c="#F59E0B" w={64} />
        <g className="js-m js-drop"><Shut x={100} y={59} c="#3B82F6" w={56} /></g>
    </>],
    first: ['كتاب محطوط على القنفة', <>
        <Couch x={76} w={150} /><Sh x={280} /><Guy x={280} y={112} s={0.92} mood="look" to={[-4, 0]} />
        <g className="js-m js-drop"><g transform="translate(150 55) rotate(-12)"><rect x="-16" y="-21" width="34" height="42" rx="3" fill="#fff" /><rect x="-20" y="-22" width="36" height="42" rx="4" fill="#4F46E5" /><rect x="-20" y="-22" width="7" height="42" rx="3" fill="#312E81" /><path d="M-7 -11 H9 M-7 -3 H4" stroke="#FCD34D" strokeWidth="3.4" strokeLinecap="round" /></g></g>
    </>],
    second: ['جاسم وأخوه قاعدين على القنفة، وكل واحد بإيده كتاب', <>
        <Couch x={76} w={188} />
        <g className="js-m js-nod"><Guy x={208} y={96} s={0.86} mood="happy" /><Held x={208} y={70} c="#4F46E5" /></g>
        <Guy x={134} y={96} s={0.76} mood="happy" fill="#0F9D76" /><Held x={134} y={71} c="#F59E0B" />
    </>],
    third: ['كتاب مفتوح على الطاولة، والريموت بالدرج', <>
        <Sh x={284} /><Guy x={284} y={112} s={0.92} mood="happy" />
        <path d="M62 62 V112 M218 62 V112" stroke="#6B4DB3" strokeWidth="8" strokeLinecap="round" /><rect x="50" y="52" width="180" height="11" rx="5" fill="#8E6FD0" />
        <path d="M186 49 C178 42 164 42 158 46 V28 C164 24 178 24 186 31 C194 24 208 24 214 28 V46 C208 42 194 42 186 49Z" fill="#fff" stroke="#4F46E5" strokeWidth="3" strokeLinejoin="round" /><path d="M186 31 V48 M165 33 q7 -2 14 2 M165 39 q7 -2 14 2 M207 33 q-7 -2 -14 2 M207 39 q-7 -2 -14 2" fill="none" stroke="#A5B4FC" strokeWidth="2" strokeLinecap="round" />
        <rect x="64" y="60" width="112" height="52" rx="4" fill="#7D5CC4" /><rect x="72" y="66" width="96" height="24" rx="3" fill="#3B2A78" />
        <g className="js-m js-slip"><g transform="rotate(-9 118 84)"><rect x="90" y="75" width="58" height="17" rx="7" fill="#1E1B3A" stroke="#A5A1C9" strokeWidth="1.6" /><circle cx="100" cy="83.5" r="3.2" fill="#F43F5E" /><path d="M110 80 h.1 M118 80 h.1 M126 80 h.1 M134 80 h.1 M110 87 h.1 M118 87 h.1 M126 87 h.1 M134 87 h.1" stroke="#fff" strokeWidth="3.4" strokeLinecap="round" /></g></g>
        <rect x="68" y="85" width="104" height="26" rx="5" fill="#A78BEA" /><circle cx="120" cy="98" r="4" fill="#FFE9A8" />
    </>],
    fourth: ['12 علامة صح، وبعدها يوم فاضي، وبعده علامة صح', <>
        <Sh x={42} r={24} /><Guy x={42} y={112} s={0.88} mood="happy" />
        {Array.from({ length: 14 }, (_, i) => {
            const x = 314 - (i % 7) * 37, y = i < 7 ? 38 : 77, miss = i === 12;
            return <g key={i}><rect x={x - 15} y={y - 16} width="30" height="32" rx="8" fill={miss ? '#fff' : '#6D28D9'} fillOpacity={miss ? 0.75 : 1} stroke={miss ? '#7C6BA8' : 'none'} strokeWidth="2.5" strokeDasharray="5 4" />
                {!miss && <path className={i === 13 ? 'js-m js-pop' : undefined} d={tick(x, y)} fill="none" stroke={i === 13 ? '#FCD34D' : '#fff'} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />}</g>;
        })}
    </>],
    last: ['جاسم فرحان وبإيده كتاب مسكر، ويمه علامة صح', <>
        <Sh x={192} r={30} /><Guy x={192} y={112} s={1.02} mood="happy" />
        <g transform="translate(192 80)"><rect x="-20" y="0" width="40" height="28" rx="4" fill="#F59E0B" /><rect x="-20" y="0" width="7" height="28" rx="3" fill="#B45309" /><path d="M-6 9 H12 M-6 16 H6" stroke="#fff" strokeWidth="3" strokeLinecap="round" /></g>
        <g className="js-m js-pop"><circle cx="104" cy="60" r="27" fill="#6D28D9" /><path d={tick(104, 60, 1.7)} fill="none" stroke="#FCD34D" strokeWidth="6.5" strokeLinecap="round" strokeLinejoin="round" /></g>
    </>],
    // «أترك عادة»: التلفون دايماً داخل الدار وعلى الطاولة، مثل ما يقول الكلام
    hide: ['التلفون يشحن على الطاولة البعيدة، وجاسم نايم بفراشه', <>
        <Window night /><Bed /><Table x={36} />
        <path d="M66 71 C84 71 82 88 94 88 H104" fill="none" stroke="#3B2A78" strokeWidth="2.5" strokeLinecap="round" /><rect x="102" y="80" width="13" height="15" rx="3" fill="#fff" stroke="#C9BDF2" strokeWidth="1.5" />
        <g className="js-m js-drop"><Item k="phone" x={56} y={53} z={0.95} /></g>
    </>],
    lose: ['جاسم قاعد الصبح تعبان، والتلفون على الطاولة', <>
        <Window /><Table x={62} /><Item k="phone" x={84} y={53} z={0.95} />
        <Sh x={262} /><g className="js-m js-nod"><Guy x={262} y={112} s={0.98} mood="tired" /></g>
    </>],
    wall: ['طوفة بين جاسم والتلفون', <>
        <Table x={52} /><Item k="phone" x={74} y={53} z={0.95} />
        {[0, 1, 2].map((i) => { const y = 88 - 25 * i, m = 13 * (i % 2); return <g key={i} className={i === 2 ? 'js-m js-drop' : undefined}><rect x="138" y={y} width="78" height="24" rx="4" fill="#C2693D" /><path d={`M138 ${y + 12} H216 M${164 - m} ${y} v12 M${190 - m} ${y} v12 M${151 + m / 2} ${y + 12} v12 M${177 + m / 2} ${y + 12} v12 M${203 + m / 2} ${y + 12} v12`} stroke="#F6D9B8" strokeWidth="2.4" /></g>; })}
        <Sh x={272} /><Guy x={272} y={112} s={0.92} mood="happy" />
    </>],
    bill: ['فاتورة السنة: 182 ساعة', <>
        <Table x={30} /><Item k="phone" x={52} y={53} z={0.95} />
        <g className="js-m js-drop"><path d="M112 12 H232 V108 l-10 -7 l-10 7 l-10 -7 l-10 7 l-10 -7 l-10 7 l-10 -7 l-10 7 l-10 -7 l-10 7 l-10 -7 l-10 7Z" fill="#fff" stroke="#DDD3F7" strokeWidth="1.5" />
            <g textAnchor="middle" style={{ fontFamily: 'inherit', fontWeight: 900 }}><text x="172" y="33" fill="#5B6478" style={{ fontSize: 13 }}>خسارة السنة</text><text x="172" y="67" fill="#BE123C" style={{ fontSize: 30 }}>182</text><text x="172" y="87" fill="#1E1B3A" style={{ fontSize: 15 }}>ساعة</text></g></g>
        <Sh x={284} /><Guy x={284} y={112} s={0.92} mood="look" to={[-4, -2]} />
    </>],
};

// [المفتاح، اسم الدرس بالملخص، قبل، بعد، ليش نفعت، سطر أخير]
export const JASIM = [
    ['intro', 'المقدمة', 'شرى أربع كتب، وما خلص ولا واحد.', 'بدال "أبي أخلص أربع كتب"، قال: أبي أصير واحد يقرا كل يوم.', 'ما ركز على الكتاب، ركز على منو يبي يصير.'],
    ['first', 'خلها واضحة', 'يقول بقرا بالليل، وينسى.', 'يقرا بعد ما يتعشى، على القنفة. والكتاب محطوط هناك من العصر.', 'صار لها وقت ومكان، وشي جدام عينه يذكره.'],
    ['second', 'خلها مشوّقة', 'يشوف المسلسل، والقراية تتأجل.', 'يقرا أول، وبعدها يشوف حلقته. وأخوه يقرا وياه.', 'ربط القراية بشي يحبه، ومعاه واحد يشجعه.'],
    ['third', 'خلها سهلة', 'إذا رجع تعبان، ما يقرا.', 'إذا كان تعبان يقرا صفحة وحدة بس. والريموت بالدرج.', 'العادة صارت صغيرة، يقدر عليها حتى لو تعبان. واللي يلهيه صار بعيد.'],
    ['fourth', 'خلها ممتعة', 'إذا طافه يوم، يوقف.', 'يعلّم على كل يوم قرا فيه. وصل 12 يوم، ويوم 13 نسى. ثاني يوم رجع وقرا صفحة.', 'يشوف تقدمه جدامه. ويوم واحد ما خرب عادته، لأنه ما خلاهم يومين.'],
    ['last', 'شلون تستمر', 'القراية صارت سهلة عليه وايد، وبدا يمل.', 'زاد الصفحات شوي شوي، لين صار يقرا عشر باليوم.', 'لا سهلة وايد فيمل، ولا صعبة وايد فيوقف.', 'بعد شهرين خلص أول كتاب، وصار يقول: أنا أقرا كل يوم.'],
];
// بالملخص بس، لما الزاير يختار «أترك عادة». الأسماء والترتيب مثل القوانين المقلوبة
export const JASIM_OFF = [
    ['hide', 'خلها مخفية', 'التلفون يم المخدة، وكل شوي يفتحه.', 'يشحنه على الطاولة البعيدة عن الفراش، والمنبه يسمعه من هناك.', 'مو يم إيده، فما يفتحه واهو مو حاس.'],
    ['lose', 'خلها منفّرة', 'يقول التلفون راحة بعد يوم طويل.', 'انتبه إنه كل ما سهر عليه، يقعد تعبان.', 'صار يربطه بتعب باجر، مو بالراحة.'],
    ['wall', 'خلها صعبة', 'ضغطة وحدة، ويفتح التطبيق.', 'حط حق التطبيق وقت من إعدادات التلفون، ويسكر الساعة 11 بالليل.', 'إذا بغى يفتحه يبيله خطوة زيادة، فصار يهوّن وينام.'],
    ['bill', 'احسب خسارتها', 'يقول كلها نص ساعة.', 'حسبها: نص ساعة كل ليلة، يعني حوالي 182 ساعة بالسنة.', 'لما شاف الرقم كامل، ما قدر يقول كلها نص ساعة.', 'بعد شهر صار ينام مبجر أكثر. ومرات يرجع للتلفون، بس مو كل ليلة.'],
];
const TITLE = 'شلون سواها جاسم؟', SUB = 'مثال من عندنا: جاسم يبي يقرا كل يوم';

// الرسمة تتحرك مرة وحدة أول ما توصل لها، واللي مطفي الحركة يشوفها ثابتة
const Art = ({ k }) => {
    const el = useRef(null), [go, setGo] = useState(typeof IntersectionObserver === 'undefined');
    useEffect(() => {
        if (go || !el.current) return undefined;
        const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setGo(true); io.disconnect(); } }, { threshold: 0.6 });
        io.observe(el.current);
        return () => io.disconnect();
    }, [go]);
    return (
        <svg ref={el} className="js-art" data-go={go || undefined} viewBox="0 0 340 124" role="img" aria-label={ART[k][0]}>
            <Defs /><rect x="-40" width="420" height="124" fill="url(#gWall)" /><rect x="-40" y="94" width="420" height="30" fill="url(#gFloor)" />{ART[k][1]}
        </svg>
    );
};
const Lines = ({ row: [, , before, after, why, end] }) => (<>
    <dl className="js-l">
        <div data-k="b"><dt>قبل</dt><dd>{before}</dd></div>
        <div data-k="a"><dt>بعد</dt><dd>{after}</dd></div>
        <div data-k="w"><dt>ليش نفعت؟</dt><dd>{why}</dd></div>
    </dl>
    {end && <p className="js-end">{end}</p>}
</>);

export const Jasim = ({ k }) => (
    <section className="js" aria-labelledby={`js-${k}`}>
        <Art k={k} />
        <div className="js-in"><h3 id={`js-${k}`}>{TITLE}</h3><p className="js-sub">{SUB}</p><Lines row={JASIM.find((x) => x[0] === k)} /></div>
    </section>
);

// بالملخص: ست بطاقات «أبني»، أو أربع «أترك»، ورا بعض وكل وحدة تنفتح بضغطة
export const JasimAll = ({ off }) => {
    const [open, setOpen] = useState('');
    return (
        <section className="js js-all" aria-labelledby="js-all">
            <div className="js-in"><h3 id="js-all">{off ? 'شلون تركها جاسم؟' : TITLE}</h3><p className="js-sub">{off ? 'مثال من عندنا: جاسم متعوّد يفتح تلفونه بالفراش، ويبي يترك هالعادة' : SUB}</p>
                <ol className="su-laws">{(off ? JASIM_OFF : JASIM).map((row, i) => { const [k, name] = row, on = open === k; return (
                    <li key={k} data-open={on || undefined}>
                        <button type="button" aria-expanded={on} onClick={() => setOpen(on ? '' : k)}><i aria-hidden="true">{i + 1}</i><b>{name}</b><span className="fa-solid fa-chevron-down" aria-hidden="true"></span></button>
                        {on && <div className="su-in js-one"><Art k={k} /><Lines row={row} /></div>}
                    </li>); })}
                </ol>
            </div>
        </section>
    );
};
