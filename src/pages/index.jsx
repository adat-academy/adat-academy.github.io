import React, { useState, useEffect, useRef } from 'react';
import { createRoot } from 'react-dom/client';
import { makePersist, LessonShell } from '../shared.jsx';
import { Step, Try, Saying, MoreSayings, Coming, Chips } from '../step.jsx';
import { Ice } from '../ice.jsx';
import { LoopScene, FourLaws } from '../loop.jsx';
import { QUIZ } from './quiz-index.js';

const useP = makePersist('index');

const App = () => {
    const [days, setDays] = useP('days', 30);
    const [temp, setTemp] = useP('temp', -4);
    const [goal, setGoal] = useP('goal', '');
    const [system, setSystem] = useP('system', '');
    const [identityData, setIdentityData] = useP('identityData', { outcome: '', process: '', identity: '' });
    const [loopStep, setLoopStep] = useP('loopStep', 1);
    const [loopMax, setLoopMax] = useP('loopMax', 1);

    const compoundValue = Math.pow(1.01, days).toFixed(2);
    const declineNum = Math.pow(0.99, days);
    const declineValue = declineNum.toFixed(2);
    const declineText = declineNum > 0.75 ? 'أقل من مستواك اليوم.. وقاعد ينزل بهدوء' : declineNum > 0.25 ? 'خسرت جزء كبير من مستواك!' : 'مستواك نزل للصفر تقريباً!';

    const handleEffort = () => { if (temp < 1) setTemp(temp + 1); };
    const resetIce = () => setTemp(-4);

    const openLoopStep = (i) => {
        if (i > loopMax + 1) return;
        setLoopStep(i);
        if (i > loopMax) setLoopMax(i);
    };


    const modules = [
        { id: 1, title: 'شلون بدت السالفة؟', icon: 'fa-book-open-reader' },
        { id: 2, title: '1% كل يوم تفرق', icon: 'fa-arrow-trend-up' },
        { id: 3, title: 'تعبك ما ضاع', icon: 'fa-snowflake' },
        { id: 4, title: 'انسى الهدف، امسك النظام', icon: 'fa-bullseye' },
        { id: 5, title: 'منو تبي تصير؟', icon: 'fa-fingerprint' },
        { id: 6, title: 'شلون تصير العادة؟', icon: 'fa-repeat' },
    ];

    const FULL = [
        ['الضربة', 'جيمس كلير كان يلعب بيسبول بثانويته، وحلمه يوصل للمحترفين مثل أبوه. وبآخر يوم من سنته الثانية، مضرب أحد زملائه انزلق من يده بالغلط وضربه بوجهه.'],
        ['الإصابة', 'انكسر أنفه، وصار عنده كسور بالجمجمة ومحجر العين، ودخل غيبوبة طبية. وبعدها شهور طويلة من العلاج قبل ما يقدر حتى يسوق سيارة.'],
        ['الرجعة', 'حاول يرجع لمستواه بس جسمه ما رجع مثل قبل. صار يقعد على الدكة أغلب الوقت، وحس إن حلمه خلص.'],
        ['القرار', 'لما دخل الجامعة ركز على أشياء صغيرة يقدر يتحكم فيها: ينام بدري، يرتب غرفته، وروتين ثابت بالنادي. وكان يسويها كل يوم.'],
        ['النتيجة', 'صار قائد فريق البيسبول بجامعته، وانختار ضمن فريق ESPN الأكاديمي. وبعدها طبق نفس الفكرة على الكتابة: مقال كل اثنين وخميس لسنوات، لين طلع كتابه «العادات الذرية» وباع ملايين النسخ.'],
    ];
    const SHORT = [
        ['الضربة', 'مضرب بيسبول ضرب جيمس كلير بوجهه وهو بالثانوية، ودخل غيبوبة.'],
        ['القرار', 'خلى الحلم الكبير على صوب، وركز على أشياء صغيرة كل يوم: ينام بدري، ويرتب غرفته، ويروح النادي.'],
        ['النتيجة', 'صار قائد فريق جامعته، وكتب «العادات الذرية» اللي باع ملايين النسخ.'],
    ];
    const [mine, setMine] = useP('firstHabit', '');
    const [tiny, setTiny] = useP('firstStep', '');
    const [fullStory, setFullStory] = useState(false);
    const storyText = (
        <>
            {fullStory ? (
                <div id="qissa" className="space-y-4">
                    {FULL.map(([k, x]) => <div key={k}><p className="font-black text-indigo-700">{k}</p><p className="text-slate-700 font-medium leading-relaxed">{x}</p></div>)}
                </div>
            ) : (
                <dl id="qissa" className="space-y-4">
                    {SHORT.map(([k, x]) => (
                        <div key={k} className="grid grid-cols-[4.5rem_1fr] gap-3">
                            <dt className="font-black text-indigo-700">{k}</dt>
                            <dd className="m-0 text-slate-700 font-medium leading-relaxed">{x}</dd>
                        </div>
                    ))}
                </dl>
            )}
            <button type="button" aria-expanded={fullStory} aria-controls="qissa" onClick={() => setFullStory(!fullStory)} className="lx-link">
                {fullStory ? 'رجّع المختصر' : 'اقرا القصة كاملة'} <i className={`fa-solid ${fullStory ? 'fa-chevron-up' : 'fa-chevron-down'} text-xs`} aria-hidden="true"></i>
            </button>
        </>
    );
    const atomBox = (
        <section className="lx-atom">
            <h3>ليش سماها "الذرية"؟</h3>
            <div><p><b>صغيرة</b>مثل الذرة، بالكاد تحس فيها.</p><p><b>وقوية</b>إذا تكررت كل يوم، تغيّر حياتك.</p></div>
        </section>
    );
    const storyPath = (
        <svg viewBox="0 0 320 150" role="img" aria-label="خط يبدأ عالي، ينزل فجأة مع الضربة، وبعدها يصعد بخطوات صغيرة لين يصير أعلى من قبل">
            <path d="M306 62 H262 L246 122 H222" pathLength="1" fill="none" className="st-fall text-slate-500" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M222 122 h-18 v-10 h-20 v-11 h-20 v-12 h-20 v-13 h-20 v-14 h-20 v-14 h-20 v-14 h-20 v-14 h-22" pathLength="1" fill="none" className="st-climb text-indigo-700" stroke="currentColor" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="250" cy="107" r="7" className="st-in st-hit text-slate-900" fill="currentColor" /><circle cx="42" cy="20" r="8" className="st-in st-top text-indigo-700" fill="currentColor" />
            <g fontFamily="Tajawal, sans-serif" fontWeight="800" fontSize="14">
                <text x="284" y="48" textAnchor="middle" className="st-in st-player text-slate-600" fill="currentColor">لاعب</text>
                <text x="288" y="112" textAnchor="middle" className="st-in st-hit text-slate-900" fill="currentColor">الضربة</text>
                <text x="120" y="122" textAnchor="middle" className="st-in st-steps text-indigo-700" fill="currentColor">خطوات صغيرة</text>
                <text x="42" y="48" textAnchor="middle" className="st-in st-top text-indigo-700" fill="currentColor">الكتاب</text>
            </g>
        </svg>
    );
    const PICKS = {
        'أقرا كل يوم': 'اقرا صفحة وحدة قبل النوم.',
        'أقلل التلفون': 'اشحن تلفونك برا الغرفة الليلة.',
        'أتمرن': 'البس جوتي الرياضة وامش دقيقتين.',
        'أصلي أول الوقت': 'توضا قبل الأذان بخمس دقايق، وخل سجادتك جاهزة.',
        'أدرس بانتظام': 'افتح الدفتر وحل سؤال واحد.',
    };
    const picked = mine.trim();

    // العادة اللي يختارها تطلع جاهزة بخطوة النظام
    const pickHabit = (v) => { if (!system || system === mine) setSystem(v); setMine(v); };
    const renderModule1 = () => (
        <Step key="s1" law={0} title="شلون بدت السالفة؟" art={storyPath} more={<>{storyText}{atomBox}</>}>
            <Try title="وإنت؟ شنو أول عادة بتبنيها؟">
                <p>اختار وحدة، وبتمشي معاك بالدروس.</p>
                <Chips items={Object.keys(PICKS).map((x) => [x, x])} value={picked} onPick={(x) => pickHabit(picked === x ? '' : x)} />
                <div className="lx-gap"></div>
                <label>أو اكتب عادتك<input type="text" maxLength={60} placeholder="مثال: أستغفر ١٠٠ مرة" value={PICKS[mine] ? '' : mine} onChange={(e) => pickHabit(e.target.value)} /></label>
                {picked && !PICKS[picked] && <label className="mt-4">شنو أصغر شي تقدر تسويه منها بدقيقتين؟<input type="text" maxLength={80} placeholder="اكتبها هني، وخلها سهلة" value={tiny} onChange={(e) => setTiny(e.target.value)} /></label>}
                <div role="status">{(PICKS[picked] || (picked && tiny.trim())) && <p className="lx-out"><b>أول درجة بالسلم</b>{PICKS[picked] || tiny.trim()}</p>}</div>
            </Try>
            <Coming>شكثر ممكن يفرق الشي الصغير صج؟ خل نحسبها.</Coming>
        </Step>
    );

    // ---- 2: 1% (الشريط يمشي بروحه أول مرة، ويوقف إذا لمسه)
    const [auto, setAuto] = useState(null);
    const raf = useRef(0);
    const stopAuto = () => { cancelAnimationFrame(raf.current); setAuto(null); };
    const day = auto === null ? days : auto;
    const upNow = Math.pow(1.01, day), dnNow = Math.pow(0.99, day);
    const startAuto = () => {
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        const T = 4200; let t0 = 0;
        setAuto(1);
        const tick = (now) => {
            if (!t0) t0 = now + 500;
            const k = Math.min(Math.max((now - t0) / T, 0), 1), e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
            setAuto(1 + 364 * e);
            if (k < 1) raf.current = requestAnimationFrame(tick); else { setDays(365); setAuto(null); }
        };
        raf.current = requestAnimationFrame(tick);
    };
    const X = (d) => 330 - (d / 365) * 312, Yup = (d) => 128 - Math.pow(1.01, d) * 3.05, Ydn = (d) => 128 - Math.pow(0.99, d) * 3.05;
    const curve = (f, n) => { let s = ''; for (let i = 0; i <= 40; i++) { const d = (n * i) / 40; s += `${i ? 'L' : 'M'}${X(d).toFixed(1)} ${f(d).toFixed(1)}`; } return s; };
    const renderModule2 = () => (
        <Step key="s2" onEnter={startAuto} onLeave={stopAuto} law={0} title="1% كل يوم تفرق" idea="العادة مثل الحصالة: شوي كل يوم وما تحس، وبآخر السنة تنصدم من اللي تجمع."
            art={<svg viewBox="0 0 340 142" role="img" aria-label={`بعد ${days} يوم: لو تحسنت 1% كل يوم تصير ${compoundValue} ضعف، ولو تراجعت تصير ${declineValue}`}>
                <path d="M10 132 H332" stroke="var(--hair)" strokeWidth="2" />
                <path d={curve(Yup, 365)} fill="none" stroke="var(--ln)" strokeWidth="3" strokeDasharray="2 8" strokeLinecap="round" />
                <path d={curve(Yup, day)} fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
                <path d={curve(Ydn, day)} fill="none" stroke="#8A94A8" strokeWidth="4" strokeLinecap="round" />
                <circle cx={X(day)} cy={Yup(day)} r="8" fill="currentColor" />
            </svg>}>
            <Try title={day >= 365 ? 'بعد سنة كاملة' : `بعد ${Math.round(day)} يوم`}>
                <input type="range" min="1" max="365" value={Math.round(day)} aria-label="عدد الأيام" onPointerDown={() => { if (auto !== null) setDays(Math.round(auto)); stopAuto(); }} onChange={(e) => { stopAuto(); setDays(Number(e.target.value)); }} />
                <div className="lx-two"><p><b dir="ltr">×{upNow.toFixed(2)}</b>لو تحسنت 1% كل يوم</p><p className="lx-dim"><b dir="ltr">×{dnNow.toFixed(2)}</b>لو تراجعت 1% كل يوم</p></div>
            </Try>
            <Saying text="«أَحَبُّ الْأَعْمَالِ إِلَى اللَّهِ عَزَّ وَجَلَّ مَا دَاوَمَ عَلَيْهِ الْعَبْدُ وَإِنْ قَلَّ.»" by="قال الإمام محمد الباقر (عليه السلام)" src="الكافي، للشيخ الكليني، ج٢، باب استواء العمل والمداومة عليه">يعني أحب عمل عند الله هو العمل اللي تداوم عليه وما تقطعه، حتى لو كان شوي. لأن القليل اللي تستمر عليه يبيّن صدقك مع ربك أكثر من الوايد اللي تسويه يومين وتوقف.</Saying>
            <MoreSayings label="حديثين بعد عن الاستمرار">
                <Saying text="«قَلِيلٌ تَدُومُ عَلَيْهِ، أَرْجَى مِنْ كَثِيرٍ مَمْلُولٍ مِنْهُ.»" by="قال أمير المؤمنين الإمام علي (عليه السلام)" src="نهج البلاغة، جمع الشريف الرضي، الحكمة رقم ٢٧٨">يشرح الشيخ ناصر مكارم الشيرازي (في كتابه "پیام امام امیرالمؤمنین") إن العمل القليل المستمر أرجى من الكثير المتعِب، لأنه يحافظ على الحضور القلبي والنشاط، بخلاف الكثير المُمل اللي يُفقد صاحبه روح العبادة ويقود للانقطاع. ويذكر ابن ميثم البحراني (بترجمة محمدي مقدس) إن العمل القليل الدائم أنفع للنفس من الكثير المتعِب لأنه يُهيّئ النفس ويزيد الثواب.</Saying>
                <Saying text="«مَنِ اسْتَوَى يَوْمَاهُ فَهُوَ مَغْبُونٌ، وَمَنْ كَانَ آخِرُ يَوْمَيْهِ خَيْرَهُمَا فَهُوَ مَغْبُوطٌ، وَمَنْ كَانَ آخِرُ يَوْمَيْهِ شَرَّهُمَا فَهُوَ مَلْعُونٌ، وَمَنْ لَمْ يَرَ الزِّيَادَةَ فِي نَفْسِهِ فَهُوَ إِلَى النُّقْصَانِ، وَمَنْ كَانَ إِلَى النُّقْصَانِ فَالْمَوْتُ خَيْرٌ لَهُ مِنَ الْحَيَاةِ.»" by="قال الإمام جعفر الصادق (عليه السلام)" src="معاني الأخبار، للشيخ الصدوق، باب معنى المغبون"><b>من شرح الباحث حيدر حب الله: </b>في مقالته "فلسفة العمل ومبدأ التنمية المتواصلة في حديث: من تساوى يوماه فهو مغبون"، يشرح إن الحديث يؤسس لمبدأ التطور المستمر: "الإنسان الصالح هو الإنسان الذي يبحث دوماً عن التقدّم والتطوّر والتنمية والازدياد المتواصل"، وإن الركود يعني تراجعاً نسبياً إذا تقدّم غيرك.</Saying>
            </MoreSayings>
            <Coming>ليش نتعب وما نشوف نتيجة على طول؟ الجواب بقصة مكعب الثلج.</Coming>
        </Step>
    );

    // ---- 3: الثلج
    const ICE = { '-4': 'الغرفة 4 تحت الصفر. ابدأ دفّيها.', '-3': 'تعبت شوي، والثلج مثل ما هو.', '-2': 'تعبت أكثر، وكل اللي بان شرخ صغير. ودك توقف؟', '-1': 'بدا ينعم. هني أغلب الناس يوقفون، وباقي درجة.', 0: 'ذاب! مو من آخر درجة، من كل اللي قبلها.', 1: 'ذاب! مو من آخر درجة، من كل اللي قبلها.' };
    const heat = Math.min(temp + 4, 4), melted = temp >= 0;
    const renderModule3 = () => (
        <Step key="s3" onEnter={resetIce} law={0} title="تعبك ما ضاع" idea="تتعب وما تشوف نتيجة، فتتحبط. بس التعب قاعد يتجمع، ويبين مرة وحدة."
            art={<Ice heat={heat} label={melted ? 'مكعب الثلج ذاب' : `مكعب الثلج للحين ما ذاب، والحرارة ${temp}`} />}>
            <Try title="ذوّب الثلج">
                <p role="status">{ICE[temp]}</p>
                {melted ? <button type="button" className="lx-btn lx-alt" onClick={resetIce}>عيد التجربة</button> : <button type="button" className="lx-btn" onClick={handleEffort}>شد حيلك درجة</button>}
            </Try>
            <Coming>عشان تصبر لين يذوب الثلج، لازم تغير طريقة تفكيرك بالأهداف.</Coming>
        </Step>
    );

    // ---- 4: النظام
    const flag = (x, y, on) => <g stroke={on ? 'currentColor' : '#8A94A8'} fill={on ? 'currentColor' : 'none'} strokeWidth="4" strokeLinejoin="round" strokeLinecap="round"><path d={`M${x} ${y} v-34`} /><path d={`M${x} ${y - 34} l-20 8 l20 8Z`} /></g>;
    const renderModule4 = () => (
        <Step key="s4" law={0} title="انسى الهدف، امسك النظام" idea="الفايز والخسران عندهم نفس الهدف. اللي يفرق بينهم شنو يسوون كل يوم."
            art={<svg viewBox="0 0 340 156" role="img" aria-label="الهدف بروحه طريق فاضي، والنظام خطوات كل يوم توصل للعلم">
                <text x="336" y="18" fill="var(--txt)">هدف بدون نظام</text>
                <path className="a-lost" d="M330 52 H58" stroke="#8A94A8" strokeWidth="4" strokeDasharray="2 12" strokeLinecap="round" />{flag(34, 58, false)}
                <text x="336" y="98" fill="var(--c)">نظام كل يوم</text>
                <path d="M326 130 H40" stroke="var(--ln)" strokeWidth="4" /><path className="a-run" d="M326 130 H40" pathLength="1" stroke="currentColor" strokeWidth="4" />
                {[0, 1, 2, 3, 4, 5, 6].map((i) => <g key={i} className="a-pop" style={{ animationDelay: `${.5 + i * .32}s` }}><circle cx={322 - i * 40} cy="130" r="11" fill="currentColor" /><path d={`M${327 - i * 40} 126 l-6 8 l-4 -4`} fill="none" stroke="var(--card)" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" /></g>)}<g className="a-flag">{flag(34, 138, true)}</g>
            </svg>}>
            <Try title="حوّل هدفك لنظام">
                <label>شنو هدفك؟<input type="text" placeholder="مثال: أبي جسم رياضي" value={goal} onChange={(e) => setGoal(e.target.value)} /></label>
                <label className="mt-4">وشنو بتسوي كل يوم؟<input type="text" placeholder="مثال: أتمرن ربع ساعة" value={system} onChange={(e) => setSystem(e.target.value)} /></label>
                {picked && system === picked && <p className="lx-hint">هذي العادة اللي اخترتها بأول صفحة، وتقدر تغيرها.</p>}
                <div role="status">{goal.trim() && system.trim() && <p className="lx-out"><b>خلاص اتفقنا</b>تركيزك كل يوم على "{system.trim()}"، و"{goal.trim()}" يجي مع الوقت.</p>}</div>
            </Try>
            <Saying text="«الْعَادَةُ طَبْعٌ ثَانٍ.»" by="قال أمير المؤمنين الإمام علي (عليه السلام)" src="تصنيف غرر الحكم ودرر الكلم، ح٧٤٧٧">يعني العادة إذا ثبتت فيك، تصير مثل طبعك اللي انولدت فيه: تسويها بدون تعب ولا تفكير، كأنها جزء منك.</Saying>
            <Coming>النظام قوي، بس عشان يدوم لازم تتغير نظرتك لنفسك.</Coming>
        </Step>
    );

    // ---- 5: الهوية (الهدف والنظام ناخذهم من الخطوة اللي قبل، ما نسألهم مرتين)
    const me = identityData.identity;
    const setMe = (v) => setIdentityData({ outcome: identityData.outcome || goal, process: identityData.process || system, identity: v });
    const daily = system.trim() || identityData.process || '';
    const renderModule5 = () => (
        <Step key="s5" law={0} title="منو تبي تصير؟" idea={<>لا تقول "بحاول أقرا". قول "أنا قارئ". لما تغير نظرتك لنفسك، الفعل يصير أسهل.</>}
            art={<svg viewBox="0 0 340 214" role="img" aria-label="ثلاث دواير: النتيجة برا، والفعل بالنص، وإنت بالقلب">
                <g className="a-ring" style={{ animationDelay: '1.5s' }}><circle cx="170" cy="107" r="102" fill="none" stroke="var(--ln)" strokeWidth="4" /></g><g className="a-ring" style={{ animationDelay: '.9s' }}><circle cx="170" cy="117" r="70" fill="var(--soft)" stroke="currentColor" strokeWidth="4" /></g>
                <g className="a-core"><circle cx="170" cy="129" r="39" fill="currentColor" /></g>
                <text className="a-in" style={{ animationDelay: '1.9s' }} x="170" y="32" textAnchor="middle" fill="var(--txt)">شنو تبي</text><text className="a-in" style={{ animationDelay: '1.3s' }} x="170" y="74" textAnchor="middle" fill="var(--c)">شنو تسوي</text><text x="170" y="134" textAnchor="middle" fill="var(--card)" className="a-in" style={{ fontSize: 17, animationDelay: '.45s' }}>منو إنت</text>
            </svg>}>
            <Try title="ابدأ من القلب">
                <label className="lx-line lx-me">أنا<input type="text" placeholder="شخص رياضي" value={me} onChange={(e) => setMe(e.target.value)} /></label>
                <Chips items={['شخص رياضي', 'قارئ', 'محافظ على صلاتي', 'طالب مجتهد'].map((x) => [x, x])} value={me} onPick={setMe} />
                <div role="status">{me && <p className="lx-out"><b>أثبتها لنفسك</b>{daily && <>{daily}؟ </>}كل مرة تسويها، تأكد لنفسك إنك {me}.</p>}</div>
            </Try>
            <Saying text="«إِنْ لَمْ تَكُنْ حَلِيماً فَتَحَلَّمْ، فَإِنَّهُ قَلَّ مَنْ تَشَبَّهَ بِقَوْمٍ إِلاَّ أَوْشَكَ أَنْ يَكُونَ مِنْهُمْ.»" by="قال أمير المؤمنين الإمام علي (عليه السلام)" src="نهج البلاغة، جمع الشريف الرضي، الحكمة رقم ٢٠٧">يعني إذا الحلم (طولة البال) مو من طبعك، غصّب نفسك عليه وتصنّعه. لأن قليل اللي يتشبه بناس بتصرفاتهم إلا ويصير منهم مع الوقت؛ فاللي يكرر الفعل يوصل إنه يصير صفة ثابتة فيه.</Saying>
            <Coming>ومرات مخك يردك لعاداتك القديمة. خل نشوف شلون يتبرمج.</Coming>
        </Step>
    );

    // ---- 6: الدورة
    const laws = useRef(null);
    const resetLoop = () => { setLoopStep(1); setLoopMax(1); };
    const renderModule6 = () => (
        <Step key="s6" onEnter={resetLoop} law={0} title="شلون تصير العادة؟" idea="كل عادة تمشي بأربع خطوات. وإنت تسويها كل يوم وما تحس."
            art={<LoopScene step={loopStep} max={loopMax} onStep={openLoopStep} onLaws={() => laws.current && laws.current.scrollIntoView({ behavior: 'smooth', block: 'center' })} />}>
            {loopMax === 4 && <FourLaws ref={laws} />}
            <Saying text="«العادة عدوّ متملك.»" by="عن الإمام علي (عليه السلام)" src="تصنيف غرر الحكم ودرر الكلم، ح٧٤٧٨"><b>من شرح آية الله السيد هادي المدرسي: </b>في مقالته "تدرّب على التحكّم بعاداتك": "العادات لها سيطرة كبيرة علينا وان لم نشعر بها... وهي حينما تكون شرّاً فهي كما قال (عليه السلام): 'عدو متملّك'."</Saying>
            <MoreSayings label="حديث ثاني عن قوة العادة">
                <Saying text="«العادات قاهرات، من اعتاد شيئاً في سرّه وخلواته، فضحه في علانيته وعند الملأ.»" by="عن الإمام الحسن (عليه السلام)" src="تنبيه الخواطر ونزهة النواظر، ج٢ ص١١٣">يعني العادات أقوى من صاحبها وتغلبه. اللي يتعود على شي وهو بروحه وبعيد عن العيون، هالعادة بتطلع منه غصبن عليه قدام الناس، لأن اللي يثبت فيك بالسر لازم يبين يوم من الأيام.</Saying>
            </MoreSayings>
            <Coming>جاوب الاختبار القصير، وبعدها ندش القانون الأول.</Coming>
        </Step>
    );

    return (
        <LessonShell
            page="index"
            badge="الأساسيات"
            stepWord="مفهوم"
            modules={modules}
            render={(id) => [null, renderModule1, renderModule2, renderModule3, renderModule4, renderModule5, renderModule6][id]()}
            quiz={QUIZ}
            next={{ href: 'first-law.html', label: 'القانون الأول' }}
            finishTitle="الأساسيات"
        />
    );
};

createRoot(document.getElementById('root')).render(<App />);
