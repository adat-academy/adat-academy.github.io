import React, { useState, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { makePersist, ShareCard, burst, Hadith } from '../shared.jsx';

const useP = makePersist('summary');
const confetti = (opts) => burst(opts && opts.colors);

const quotes = [
                { text: "لا ترتقي لمستوى أهدافك، بل تسقط لمستوى أنظمتك.", desc: "الهدف يعطيك اتجاه، بس النظام اهو اللي يمشيك. الخاسر والفائز ثنينهم عندهم نفس الهدف، الفرق بالروتين اليومي!", icon: 'fa-bullseye', color: 'from-amber-400 to-orange-600', shadow: 'shadow-amber-500/20' },
                { text: "النجاح نتاج عادات يومية، لا تحوّلات تحدث مرة واحدة في العمر.", desc: "لا تنطر اللحظة المثالية. النجاح الحقيقي عبارة عن أفعال مكررة ومملة تسويها كل يوم بتركيز.", icon: 'fa-gem', color: 'from-blue-400 to-indigo-600', shadow: 'shadow-indigo-500/20' },
                { text: "كل فعل تقوم به هو تصويت للشخص الذي ترغب في أن تصبحه.", desc: "تغيير الهوية هو السر. لا تقول (أنا بحاول أقرأ)، قول (أنا قارئ). كل ما تبطل كتاب، أنت تثبت هويتك.", icon: 'fa-fingerprint', color: 'from-emerald-400 to-teal-600', shadow: 'shadow-emerald-500/20' },
                { text: "البيئة هي اليد الخفية التي تشكل السلوك البشري.", desc: "الإرادة تخلص وتتعب. هندس دارك: خل الزين بارز وبويْهك، وخش الشين بالدرج أو امسحه من تلفونك.", icon: 'fa-couch', color: 'from-rose-400 to-red-600', shadow: 'shadow-rose-500/20' },
                { text: "العادات هي الفائدة المركبة لتطوير الذات.", desc: "تطور 1% كل يوم يخليك أحسن بـ 37 ضعف بعد سنة! التغيير الصغير يتراكم وينفجر فجأة بدون لا تحس.", icon: 'fa-arrow-trend-up', color: 'from-cyan-400 to-blue-600', shadow: 'shadow-cyan-500/20' },
                { text: "المحترفون يلتزمون بالجدول، والهواة يسمحون للحياة باعتراض طريقهم.", desc: "المزاج يوم فوق ويوم تحت. المحترف يسوي اللي عليه حتى لو ماله خلق، ولو ينجز دقيقتين بس!", icon: 'fa-calendar-check', color: 'from-violet-400 to-purple-600', shadow: 'shadow-violet-500/20' },
                { text: "يجب أن تهتم بمسارك الحالي أكثر من اهتمامك بنتيجتك الحالية.", desc: "مو مهم وين أنت الحين، المهم اتجاه حياتك لوين رايح. عادة صغيرة زينة اليوم، بعد سنين تصير نتيجة ضخمة، حتى لو الحين ما تحس بفرق.", icon: 'fa-route', color: 'from-sky-400 to-blue-600', shadow: 'shadow-sky-500/20' },
                { text: "أنجح طريقة لتغيير عاداتك هي أن تركّز على من تريد أن تصبح، لا على ما تريد أن تحققه.", desc: "بدل تركز على الهدف بروحه، اسأل نفسك: أي شخص يسوي هالعادة؟ وحاول تصير هالشخص. هذا أقوى من أي هدف.", icon: 'fa-user-pen', color: 'from-violet-400 to-fuchsia-600', shadow: 'shadow-fuchsia-500/20' },
                { text: "الوقت يُكبّر الفارق بين النجاح والفشل، ويضاعف كل ما تغذّيه به.", desc: "العادة الزينة والعادة الشينة ثنينهم يكبرون مع الوقت. الوقت مو صديقك أو عدوك بروحه، هو مكبّر لأي شي تعوّده.", icon: 'fa-hourglass-half', color: 'from-orange-400 to-red-600', shadow: 'shadow-orange-500/20' },
                { text: "الأهداف جيدة لتحديد الاتجاه، لكن الأنظمة هي الأفضل لتحقيق التقدم.", desc: "الهدف يقولك وين تبي توصل، بس النظام هو اللي يمشيك يوم بيوم. بدون نظام، الهدف يبقى بس حلم بالهوا.", icon: 'fa-compass', color: 'from-teal-400 to-emerald-600', shadow: 'shadow-teal-500/20' }
            ];
const hadithGems = [
                { text: "تخيّر لنفسك من كل خلق أحسنه فإن الخير عادة، وتجنّب من كل خلق أسوأه وجاهد نفسك على تجنّبه فإن الشرّ لَجاجة.", speaker: "عن الإمام علي (عليه السلام)", source: "تصنيف غرر الحكم ودرر الكلم، ح٥٣٥٢ وح٤٩١٢", meaning: "يعني اختار لنفسك أحلى الأخلاق، لأن الخير إذا تكرر صار عادة سهلة عليك. وجاهد نفسك عشان تبتعد عن أشين الأخلاق، لأن الشر لَجاجة: يعني عناد وإصرار، كل ما مشيت معاه تمادى فيك أكثر." },
                { text: "عوّد نفسك فعل المكارم، وتحمّل أعباء المغارم تشرف نفسك وتعمر آخرتك، ويكثر حامدوك.", speaker: "عن الإمام علي (عليه السلام)", source: "تصنيف غرر الحكم ودرر الكلم، ح٤٦١٨", meaning: "يعني عوّد نفسك على الأفعال الكريمة وتحمّل تكاليفها وتعبها، لأن هذا يرفع قدرك، ويعمّر آخرتك، ويكثّر اللي يمدحونك." },
                { text: "خير الحلم التحلّم.", speaker: "عن الإمام علي (عليه السلام)", source: "تصنيف غرر الحكم ودرر الكلم، ح٦٤٣٤", meaning: "يعني أحسن الحلم (طولة البال) هو اللي تغصّب نفسك عليه وتتدرب عليه لين يصير عادة وطبع فيك؛ فالحلم ينكسب بالتعوّد، مو بس شي ينولد مع الإنسان." },
                { text: "عوّد لسانك لين الكلام، وبذل السلام، يكثر محبّوك ويقلّ مبغضوك.", speaker: "عن الإمام علي (عليه السلام)", source: "تصنيف غرر الحكم ودرر الكلم، ح٩٩٤٦", meaning: "يعني عوّد لسانك على الكلام الطيب وإنك تسلّم على اللي تشوفه، والنتيجة إن اللي يحبونك يكثرون واللي يكرهونك يقلّون، لأن الكلمة الحلوة تجيب القلوب والشينة تنفّرها." },
                { text: "عوّد أذنك حسن الاستماع، ولا تُصغِ إلى ما لا يزيد في صلاحك استماعه، فإن ذلك يُصدئ القلوب ويوجب المذام.", speaker: "عن الإمام علي (عليه السلام)", source: "تصنيف غرر الحكم ودرر الكلم، ح٤٢١١", meaning: "يعني عوّد أذنك تسمع زين وتنصت للي يكلمك، ولا تشغل سمعك باللي ما ينفعك، لأن سماع اللي ما يصلحك يصدّي القلب ويجيب لك الذم." },
                { text: "عوّد لسانك حسن الكلام تأمن الملام.", speaker: "عن الإمام علي (عليه السلام)", source: "تصنيف غرر الحكم ودرر الكلم، ح٤٠٥٥", meaning: "يعني عوّد لسانك على الكلام الزين، واللي يتعوّد على جذي يأمن إن أحد يلومه على كلامه، لأن الكلام الحلو ما يجيب وراه إلا الرضا." },
                { text: "بغلبة العادات الوصول إلى أشرف المقامات.", speaker: "عن الإمام علي (عليه السلام)", source: "تصنيف غرر الحكم ودرر الكلم، ح٧٤٨١", sharhBy: "الشيخ حبيب الكاظمي", sharh: "في محاضرة \"العادة الطيبة والعادة المحرمة\": \"أمیرالمؤمنین صلوات الله علیه یمدح العادة الطیبة، بغلبة العادات الوصول إلى أشرف المقامات\"، ومثّل لذلك بقيام الليل الذي يصير طبيعياً بالتعوّد عليه، فينتقل جهد المتعبّد من مجاهدة الاستيقاظ إلى تحقيق الحضور الروحي." },
                { text: "غيّروا العادات تسهل عليكم الطاعات.", speaker: "عن الإمام علي (عليه السلام)", source: "تصنيف غرر الحكم ودرر الكلم، ح٧٤٨٢", meaning: "يعني بدّل عاداتك الشينة بعادات زينة، لأن هالتغيير يسهّل عليك الطاعات؛ العادة الزينة تساعدك على الطاعة بدال ما توقف بطريقها." }
            ];

// ===== أسئلة الخطتين (نفس الحقول المحفوظة، بس سؤال سؤال) =====
const GOOD_Q = [
    ['identity', 'منو تبي تصير؟', 'الهوية هي السر. النجاح يبدأ من قناعتك بنفسك.', 'مثال: شخص رياضي / قارئ / إنسان صحي', false],
    ['target', 'شنو العادة؟', 'الهدف المباشر اللي بتسويه.', 'مثال: ألعب حديد / أصلي صلاة الليل / أدرس إنجليزي', false],
    ['time', 'متى؟', 'الوقت بالضبط.', 'مثال: 5 العصر', false],
    ['location', 'وين؟', 'المكان بالضبط.', 'مثال: النادي / غرفتي', false],
    ['env', 'شلون تجهز بيئتك؟', 'عشان العادة تذكرك بروحها.', 'مثال: أجهز ملابس النادي من بالليل وأحطها عند باب الغرفة', true],
    ['anchor', 'بعد أي عادة قديمة؟', 'اللصقة: عادة تسويها كل يوم وتلصق فيها اليديدة.', 'مثال: أول ما أشرب قهوتي / بعد صلاة العصر', false],
    ['twoMin', 'نسخة الدقيقتين؟', 'عشان إذا مالك خلق ما تسحب.', 'مثال: ألبس الجوتي بس وأوقف عند الباب', true],
    ['reward', 'مكافأتك الفورية؟', 'عط مخك كاش على طول.', 'مثال: ألعب جيم فيفا / أحط دينار بحصالة السفر', false],
];
const BAD_Q = [
    ['target', 'شنو العادة اللي تبي تتركها؟', 'سمّها بوضوح.', 'مثال: السهر على التلفون / الأكل الجاهز', false],
    ['hide', 'شلون تخفي إشاراتها؟', 'عكس القانون الأول: خلها مخفية.', 'مثال: بمسح تطبيقات التوصيل وأحط التلفون بدار ثانية وقت النوم', true],
    ['mindset', 'بتربح شنو لو تركتها؟', 'عكس القانون الثاني: خلها قبيحة بعينك.', 'مثال: أوفر فلوس حق سفرتي أو أصير صحي وأخف', true],
    ['hard', 'شلون تصعّبها؟', 'عكس القانون الثالث: زيد الخطوات بينك وبينها.', 'مثال: ألغي حفظ بطاقة البنك / أقفل البرامج بكلمة سر طويلة', false],
    ['partner', 'منو شريك العقاب؟', 'عكس القانون الرابع: عقد التوريط.', 'مثال: أخوي / رفيجي', false],
    ['penalty', 'كم تدفع له إذا سويتها؟', 'المبلغ بالدينار الكويتي.', '5', false],
];
const MAP = [
    { n: 1, c: 'sky', b: ['خلها واضحة', 'النية والبيئة', 'استخدم معادلة (الوقت + المكان). وهندس بيئتك عشان تكون إشارة العادة الزينة جدام عينك دايماً.'], x: ['خلها مخفية', 'نظف بيئتك، امسح التطبيقات، خش ألعابك، وابتعد عن المثيرات بالكامل (لا تعتمد على الإرادة).'] },
    { n: 2, c: 'rose', b: ['خلها جذابة', 'خلطة الإغراءات', 'اربط العادة الغثيثة (دراسة) بشي ممتع تحبه (تطالع مسلسل). ورافق ناس يشوفون هالعادة طبيعية.'], x: ['خلها قبيحة', 'برمج مخك يكرهها. ركز على أضرارها المستقبلية وعلى الفوائد اللي بتكسبها لو تركتها.'] },
    { n: 3, c: 'emerald', b: ['خلها سهلة', 'قاعدة الدقيقتين', 'قلل خطوات البدء. صغر العادة اليديدة لنسخة تاخذ دقيقتين بس! (ألبس جوتي الرياضة وأوقف عند الباب).'], x: ['خلها صعبة', 'زيد الخطوات بينك وبينها. ألغِ حفظ بطاقاتك البنكية، واقفل البرامج بكلمات سر طويلة ومعقدة.'] },
    { n: 4, c: 'amber', b: ['خلها مشبعة', 'المكافأة الفورية', 'عط نفسك مكافأة صغيرة فوراً بعد الإنجاز لبرمجة مخك. وتتبع عادتك بالتقويم (ولا تكسر السلسلة).'], x: ['خلها غير مشبعة', 'وقع عقد توريط.. خل فشلك يصير مؤلم فوراً، ادفع فلوس حق شخص ثاني إذا خربتها وتعايز.'] },
];
const TONE = {
    sky: 'bg-sky-50 text-sky-700', rose: 'bg-rose-50 text-rose-700', emerald: 'bg-emerald-50 text-emerald-700', amber: 'bg-amber-50 text-amber-700',
};
const EB = ['القانون الأول', 'القانون الثاني', 'القانون الثالث', 'القانون الرابع'];
const filled = (o, qs) => qs.filter(([k]) => String(o[k] || '').trim() !== '').length;

const App = () => {
    const [tab, setTab] = useP('activeTab', 'home');
    const [good, setGood] = useP('good', { identity: '', target: '', time: '', location: '', env: '', anchor: '', reward: '', twoMin: '' });
    const [bad, setBad] = useP('bad', { target: '', hide: '', mindset: '', hard: '', partner: '', penalty: '' });
    const [qi, setQi] = useState(0);
    const [mapMode, setMapMode] = useState('b');
    const [gStep, setGStep] = useState(0);
    const [bStep, setBStep] = useState(0);
    const [copyMsg, setCopyMsg] = useState('');
    const [wide, setWide] = useState(() => typeof window !== 'undefined' && window.matchMedia('(min-width: 1024px)').matches);
    useEffect(() => {
        const m = window.matchMedia('(min-width: 1024px)');
        const on = () => setWide(m.matches);
        m.addEventListener ? m.addEventListener('change', on) : m.addListener(on);
        return () => (m.removeEventListener ? m.removeEventListener('change', on) : m.removeListener(on));
    }, []);

    const goodN = filled(good, GOOD_Q), badN = filled(bad, BAD_Q);
    const goodReady = goodN === GOOD_Q.length, badReady = badN === BAD_Q.length;
    const pactOpen = goodReady || badReady;
    // التبويبات القديمة (quotes / cheat-sheet / build / break / print) تفتح نفس الأقسام
    const alias = { 'cheat-sheet': 'map', print: 'pact' };
    let view = alias[tab] || tab;
    if (!['home', 'quotes', 'map', 'hadith', 'build', 'break', 'pact'].includes(view)) view = 'home';
    if (wide && view === 'home') view = 'map';

    const go = (t) => {
        setTab(t);
        if (t === 'build') setGStep(Math.min(goodN, GOOD_Q.length - 1));
        if (t === 'break') setBStep(Math.min(badN, BAD_Q.length - 1));
        if (t === 'pact') setTimeout(() => confetti({ colors: ['#10b981', '#f59e0b', '#6366f1'] }), 250);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };
    const copy = (text, type) => {
        const done = () => { setCopyMsg(type); setTimeout(() => setCopyMsg(''), 2000); };
        const fallback = () => {
            const ta = document.createElement('textarea');
            ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
            document.body.appendChild(ta); ta.select();
            try { document.execCommand('copy'); done(); } catch (e) { /* ignore */ }
            ta.remove();
        };
        if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(done).catch(fallback);
        else fallback();
    };
    const goodText = `العهد الشخصي (بناء عادة):\nأنا أثبت هويتي كـ (${good.identity}).\nراح (${good.target}) الساعة (${good.time}) في (${good.location}).\nومجهز بيئتي بـ (${good.env}).\nعشان أسهلها، مباشرة بعد ما (${good.anchor}) راح أبدأ بنسخة الدقيقتين: (${good.twoMin}).\nوبس أخلص راح أكافئ نفسي بـ (${good.reward}).`;
    const badText = `بروتوكول التدمير:\nأتعهد بتدمير عادة (${bad.target}).\nالإخفاء: (${bad.hide}).\nتغيير النظرة: تركي لها فرصة عشان (${bad.mindset}).\nالتصعيب: راح أصعبها وأعقدها بـ (${bad.hard}).\nعقد التوريط: إذا سويتها، أنا ملزم أدفع (${bad.penalty} د.ك) كاش فوراً حق (${bad.partner})!`;

    const MENU = [
        { k: 'quotes', g: 'read', e: '💎', bg: 'bg-amber-50', t: 'جواهر الكتاب', s: `${quotes.length} جمل تختصر الكتاب` },
        { k: 'map', g: 'read', e: '🗺️', bg: 'bg-sky-50', t: 'الخريطة الذرية', s: 'القوانين الأربعة وعكسها' },
        { k: 'hadith', g: 'read', e: '📜', bg: 'bg-orange-50', t: 'أقوال أهل البيت (ع)', s: 'أحاديث عن العادة وشرحها' },
        { k: 'build', g: 'do', e: '🔨', bg: 'bg-emerald-50', t: 'ابنِ عادة زينة', s: `${GOOD_Q.length} أسئلة وتطلع خطتك`, p: [goodN, GOOD_Q.length, 'text-emerald-700'] },
        { k: 'break', g: 'do', e: '💣', bg: 'bg-rose-50', t: 'اترك عادة شينة', s: `${BAD_Q.length} أسئلة وتطلع خطتك`, p: [badN, BAD_Q.length, 'text-rose-700'] },
        { k: 'pact', g: 'do', e: pactOpen ? '📜' : null, bg: 'bg-indigo-50', t: 'ميثاقك الشخصي', s: pactOpen ? 'خطتك جاهزة، اطبعها أو شاركها' : 'ينفتح لما تخلص وحدة من الخطتين', lock: !pactOpen },
    ];

    const Item = ({ m, i, compact }) => {
        const active = view === m.k;
        return (
            <button type="button" onClick={() => !m.lock && go(m.k)} disabled={m.lock} aria-current={active ? 'page' : undefined}
                style={{ '--i': i }}
                className={`sm-rise w-full flex items-center gap-3 text-right rounded-2xl border transition-colors ${compact ? 'p-2.5' : 'p-3.5'} ${m.lock ? 'border-dashed border-slate-300 bg-white cursor-not-allowed' : active ? 'bg-indigo-50 border-indigo-200' : 'bg-white border-slate-200 hover:border-indigo-300'}`}>
                <span className={`${compact ? 'w-10 h-10 text-lg' : 'w-12 h-12 text-xl'} shrink-0 rounded-xl flex items-center justify-center ${m.lock ? 'bg-slate-100 text-slate-500' : m.bg}`} aria-hidden="true">{m.lock ? <i className="fa-solid fa-lock text-base"></i> : m.e}</span>
                <span className="flex-1 min-w-0">
                    <span className={`block font-black text-slate-900 ${compact ? 'text-[15px]' : 'text-[17px]'}`}>{m.t}</span>
                    <span className="block text-xs font-bold text-slate-500 truncate">{m.s}</span>
                </span>
                {m.p ? <span className={`shrink-0 text-xs font-black bg-slate-100 rounded-full px-2.5 py-1 ${m.p[2]}`}>{m.p[0] === m.p[1] ? 'خلصت ✓' : `${m.p[0]} من ${m.p[1]}`}</span>
                    : !m.lock && !compact ? <i className="fa-solid fa-chevron-left text-slate-400 text-sm" aria-hidden="true"></i> : null}
            </button>
        );
    };
    const Menu = ({ compact }) => (
        <>
            <p className="text-xs font-black text-slate-500 px-1 mb-2">اقرا</p>
            <div className="space-y-2 mb-5">{MENU.filter((m) => m.g === 'read').map((m, i) => <div key={m.k}>{Item({ m, i: i + 1, compact })}</div>)}</div>
            <p className="text-xs font-black text-slate-500 px-1 mb-2">طبّق</p>
            <div className="space-y-2">{MENU.filter((m) => m.g === 'do').map((m, i) => <div key={m.k}>{Item({ m, i: i + 4, compact })}</div>)}</div>
        </>
    );
    const Back = ({ title, sub }) => (
        <div className="mb-5">
            <button type="button" onClick={() => go('home')} className="lg:hidden min-h-[44px] -mt-1 inline-flex items-center gap-1.5 text-indigo-700 font-black text-sm"><i className="fa-solid fa-chevron-right text-xs" aria-hidden="true"></i> الملخص</button>
            <h2 className="text-3xl lg:text-4xl font-black text-slate-900">{title}</h2>
            {sub && <p className="text-slate-500 font-bold mt-1.5">{sub}</p>}
        </div>
    );

    // ---------- جواهر الكتاب ----------
    const Quotes = () => {
        const q = quotes[qi];
        return (
            <section>
                {Back({ title: "جواهر الكتاب", sub: "جمل من الكتاب تختصر الفكرة كلها، وشرحها بالكويتي." })}
                <div className="flex justify-between text-sm font-black text-slate-500 mb-2"><span>{qi + 1} من {quotes.length}</span><span className="text-amber-700">جيمس كلير · العادات الذرية</span></div>
                <div className="h-1 bg-slate-200 rounded-full overflow-hidden mb-4"><div className="h-full bg-amber-500 rounded-full transition-all duration-300" style={{ width: `${((qi + 1) / quotes.length) * 100}%` }}></div></div>
                <figure key={qi} className="sm-in m-0 bg-white border border-slate-200 rounded-3xl p-6 lg:p-10 shadow-[0_20px_40px_-32px_rgba(76,29,149,.5)] min-h-[320px] flex flex-col gap-4">
                    <span className="text-6xl leading-[.5] text-amber-500 font-black" aria-hidden="true">”</span>
                    <blockquote className="m-0 text-2xl lg:text-4xl leading-relaxed font-black text-slate-900">{q.text}</blockquote>
                    <p className="m-0 pt-4 border-t border-slate-200 text-base lg:text-lg leading-loose text-slate-700 font-medium">{q.desc}</p>
                </figure>
                <div className="flex gap-2 mt-4">
                    <button type="button" onClick={() => setQi((qi + quotes.length - 1) % quotes.length)} aria-label="الجوهرة اللي قبل" className="w-14 h-14 shrink-0 rounded-2xl border border-slate-300 bg-white text-slate-800 hover:border-indigo-400"><i className="fa-solid fa-chevron-right" aria-hidden="true"></i></button>
                    <button type="button" onClick={() => setQi((qi + 1) % quotes.length)} className="flex-1 h-14 rounded-2xl btn-ink font-black text-lg flex items-center justify-center gap-2">الجوهرة الياية <i className="fa-solid fa-chevron-left text-sm" aria-hidden="true"></i></button>
                </div>
                <button type="button" onClick={() => copy(`«${q.text}»\n${q.desc}\n\nمن أكاديمية العادات: https://adat-academy.github.io/`, 'q')} className="mt-3 mx-auto flex min-h-[44px] items-center gap-2 text-indigo-700 font-black text-sm">
                    {copyMsg === 'q' ? <><i className="fa-solid fa-check" aria-hidden="true"></i> انسخت</> : <><i className="fa-regular fa-copy" aria-hidden="true"></i> انسخها وشاركها</>}
                </button>
            </section>
        );
    };

    // ---------- الخريطة ----------
    const MapView = () => (
        <section>
            {Back({ title: "الخريطة الذرية", sub: "كل قانون جنب عكسه: شلون تبني عادة، وشلون تترك عادة." })}
            <div className="lg:hidden flex gap-1 bg-white border border-slate-200 rounded-2xl p-1 mb-2" role="tablist">
                <button type="button" role="tab" aria-selected={mapMode === 'b'} onClick={() => setMapMode('b')} className={`flex-1 min-h-[44px] rounded-xl font-black text-sm ${mapMode === 'b' ? 'bg-emerald-700 text-white' : 'text-slate-600'}`}>🔨 تبني عادة</button>
                <button type="button" role="tab" aria-selected={mapMode === 'x'} onClick={() => setMapMode('x')} className={`flex-1 min-h-[44px] rounded-xl font-black text-sm ${mapMode === 'x' ? 'bg-rose-700 text-white' : 'text-slate-600'}`}>💣 تترك عادة</button>
            </div>
            <ol className="lg:hidden m-0 p-0 list-none">
                {MAP.map((r, i) => (
                    <li key={r.n} className="sm-rise flex gap-3 py-4 border-b border-slate-200" style={{ '--i': i }}>
                        <span className={`w-9 h-9 shrink-0 rounded-xl flex items-center justify-center font-black ${TONE[r.c]}`}>{r.n}</span>
                        <span>
                            <span className={`block text-xs font-black ${TONE[r.c].split(' ')[1]}`}>{mapMode === 'b' ? EB[i] : `عكس ${EB[i]}`}</span>
                            <span className="block text-lg font-black text-slate-900">{mapMode === 'b' ? <>{r.b[0]} <span className="text-slate-500 font-bold text-base">· {r.b[1]}</span></> : r.x[0]}</span>
                            <span className="block text-[15px] leading-loose text-slate-700 font-medium mt-0.5">{mapMode === 'b' ? r.b[2] : r.x[1]}</span>
                        </span>
                    </li>
                ))}
            </ol>
            <div className="hidden lg:block bg-white border border-slate-200 rounded-3xl px-7 pb-2">
                <div className="grid grid-cols-[44px_1fr_1fr] gap-6 py-4 border-b-2 border-slate-200 text-sm font-black"><span></span><span className="text-emerald-700">🔨 تبني عادة زينة</span><span className="text-rose-700">💣 تترك عادة شينة</span></div>
                {MAP.map((r, i) => (
                    <div key={r.n} className="sm-rise grid grid-cols-[44px_1fr_1fr] gap-6 py-5 border-b border-slate-200 last:border-0" style={{ '--i': i }}>
                        <span className={`w-10 h-10 rounded-xl flex items-center justify-center font-black ${TONE[r.c]}`}>{r.n}</span>
                        <div><p className="m-0 text-lg font-black text-slate-900">{r.b[0]} <span className="text-slate-500 font-bold text-base">· {r.b[1]}</span></p><p className="m-0 mt-1 text-[15px] leading-loose text-slate-700">{r.b[2]}</p></div>
                        <div><p className="m-0 text-lg font-black text-slate-900">{r.x[0]}</p><p className="m-0 mt-1 text-[15px] leading-loose text-slate-700">{r.x[1]}</p></div>
                    </div>
                ))}
            </div>
            <p className="text-sm font-bold text-slate-500 mt-4">💡 صوّرها وحطها خلفية لتلفونك.</p>
        </section>
    );

    // ---------- أقوال أهل البيت (عليهم السلام) ----------
    const HadithList = () => (
        <section>
            {Back({ title: "أقوال أهل البيت (ع)", sub: "روايات عن العادة من أقوال أهل البيت (عليهم السلام)، ومعناها بالكويتي." })}
            <div className="bg-white border border-slate-200 rounded-3xl px-4 lg:px-8 divide-y divide-slate-200">
                {hadithGems.map((h, i) => (
                    <Hadith key={i} text={`«${h.text}»`} speaker={h.speaker} source={h.source} noteLabel={h.sharh ? `من الشروح: ${h.sharhBy}` : 'المعنى الظاهر:'}>
                        {h.sharh || h.meaning}
                    </Hadith>
                ))}
            </div>
        </section>
    );

    // ---------- سؤال سؤال ----------
    const Stepper = ({ qs, data, setData, step, setStep, color, title, sub, sentence, ready, onDone }) => {
        const [k, q, hint, ph, multi] = qs[step];
        const last = step === qs.length - 1;
        const field = {
            id: `sq-${k}`, value: data[k] || '', placeholder: ph, onChange: (e) => setData({ ...data, [k]: e.target.value }),
            className: 'mt-2 w-full border-2 border-slate-300 focus:border-indigo-500 rounded-2xl p-4 text-[17px] bg-slate-50 text-slate-900 outline-none',
        };
        return (
            <section>
                {Back({ title, sub })}
                <div className="flex justify-between text-sm font-black text-slate-500 mb-2"><span>سؤال {step + 1} من {qs.length}</span><span className={color.text}>ينحفظ بروحه</span></div>
                <div className="h-1.5 bg-slate-200 rounded-full overflow-hidden mb-4"><div className={`h-full rounded-full transition-all duration-300 ${color.bar}`} style={{ width: `${((step + 1) / qs.length) * 100}%` }}></div></div>
                <div key={k} className="sm-in bg-white border border-slate-200 rounded-3xl p-5 lg:p-7">
                    <label htmlFor={`sq-${k}`} className="block text-2xl font-black text-slate-900">{q}</label>
                    <p className="text-sm font-bold text-slate-500 mt-1">{hint}</p>
                    {multi ? <textarea rows="3" {...field}></textarea> : <input type={k === 'penalty' ? 'number' : 'text'} inputMode={k === 'penalty' ? 'numeric' : undefined} {...field} onKeyDown={(e) => { if (e.key === 'Enter' && !last) { e.preventDefault(); setStep(step + 1); } }} />}
                </div>
                <div className="flex gap-2 mt-4">
                    <button type="button" onClick={() => setStep(Math.max(0, step - 1))} disabled={step === 0} aria-label="السؤال اللي قبل" className="w-14 h-14 shrink-0 rounded-2xl border border-slate-300 bg-white text-slate-800 disabled:opacity-40"><i className="fa-solid fa-chevron-right" aria-hidden="true"></i></button>
                    {!last ? <button type="button" onClick={() => setStep(step + 1)} className={`flex-1 h-14 rounded-2xl text-white font-black text-lg flex items-center justify-center gap-2 ${color.btn}`}>التالي <i className="fa-solid fa-chevron-left text-sm" aria-hidden="true"></i></button>
                        : <button type="button" onClick={onDone} disabled={!ready} className={`flex-1 h-14 rounded-2xl text-white font-black text-lg disabled:opacity-50 ${color.btn}`}>{ready ? 'شوف ميثاقك ✨' : 'باقي أسئلة فاضية'}</button>}
                </div>
                <div className="mt-2 flex flex-wrap gap-1.5 justify-center" aria-label="الأسئلة">
                    {qs.map(([kk], j) => <button key={kk} type="button" onClick={() => setStep(j)} aria-label={`سؤال ${j + 1}${String(data[kk] || '').trim() ? ' (مجاوب)' : ''}`} aria-current={j === step ? 'step' : undefined} className="w-7 h-7 flex items-center justify-center"><span className={`block rounded-full transition-all ${j === step ? `w-3 h-3 ${color.bar}` : String(data[kk] || '').trim() ? `w-2 h-2 ${color.bar} opacity-50` : 'w-2 h-2 bg-slate-300'}`}></span></button>)}
                </div>
                <div className={`mt-4 rounded-2xl p-4 border ${color.soft}`}>
                    <p className={`text-xs font-black mb-1 ${color.text}`}>خطتك لين الحين</p>
                    <p className="text-[15px] leading-loose font-bold text-slate-800">{sentence}</p>
                </div>
            </section>
        );
    };
    const v = (x) => (String(x || '').trim() ? x : '...');
    const goodSentence = `أنا ${v(good.identity)}. راح ${v(good.target)} الساعة ${v(good.time)} في ${v(good.location)}. بعد ما ${v(good.anchor)} أبدأ بـ ${v(good.twoMin)}، ومجهز بيئتي: ${v(good.env)}. وبس أخلص أكافئ نفسي بـ ${v(good.reward)}.`;
    const badSentence = `بترك ${v(bad.target)}. بخفيها: ${v(bad.hide)}. تركي لها يعني ${v(bad.mindset)}. بصعّبها: ${v(bad.hard)}. وإذا سويتها أدفع ${v(bad.penalty)} د.ك حق ${v(bad.partner)}.`;

    // ---------- الميثاق ----------
    const Pact = () => (
        <section className="print-area">
            <div className="no-print">{Back({ title: "ميثاقك الشخصي", sub: "خطتك جاهزة. اطبعها، أو صوّرها وشاركها." })}</div>
            <div className="bg-white border border-slate-200 rounded-3xl p-6 lg:p-10 space-y-6">
                <h2 className="hidden print:block text-3xl font-black text-center">الميثاق الذري الشخصي</h2>
                {goodReady ? (
                    <div>
                        <p className="text-xs font-black text-emerald-700 mb-1">🔨 بناء عادة</p>
                        <h3 className="text-2xl font-black text-slate-900 mb-3">{good.target}</h3>
                        <ul className="space-y-2 text-[16px] leading-loose text-slate-700 font-medium list-none p-0 m-0">
                            <li><strong className="text-slate-900">الهوية:</strong> راح أثبت هويتي كـ ({good.identity}).</li>
                            <li><strong className="text-slate-900">النية:</strong> التنفيذ الساعة ({good.time}) في ({good.location}).</li>
                            <li><strong className="text-slate-900">اللصقة والبيئة:</strong> بعد ({good.anchor}) راح أبدأ. ومجهز بيئتي بـ ({good.env}).</li>
                            <li><strong className="text-slate-900">التسهيل والمكافأة:</strong> النسخة المصغرة هي ({good.twoMin}). والمكافأة ({good.reward}).</li>
                        </ul>
                        <div className="no-print mt-4 flex flex-col gap-2">
                            <ShareCard theme="emerald" fileName="ahd-al-binaa" title="عهدي لبناء عادة 💪" subtitle={`أنا ${good.identity}`}
                                lines={[
                                    { label: 'العادة', value: `${good.target}، الساعة ${good.time} في ${good.location}` },
                                    { label: 'اللصقة', value: `بعد ما ${good.anchor}` },
                                    { label: 'نسخة الدقيقتين', value: good.twoMin },
                                    { label: 'البيئة', value: good.env },
                                    { label: 'المكافأة', value: good.reward },
                                ]} />
                            <button type="button" onClick={() => copy(goodText, 'good')} className="min-h-[48px] rounded-2xl border-2 border-emerald-300 text-emerald-800 font-black">{copyMsg === 'good' ? 'انسخت ✓' : 'انسخ النص للواتساب'}</button>
                        </div>
                    </div>
                ) : <button type="button" onClick={() => go('build')} className="no-print w-full rounded-2xl border border-dashed border-slate-300 p-4 text-slate-500 font-bold">خطة البناء للحين ما كملت ({goodN} من {GOOD_Q.length}). كمّلها ←</button>}
                {badReady ? (
                    <div className="pt-6 border-t border-slate-200 print-page-break">
                        <p className="text-xs font-black text-rose-700 mb-1">💣 ترك عادة</p>
                        <h3 className="text-2xl font-black text-slate-900 mb-3 line-through decoration-rose-500">{bad.target}</h3>
                        <ul className="space-y-2 text-[16px] leading-loose text-slate-700 font-medium list-none p-0 m-0">
                            <li><strong className="text-slate-900">الإخفاء والعقلية:</strong> راح أخفيها بـ ({bad.hide}). وتركي لها فرصة لـ ({bad.mindset}).</li>
                            <li><strong className="text-slate-900">التصعيب:</strong> راح أصعب الخطوات بـ ({bad.hard}).</li>
                            <li><strong className="text-slate-900">عقد التوريط:</strong> إذا فشلت، راح أدفع <strong className="text-rose-700">{bad.penalty} د.ك</strong> فوراً لـ ({bad.partner}).</li>
                        </ul>
                        <div className="no-print mt-4 flex flex-col gap-2">
                            <ShareCard theme="rose" fileName="brotocol-al-tadmeer" title="بروتوكول التدمير 💣" subtitle={`بنسف عادة: ${bad.target}`}
                                lines={[
                                    { label: 'بخفيها', value: bad.hide },
                                    { label: 'تركي لها فرصة عشان', value: bad.mindset },
                                    { label: 'بصعّبها', value: bad.hard },
                                    { label: 'عقد التوريط', value: `إذا سويتها أدفع ${bad.penalty} د.ك حق ${bad.partner}` },
                                ]} />
                            <button type="button" onClick={() => copy(badText, 'bad')} className="min-h-[48px] rounded-2xl border-2 border-rose-300 text-rose-800 font-black">{copyMsg === 'bad' ? 'انسخت ✓' : 'انسخ النص للواتساب'}</button>
                        </div>
                    </div>
                ) : <button type="button" onClick={() => go('break')} className="no-print w-full rounded-2xl border border-dashed border-slate-300 p-4 text-slate-500 font-bold">خطة الترك للحين ما كملت ({badN} من {BAD_Q.length}). كمّلها ←</button>}
                <div className="flex justify-between items-end pt-8">
                    <div className="w-1/3 text-center"><div className="h-px bg-slate-400 mb-2"></div><span className="text-sm font-bold text-slate-500">التوقيع</span></div>
                    <span className="text-xs font-bold text-slate-500">أكاديمية العادات</span>
                </div>
            </div>
            <button type="button" onClick={() => window.print()} className="no-print mt-4 w-full min-h-[56px] rounded-2xl btn-ink font-black text-lg flex items-center justify-center gap-2"><i className="fa-solid fa-print" aria-hidden="true"></i> اطبع الميثاق</button>
        </section>
    );

    const G = { text: 'text-emerald-700', bar: 'bg-emerald-600', btn: 'bg-emerald-700 hover:bg-emerald-800', soft: 'bg-emerald-50 border-emerald-200' };
    const R = { text: 'text-rose-700', bar: 'bg-rose-600', btn: 'bg-rose-700 hover:bg-rose-800', soft: 'bg-rose-50 border-rose-200' };
    const body = {
        quotes: () => Quotes(), map: () => MapView(), hadith: () => HadithList(), pact: () => Pact(),
        build: () => Stepper({ qs: GOOD_Q, data: good, setData: setGood, step: gStep, setStep: setGStep, color: G, title: 'ابنِ عادة زينة', sub: 'جاوب سؤال سؤال، وتطلع لك خطة كاملة.', sentence: goodSentence, ready: goodReady, onDone: () => go('pact') }),
        break: () => Stepper({ qs: BAD_Q, data: bad, setData: setBad, step: bStep, setStep: setBStep, color: R, title: 'اترك عادة شينة', sub: 'نطبق القوانين بالعكس عشان تنسف العادة.', sentence: badSentence, ready: badReady, onDone: () => go('pact') }),
    };


    return (
        <div className="sm min-h-screen bg-slate-50">
            <style>{`
                @keyframes smRise{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}
                .sm-rise{animation:smRise .5s cubic-bezier(.2,.8,.2,1) both;animation-delay:calc(var(--i,0)*60ms)}
                @keyframes smIn{from{opacity:0;transform:translateX(-14px)}to{opacity:1;transform:none}}
                .sm-in{animation:smIn .35s ease both}
                @media (prefers-reduced-motion:reduce){.sm-rise,.sm-in{animation:none}}
                @media print{.sm{background:#fff}.print-page-break{break-before:page}}
            `}</style>
            <div className="max-w-6xl mx-auto px-4 lg:px-10 pt-5 lg:pt-10 pb-12 lg:grid lg:grid-cols-[300px_1fr] lg:gap-10 lg:items-start">
                <aside className="no-print hidden lg:block sticky top-24">
                    <h1 className="text-3xl font-black text-slate-900">الملخص</h1>
                    <p className="text-sm font-bold text-slate-500 mt-1 mb-5">الكتاب كله بصفحة وحدة.</p>
                    {Menu({ compact: true })}
                </aside>
                <main className="min-w-0">
                    {view === 'home' ? (
                        <>
                            <header className="sm-rise mb-6" style={{ '--i': 0 }}>
                                <h1 className="text-4xl font-black text-slate-900">الملخص</h1>
                                <p className="text-slate-500 font-bold mt-1.5">الكتاب كله بصفحة وحدة. اقرا، وبعدين طبّق على نفسك.</p>
                            </header>
                            {Menu({})}
                        </>
                    ) : body[view]()}
                </main>
            </div>
        </div>
    );
};

createRoot(document.getElementById('root')).render(<App />);
