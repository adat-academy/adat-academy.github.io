import React, { useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { makePersist, store, LessonShell } from '../shared.jsx';
import { Step, Try, Saying, MoreSayings, Coming, Chips, Plan } from '../step.jsx';
import { DayScene, DayFilm, badKind } from '../law1.jsx';
import { Road, Clear, Tiny, Auto, Wall } from '../law3.jsx';
import { QUIZ } from './quiz-third-law.js';

const useP = makePersist('third-law');
const T = (v) => String(v || '').trim();
const and = (l) => l.join(' و');
const find = (list, t, any) => (list.find(([re]) => re.test(t)) || [0, any])[1];

// اللعبة: قصة وحدة. map = خطة تبين الطريق، act = فعل يقرب، plan = تخطيط زايد
const GAME = [
    ['أختار أمشي بعد العصر يم البيت', 'map', 'هذا تخطيط مفيد. عرفت وين ومتى، فبان لك الطريق.'],
    ['ألبس جوتي وأطلع من الباب', 'act', 'هذا فعل، وقربك أول خطوة.'],
    ['أقعد أقارن بين عشر جواتي رياضة', 'plan', 'هذا تخطيط زايد. خطتك جاهزة من قبل، وإنت للحين بمكانك.'],
    ['أمشي ربع ساعة', 'act', 'هذا فعل، وقربك خطوة ثانية.'],
    ['أقول "الأسبوع الياي أسوي جدول أحسن"', 'plan', 'هذا تخطيط زايد، ويأجلك أسبوع كامل.'],
    ['أمشي باجر بعد', 'act', 'هذا فعل، وتكراره اهو اللي يوصلك.'],
];
// شنو يجهز قبل العادة، حسب العادة نفسها
const PREP = [
    [/صلاة الليل|صلاه الليل|قيام الليل/, ['أنام مبجر', 'أفرش السجادة', 'أضبط المنبه قبل الفجر']],
    [/قرآن|قران|دعاء|زيارة/, ['أحط المصحف بمكان أشوفه', 'أحدد الصفحة من قبل', 'أختار وقت هادي']],
    [/ستغفر|سبح|سبّح|أذكار/, ['أحط السبحة بمخباتي', 'أربطها بطريق الدوام', 'أحطها يم سريري']],
    [/درس|ذاكر|واجب/, ['أفتح الكتاب على الصفحة', 'أرتب الطاولة', 'أحط الدفتر والقلم جدامي']],
    [/قرا|قرأ|كتاب/, ['أحط الكتاب على المخدة', 'أحط مؤشر على الصفحة', 'أقرّب الليت من السرير']],
    [/تمر|نادي|رياض|مشي|أركض|حديد/, ['أجهز ملابسي من قبل', 'أحط جوتي عند الباب', 'أعبي غرشة الماي']],
    [/طبخ|أكل صحي|دايت/, ['أقطع الخضرة من قبل', 'أطلع المقادير', 'أقرر شنو بطبخ من قبل']],
    [/رتب|نظف|أغسل/, ['أحط أدوات التنظيف قريبة', 'أبدأ بغرفة وحدة', 'أحط سلة للأشياء الزايدة']],
    [/ماي/, ['أعبي الغرشة أول ما أقوم', 'أحطها على الطاولة', 'أخلي وحدة بالسيارة']],
    [/وفر|أصرف|فلوس/, ['أكتب لستة قبل السوق', 'أحدد مبلغ الأسبوع', 'أمسح تطبيقات الشراء']],
    [/تلفون|سوشال/, ['أحط التلفون بغرفة ثانية', 'أطفي الإشعارات', 'أحط كتاب مكانه']],
];
const TINY = [
    [/صلاة الليل|صلاه الليل|قيام الليل/, ['أتوضا وأفرش السجادة', 'أصلي ركعتين']],
    [/قرآن|قران/, ['أقرا آية وحدة', 'أفتح المصحف']],
    [/دعاء|زيارة/, ['أقرا أول سطرين']],
    [/ستغفر|سبح|سبّح|أذكار/, ['أستغفر الله ١٠ مرات']],
    [/درس|ذاكر|واجب/, ['أحل سؤال واحد', 'أفتح الكتاب وأقرا سطر']],
    [/قرا|قرأ|كتاب/, ['أقرا صفحة وحدة', 'أقرا سطرين']],
    [/مشي/, ['ألبس جوتي وأطلع من الباب', 'أمشي دقيقتين']],
    [/تمر|نادي|رياض|أركض|حديد/, ['ألبس ملابس التمرين', 'أتمرن دقيقتين بالبيت']],
    [/طبخ|أكل صحي|دايت/, ['أقطع خضرة وحدة', 'آكل تفاحة']],
    [/رتب|نظف|أغسل/, ['أرتب السرير', 'أرتب طاولة وحدة']],
    [/ماي/, ['أشرب نص قلاص']],
    [/وفر|فلوس/, ['أحط ربع دينار على صوب']],
    [/نام|نوم/, ['أطفي الليت وأتمدد']],
    [/تلفون|سوشال/, ['أحط التلفون بعيد دقيقتين']],
];
const AUTO = [[1, 'تطبيق يقفل السوشال بوقت محدد'], [2, 'تحويل تلقائي للتوفير أول الشهر'], [4, 'عدم الإزعاج يشتغل كل ليلة الساعة 10'], [3, 'أكل صحي يوصلني كل أسبوع'], [7, 'فواتيري تندفع بروحها'], [5, 'ألغي اشتراك يضيع وقتي']];
const HARD = {
    phone: ['أقفل التطبيق بوقت محدد', 'أمسح التطبيق من تلفوني', 'أشحن التلفون برا الغرفة'],
    game: ['أعطي أحد من أهلي يد السوني', 'أفصل الجهاز بعد كل مرة', 'أطلع أدرس برا البيت'],
    jar: ['ما أشتريه حق البيت', 'أمسح تطبيق التوصيل', 'ما أحفظ بطاقتي بالتطبيق'],
    cup: ['ما أشتريه حق البيت', 'أمشي من طريق ثاني', 'ما أحفظ بطاقتي بالتطبيق'],
    box: ['أبعده عن مكاني', 'أبطل أشتريه', 'أطلب من أحد يساعدني'],
};
const BUY = ['ما أحفظ بطاقتي بالتطبيقات', 'أنطر يوم قبل ما أشتري', 'أمسح تطبيقات الشراء'];

const App = () => {
    const [game, setGame] = useP('game', { i: 0, pos: 0, ans: null, right: 0 });
    const [friction, setFriction] = useP('friction', { good: '', bad: '' }); // تقراها صفحة "خطتي"
    const [easy, setEasy] = useP('easy', () => ({ habit: '', picks: [], own: T((store.get('third-law:friction', {}) || {}).good) }));
    const [big, setBig] = useP('bigGoal', '');
    const [small, setSmall] = useP('smallGoal', '');
    const [auto, setAuto] = useP('auto', () => (store.get('third-law:autoTools', []) || []).filter((x) => x && x.checked && x.id !== 6).map((x) => x.id));
    const [inv, setInv] = useP('invert', { habit: '', devices: [], own: '' });

    // عادته والعادة الشينة يوصلون جاهزين من الدروس اللي قبل
    const g = (k) => store.get(k, {}) || {};
    const myHabit = T(g('first-law:intention').action) || T(store.get('index:firstHabit', ''));
    const myBad = T(g('first-law:invert').habit) || T(g('second-law:invert').habit);
    useEffect(() => {
        if (!T(easy.habit) && myHabit) setEasy((v) => ({ ...v, habit: myHabit }));
        if (!T(big) && myHabit) setBig(myHabit);
        if (!T(inv.habit) && myBad) setInv((v) => ({ ...v, habit: myBad }));
    }, []);

    const modules = [
        { id: 1, title: 'خطط شوي، وبعدها ابدأ', icon: 'fa-person-running' },
        { id: 2, title: 'سهّل الطريق', icon: 'fa-road' },
        { id: 3, title: 'قاعدة الدقيقتين', icon: 'fa-stopwatch' },
        { id: 4, title: 'خلها تمشي بروحها', icon: 'fa-forward' },
        { id: 5, title: 'اقلب القانون: خلها صعبة', icon: 'fa-lock' },
        { id: 6, title: 'خطتك جاهزة', icon: 'fa-file-signature' },
    ];

    // ---- 1: تخطيط ولا فعل؟
    const over = game.i >= GAME.length, q = GAME[Math.min(game.i, GAME.length - 1)], did = game.ans !== null, isAct = q[1] === 'act' ? 1 : 0;
    const answer = (a) => setGame({ ...game, ans: a, pos: game.pos + (q[1] === 'act' ? 1 : 0), right: game.right + (a === isAct ? 1 : 0) });
    const mode = over ? 'act' : did ? q[1] : null;
    const renderModule1 = () => (
        <Step key="s1" law={3} title="خطط شوي، وبعدها ابدأ" idea="التخطيط مهم لأنه يبين لك الطريق، بس بروحه ما يوصلك. الفعل اهو اللي يوصلك. فخطط شوي، وبعدها ابدأ على طول." art={<Road pos={game.pos} mode={mode} map={game.i > 0 || did} say={did ? q[2] : ''} />}>
            <Try title={over ? 'وصلت للعلم' : 'تخطيط ولا فعل؟'}>
                {over ? <><p className="lx-out"><b>جاوبت {game.right} من {GAME.length} صح</b>خطة وحدة كفت تبين لك الطريق، واللي وصلك للعلم اهو الفعل. الباقي كان تخطيط زايد.</p><button type="button" className="lx-btn lx-alt" onClick={() => setGame({ i: 0, pos: 0, ans: null, right: 0 })}>العبها مرة ثانية</button></> : <>
                    <p>جملة {game.i + 1} من {GAME.length}. واحد يبي يمشي كل يوم. جاوب وشوف شنو يصير له.</p>
                    <p className="gm-q">{q[0]}</p>
                    {!did ? <div className="gm-b"><button type="button" className="lx-btn lx-alt" onClick={() => answer(0)}>تخطيط</button><button type="button" className="lx-btn lx-alt" onClick={() => answer(1)}>فعل</button></div>
                        : <><p className="lx-out" role="status"><b>{game.ans === isAct ? 'صح' : 'مو صح'}</b>{q[2]}</p><button type="button" className="lx-btn" onClick={() => setGame({ ...game, i: game.i + 1, ans: null })}>{game.i === GAME.length - 1 ? 'شوف النتيجة' : 'اللي بعدها'}</button></>}
                </>}
            </Try>
            <Coming>عندك خطة وتبي تبدأ. الحين نسهّل عليك البداية.</Coming>
        </Step>
    );

    // ---- 2: سهّل الطريق
    const eh = T(easy.habit), prepBase = find(PREP, eh, ['أجهز أغراضها قبل وقتها', 'أحط أغراضها بمكان أشوفه', 'أحدد متى بسويها']);
    const prep = [...new Set([...prepBase, ...easy.picks])], ready = [...easy.picks, T(easy.own)].filter(Boolean);
    const easyTxt = eh && ready.length ? `عشان ${eh} بسهولة، راح ${and(ready)}.` : '';
    const saveEasy = (v) => { setEasy(v); setFriction({ ...friction, good: and([...v.picks, T(v.own)].filter(Boolean)) }); };
    const renderModule2 = () => (
        <Step key="s2" law={3} title="سهّل الطريق" idea="مخك يختار الأسهل دايماً. كل شي تجهزه من قبل يشيل عقبة من طريقك، لين يصير الباقي إنك تبدأ بس." art={<Clear n={ready.length} />}>
            <Try title="شيل الصناديق">
                <label>شنو عادتك؟<input type="text" maxLength={60} placeholder="مثال: أقرا كل يوم" value={easy.habit} onChange={(e) => saveEasy({ ...easy, habit: e.target.value, picks: [] })} /></label>
                {myHabit && eh === myHabit && <p className="lx-hint">هذي عادتك من الدروس اللي قبل، وتقدر تغيرها.</p>}
                {eh && <><div className="lx-gap"></div><p><b>شنو تقدر تجهز لها من قبل؟</b> كل اختيار يشيل صندوق.</p>
                    <div className="lx-chips">{prep.map((x) => <button key={x} type="button" aria-pressed={easy.picks.includes(x)} onClick={() => saveEasy({ ...easy, picks: easy.picks.includes(x) ? easy.picks.filter((y) => y !== x) : [...easy.picks, x] })}>{x}</button>)}</div>
                    <div className="lx-gap"></div>
                    <label>أو اكتب شي ثاني<input type="text" maxLength={60} placeholder="مثال: أطلع كل شي أحتاجه قبلها بساعة" value={easy.own} onChange={(e) => saveEasy({ ...easy, own: e.target.value })} /></label></>}
                <div role="status">{easyTxt && <p className="lx-out"><b>انحفظت بخطتك</b>{easyTxt}</p>}</div>
            </Try>
            <Coming>وإذا العادة نفسها كبيرة عليك؟ نصغرها لين تاخذ دقيقتين.</Coming>
        </Step>
    );

    // ---- 3: الدقيقتين
    const bg = T(big), sm = T(small).replace(/^راح\s+/, '').replace(/\.$/, ''), first = bg && bg === T(store.get('index:firstHabit', '')) ? T(store.get('index:firstStep', '')) : '';
    const tinyList = [...new Set([first, ...find(TINY, bg, ['أسويها دقيقتين وأوقف', 'أسوي أول خطوة منها بس'])].filter(Boolean))];
    const tinyTxt = bg && sm ? `بدال ما أفكر بالعادة كاملة، أبدأ بـ"${sm}".` : '';
    const renderModule3 = () => (
        <Step key="s3" law={3} title="قاعدة الدقيقتين" idea="ابدأ عادتك بنسخة صغيرة تاخذ دقيقتين بس. أول شي تتعود إنك تبدأ كل يوم، وبعدها تكبّرها شوي شوي." art={<Tiny on={!!(bg && sm)} />}>
            <Try title="صغّر عادتك">
                <label>شنو العادة اللي تحسها كبيرة؟<input type="text" maxLength={60} placeholder="مثال: أقرا كتاب كامل" value={big} onChange={(e) => { setBig(e.target.value); setSmall(''); }} /></label>
                {bg && <><div className="lx-gap"></div><p><b>شنو نسختها اللي تاخذ دقيقتين؟</b></p>
                    <Chips items={tinyList.map((x) => [x, x])} value={sm} onPick={(x) => setSmall(sm === x ? '' : x)} />
                    <div className="lx-gap"></div>
                    <label>أو اكتب نسختك<input type="text" maxLength={80} placeholder="مثال: أقرا سطر واحد" value={tinyList.includes(sm) ? '' : small} onChange={(e) => setSmall(e.target.value)} /></label></>}
                <div role="status">{tinyTxt && <p className="lx-out"><b>انحفظت بخطتك</b>{tinyTxt}</p>}</div>
            </Try>
            <MoreSayings label="ومتى أكبّرها؟"><p className="lx-tale">لما تصير تسويها كل يوم بدون ما تفكر فيها، زيدها شوي. وإذا يوم ثقلت عليك، ارجع لنسخة الدقيقتين. المهم ما تقطعها.</p></MoreSayings>
            <Saying text="«ذلّلوا أنفسكم بترك العادات، وقودوها إلى فعل الطاعات، وحمّلوها أعباء المغارم، وحلّوها بفعل المكارم، وصونوها عن دنس المآثم.»" by="عن الإمام علي (عليه السلام)" src="تصنيف غرر الحكم ودرر الكلم، ح٤٧٩٧">يعني ليّن نفسك وسهّل عليها تنقاد لك بإنك تترك العادات الشينة، وبعدها قودها لفعل الطاعات، وعوّدها تتحمّل تعب العطاء، وزيّنها بالأخلاق الحلوة، واحمها من الذنوب. فترك العادة الشينة هو أول خطوة عشان نفسك تمشي ورا الخير.</Saying>
            <Coming>وفيه أشياء تقدر تقررها مرة وحدة، وبعدها تمشي بروحها.</Coming>
        </Step>
    );

    // ---- 4: قرار واحد
    const autoList = AUTO.filter(([id]) => auto.includes(id)).map((x) => x[1]);
    const autoTxt = autoList.length ? `بضبطها مرة وحدة: ${autoList.join('، ')}.` : '';
    const renderModule4 = () => (
        <Step key="s4" law={3} title="خلها تمشي بروحها" idea="في أشياء تضبطها مرة وحدة، وبعدها تمشي بروحها، مثل كورة تدفعها من فوق نزلة. مثلاً تضبط تحويل التوفير مرة، وكل شهر ينحط المبلغ بروحه." art={<Auto on={autoList.length > 0} />}>
            <Try title="ادفع الكورة">
                <p>شنو اللي تبي تضبطه مرة وتخلص منه؟ اختار 2 بالكثير، عشان تضبطهم صج.</p>
                <div className="lx-chips">{AUTO.map(([id, x]) => { const on = auto.includes(id); return <button key={id} type="button" aria-pressed={on} disabled={!on && autoList.length > 1} onClick={() => setAuto(on ? auto.filter((y) => y !== id) : [...auto, id])}>{x}</button>; })}</div>
                <div role="status">{autoTxt && <p className="lx-out"><b>انحفظت بخطتك</b>{autoTxt}</p>}</div>
            </Try>
            <Coming>سهّلنا العادة الزينة. والعادة الشينة نسوي لها العكس.</Coming>
        </Step>
    );

    // ---- 5: خلها صعبة
    const bh = T(inv.habit), kind = badKind(bh).kind, hardBase = /أشتري|اشتري|أصرف|شوبنق|تسوق/.test(bh) ? BUY : HARD[kind];
    const walls = [...(inv.devices || []), T(inv.own)].filter(Boolean), hard = [...new Set([...hardBase, ...(inv.devices || [])])];
    const hardTxt = bh && walls.length ? `عشان ما ${bh}، راح ${and(walls)}.` : '';
    const saveInv = (v) => { setInv(v); setFriction({ ...friction, bad: and([...v.devices, T(v.own)].filter(Boolean)) }); };
    const renderModule5 = () => (
        <Step key="s5" law={3} title="خلها صعبة" idea="كل ما صارت العادة الشينة أصعب، قل ما تسويها. فخذ اليوم قرار يقفلها عليك باجر، مثل إنك تمسح التطبيق قبل ما يجي وقت الدراسة.">
            <Try title="ابنِ الجدار">
                <label>شنو العادة اللي تبي تتركها؟<input type="text" maxLength={60} placeholder="مثال: أسهر على التلفون" value={inv.habit} onChange={(e) => saveInv({ ...inv, habit: e.target.value, devices: [] })} /></label>
                {bh && bh === myBad && <p className="lx-hint">هذي اللي كتبتها قبل، وتقدر تغيرها.</p>}
                <div className="hd"><Wall n={bh ? walls.length : 0} kind={kind} /></div>
                {bh && <><p><b>شلون تصعبها على نفسك؟</b> كل اختيار يعلّي الجدار.</p>
                    <div className="lx-chips">{hard.map((x) => <button key={x} type="button" aria-pressed={inv.devices.includes(x)} onClick={() => saveInv({ ...inv, devices: inv.devices.includes(x) ? inv.devices.filter((y) => y !== x) : [...inv.devices, x] })}>{x}</button>)}</div>
                    <div className="lx-gap"></div>
                    <label>أو اكتب شي ثاني<input type="text" maxLength={70} placeholder="مثال: أخليها بالسيارة" value={inv.own} onChange={(e) => saveInv({ ...inv, own: e.target.value })} /></label></>}
                <div role="status">{hardTxt && <p className="lx-out"><b>انحفظت بخطتك</b>{hardTxt}</p>}</div>
            </Try>
            <Saying text="«إن الحلال طيّب وما هو بحرام ولكني أكره أن أعوّد نفسي ما لم أعوّدها.»" full="«أُتي أمير المؤمنين (عليه السلام) بخوان فالوذج فوضع بين يديه ونظر إلى صفائه وحسنه، فوجأ بإصبعه فيه حتى بلغ أسفله ثم سلّها ولم يأخذ منه شيئاً وتلمّظ إصبعه، وقال: إن الحلال طيّب وما هو بحرام ولكني أكره أن أعوّد نفسي ما لم أعوّدها، إرفعوه عني، فرفعوه.»" by="الإمام علي (عليه السلام)، عن حبّة العرني" src="المحاسن، للبرقي، ج٢ ص٤٠٩" note="المقصود الملذات الزايدة مثل الحلو الفاخر، مو الأشياء الزينة. العادة اللي تنفعك ابدأ فيها حتى لو ما تعودت عليها.">الفالوذج نوع حلو. الإمام علي (عليه السلام) قال إنه حلال وطيب، بس ما بغى يعوّد نفسه عليه. وذكر السيد حسين نجيب محمد بكتابه "الشفاء في الغذاء" (ص٥٣٣-٥٣٦) إن هالموقف يبين مبدأ تربوي: ما تعوّد نفسك على الملذات الزايدة حتى لو كانت مباحة.</Saying>
            <Coming>الحين نجمع كل اللي كتبته بمكان واحد.</Coming>
        </Step>
    );

    // ---- 6: الخطة
    const PLAN = [
        ['fa-road', 'شلون أسهّلها', easyTxt, 2],
        ['fa-stopwatch', 'نسخة الدقيقتين', tinyTxt, 3],
        ['fa-forward', 'تمشي بروحها', autoTxt, 4],
        ['fa-lock', 'اللي صعّبته', hardTxt, 5],
    ];
    const got = PLAN.filter((p) => p[2]).length;
    const SHOTS = [
        tinyTxt && { k: 'big', t: 'قبل كنت أشوف العادة كبيرة، فأأجلها.', art: <Tiny /> },
        tinyTxt && { k: 'tiny', t: `الحين أبدأ بـ"${sm}".`, art: <Tiny on /> },
        easyTxt && { k: 'easy', t: easyTxt, art: <Clear n={3} /> },
        autoTxt && { k: 'auto', t: 'وفي أشياء ضبطتها مرة وحدة، وتمشي بروحها.', art: <Auto on /> },
        hardTxt && { k: 'hard', t: hardTxt, art: <Wall n={3} kind={kind} /> },
    ].filter(Boolean);
    const renderModule6 = (goTo) => (
        <Step key="s6" law={3} title={got === 4 ? 'خطتك جاهزة' : got ? 'خطتك شبه جاهزة' : 'خطتك تنطرك'} idea={got === 4 ? 'كل القانون الثالث هني، وكله من كلامك.' : got ? `كتبت ${got} من 4. اضغط على الناقص وكمّله.` : 'اضغط على أي وحدة وكمّلها، وكلها ما تاخذ دقايق.'} art={<Plan rows={PLAN} goTo={goTo} />}>
            {SHOTS.length > 1 && <Try title="قصتك: قبل والحين"><DayFilm label="شغّل القصة" shots={[...SHOTS, { k: 'end', t: 'السهل يتكرر، واللي يتكرر يصير عادة.', art: <DayScene habits={[1, 2, 3, 4, 5].map((id) => ({ id, type: '+' }))} now={null} /> }]} /></Try>}
            <Coming>جاوب الاختبار القصير، وبعدها القانون الرابع: شلون تخلي العادة تستانس منها فتكررها.</Coming>
        </Step>
    );

    return <LessonShell page="third-law" badge="القانون الثالث: خلها سهلة" modules={modules} render={(id, goTo) => [null, renderModule1, renderModule2, renderModule3, renderModule4, renderModule5, () => renderModule6(goTo)][id]()} quiz={QUIZ} next={{ href: 'fourth-law.html', label: 'القانون الرابع' }} finishTitle="القانون الثالث" />;
};

createRoot(document.getElementById('root')).render(<App />);
