import React, { useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { makePersist, store, LessonShell } from '../shared.jsx';
import { Step, Try, Saying, Coming, Chips, Plan } from '../step.jsx';
import { Jasim } from '../jasim.jsx';
import { DayScene, DayFilm } from '../law1.jsx';
import { Fit, Level, Climb, Sort } from '../law5.jsx';
import { QUIZ } from './quiz-advanced-tactics.js';

const useP = makePersist('advanced-tactics');
const T = (v) => String(v || '').trim();
const FIT = [['who', 'ويا منو؟', ['بروحي', 'ويا أحد']], ['place', 'وين؟', ['بالبيت', 'برا البيت']], ['time', 'متى؟', ['الصبح', 'العصر', 'بالليل']]];
const LEVEL = {
    easy: ['سهلة وايد', 'سهلة علي', 'إذا ظلت سهلة وايد بتمل منها. زيدها شوي بس.', 'شلون تصعّبها شوي؟', ['أزيدها خمس دقايق', 'أزيدها مرة بالأسبوع']],
    ok: ['مناسبة لي', 'مناسبة لي', 'هذا أحسن مكان. كمل عليها، ولما تصير سهلة وايد زيدها شوي.'],
    hard: ['صعبة وايد', 'صعبة علي', 'إذا ظلت صعبة وايد بتتركها. سهلها شوي عشان تكمل.', 'شلون تسهّلها شوي؟', ['أنقصها للنص', 'أنقصها مرة بالأسبوع', 'أرجع لنسخة الدقيقتين']],
};
// شي واحد يتحسن فيه وهو يسويها. كلهم جواب نفس السؤال: شنو تبي يصير أحسن؟
const FOCUS = [
    [/صلاة الليل|صلاه الليل|قيام الليل|أصلي/, ['أخشع أكثر', 'ما أستعيل']],
    [/قرآن|قران|دعاء|زيارة/, ['أفهم المعنى', 'أقرا على مهلي']],
    [/ستغفر|سبح|سبّح|أذكار/, ['أنتبه للمعنى', 'أقولها على مهلي']],
    [/درس|ذاكر|واجب/, ['أفهم أكثر', 'أقلل أغلاطي']],
    [/قرا|قرأ|كتاب/, ['أفهم أكثر', 'أتذكر اللي قريته']],
    [/تمر|نادي|رياض|حديد|أركض|مشي|أمشي/, ['أضبط الحركة', 'أتنفس صح']],
    [/طبخ|أكل صحي|دايت/, ['آكل على مهلي', 'أنتبه للكمية']],
    [/وفر|أصرف|فلوس/, ['أعرف وين تروح فلوسي', 'أفكر قبل ما أشتري']],
    [/ماي/, ['أشربه على مهلي', 'أوزعه على اليوم']],
    [/أنام|نوم/, ['أهدى قبل النوم', 'أنام بنفس الوقت']],
];

const App = () => {
    const [fit, setFit] = useP('fit', { habit: '', who: '', place: '', time: '' });
    const [level, setLevel] = useP('level', { now: '', next: '' });
    const [focus, setFocus] = useP('focus', '');
    const [review, setReview] = useP('review', { keep: '', change: '', drop: '' });

    // عادته تمشي معاه لآخر درس
    const g = (k) => store.get(k, {}) || {};
    const myHabit = T(g('first-law:intention').action) || T(store.get('index:firstHabit', ''));
    const myBad = T(g('first-law:invert').habit) || T(g('second-law:invert').habit);
    useEffect(() => { if (!T(fit.habit) && myHabit) setFit((v) => ({ ...v, habit: myHabit })); }, []);

    const modules = [
        { id: 1, title: 'اختار اللي يناسبك', icon: 'fa-sliders' },
        { id: 2, title: 'لا سهلة وايد ولا صعبة وايد', icon: 'fa-scale-balanced' },
        { id: 3, title: 'لا تسويها وإنت سرحان', icon: 'fa-eye' },
        { id: 4, title: 'راجع عاداتك', icon: 'fa-clipboard-check' },
        { id: 5, title: 'خطتك جاهزة', icon: 'fa-file-signature' },
    ];

    // ---- 1: يضبطها على راحته
    const h = T(fit.habit), chosen = [fit.who, fit.place, fit.time].map(T).filter(Boolean);
    const fitTxt = h && chosen.length === 3 ? `${h}، ${chosen.join('، ')}.` : '';
    const renderModule1 = () => (
        <Step key="s1" law={5} title="اختار اللي يناسبك" idea="العادة اللي تنفع غيرك يمكن ما تنفعك. فإذا ما ارتحت لعادتك لا تتركها، غيّر وقتها أو مكانها أو منو وياك فيها." art={<Fit who={fit.who} place={fit.place} time={fit.time} />}>
            <Try title="شلون ترتاح تسويها؟">
                <label>شنو عادتك؟<input type="text" maxLength={60} placeholder="مثال: أقرا كل يوم" value={fit.habit} onChange={(e) => setFit({ ...fit, habit: e.target.value })} /></label>
                {myHabit && h === myHabit && <p className="lx-hint">هذي عادتك من الدروس اللي قبل، وتقدر تغيرها.</p>}
                {h && FIT.map(([k, q, list]) => <div key={k} role="group" aria-label={q}><div className="lx-gap"></div><p><b>{q}</b></p><Chips items={list.map((x) => [x, x])} value={fit[k]} onPick={(x) => setFit({ ...fit, [k]: fit[k] === x ? '' : x })} /></div>)}
                <div role="status">{fitTxt && <p className="lx-out"><b>هذا اللي يناسبك</b>{fitTxt} إذا الحين تسويها بشكل ثاني، جربها جذي أسبوع وشوف الفرق.</p>}</div>
            </Try>
            <Coming>عرفت شلون تناسبك. الحين نشوف إذا اهي سهلة وايد ولا صعبة وايد.</Coming>
        </Step>
    );

    // ---- 2: الصعوبة
    const lv = LEVEL[level.now], nx = T(level.next), needNext = lv && lv[3];
    const levelTxt = lv && (needNext ? nx && `عادتي ${lv[1]}، فراح ${nx}.` : `عادتي ${lv[1]}، فبكمل عليها مثل ما هي.`);
    const renderModule2 = () => (
        <Step key="s2" law={5} title="لا سهلة وايد ولا صعبة وايد" idea="إذا عادتك سهلة وايد تمل منها، وإذا صعبة وايد تتركها. أحسن شي تكون أصعب شوي من اللي متعود عليه الحين." art={<Level k={level.now} />}>
            <Try title={h ? `شلون تشوف "${h}" الحين؟` : 'شلون تشوف عادتك الحين؟'}>
                <Chips items={Object.keys(LEVEL).map((k) => [LEVEL[k][0], k])} value={level.now} onPick={(k) => setLevel({ now: level.now === k ? '' : k, next: '' })} />
                <div role="status">{lv && <p className="lx-out">{lv[2]}</p>}</div>
                {needNext && <><div className="lx-gap"></div><p><b>{lv[3]}</b></p>
                    <Chips items={lv[4].map((x) => [x, x])} value={nx} onPick={(x) => setLevel({ ...level, next: nx === x ? '' : x })} />
                    <div className="lx-gap"></div>
                    <label>أو اكتب شي ثاني<input type="text" maxLength={60} placeholder={level.now === 'easy' ? 'مثال: أزيد صفحتين' : 'مثال: أسويها ثلاث أيام بس'} value={lv[4].includes(nx) ? '' : level.next} onChange={(e) => setLevel({ ...level, next: e.target.value })} /></label></>}
                <div role="status">{levelTxt && <p className="lx-out"><b>انحفظت بخطتك</b>{levelTxt}</p>}</div>
            </Try>
            <Coming>ولما تتعود عليها وايد، تصير تسويها وإنت سرحان. شلون تتطور فيها؟</Coming>
        </Step>
    );

    // ---- 3: الانتباه
    const focusList = (FOCUS.find(([re]) => re.test(h)) || [0, ['أسويها على مهلي', 'أتقنها أكثر']])[1];
    // «ما أستعجل» الاسم القديم لنفس الاختيار: اللي حافظه من قبل يطلع له مختار مثل ما هو
    const fc = T(focus) === 'ما أستعجل' && focusList.includes('ما أستعيل') ? 'ما أستعيل' : T(focus);
    const focusTxt = fc ? `المرة الياية بركز على شي واحد: ${fc}.` : '';
    const renderModule3 = () => (
        <Step key="s3" law={5} title="لا تسويها وإنت سرحان" idea="لما تتعود على الشي، تسويه من غير تفكير. هذا يسهل عليك تكمل، بس ما تتحسن إلا إذا انتبهت لشي واحد وحسّنته." art={<Climb on={!!fc} />}>
            <Try title="اختار شي واحد تتحسن فيه">
                <p><b>{h ? `"${h}": شنو تبي يصير فيها أحسن؟` : 'شنو تبي يصير أحسن بعادتك؟'}</b></p>
                <Chips items={focusList.map((x) => [x, x])} value={fc} onPick={(x) => setFocus(fc === x ? '' : x)} />
                <div className="lx-gap"></div>
                <label>أو اكتب شي ثاني<input type="text" maxLength={60} placeholder="مثال: ما أستعيل" value={focusList.includes(fc) ? '' : focus} onChange={(e) => setFocus(e.target.value)} /></label>
                <div role="status">{focusTxt && <p className="lx-out"><b>انحفظت بخطتك</b>{focusTxt} ولما تخلص اسأل نفسك: تحسنت فيه؟</p>}</div>
            </Try>
            <Saying text="«الفضيلة غلبة العادة، وقال: أفضل العبادة غلبة العادة.»" by="عن الإمام علي (عليه السلام)" src="تصنيف غرر الحكم ودرر الكلم، ح٧٤٧٦ وح٣٩٤٧">من الشروح، آية الله السيد هادي المدرسي في مقالته "تدرّب على التحكّم بعاداتك" (بخصوص الشطر الأول من الحكمة فقط): "من الطبيعي أن نترك ما تعودنا عليه من سوء، غير أن الأمر بحاجة إلى تدريب، يقول أمير المؤمنين عليه السلام: 'الفضيلة غلبة العادة'."</Saying>
            <Coming>باقي آخر شي: كل فترة توقف وتراجع عاداتك.</Coming>
        </Step>
    );

    // ---- 4: المراجعة
    const kp = T(review.keep), cg = T(review.change), dr = T(review.drop);
    const mine = (store.get('my-habits:habits', []) || []).map((x) => T(x && x.name)).filter(Boolean), keeps = [...new Set([h, ...mine])].filter(Boolean).slice(0, 4);
    const revTxt = [kp && `بكمل على: ${kp}.`, cg && `بغيّر: ${cg}.`, dr && `بترك: ${dr}.`].filter(Boolean).join(' ');
    const renderModule4 = () => (
        <Step key="s4" law={5} title="راجع عاداتك" idea="اللي يفيدك اليوم ممكن ما يفيدك بعد سنة. فكل فترة اسأل نفسك: شنو أكمل عليه؟ شنو أغير؟ وشنو أترك؟" art={<Sort on={[kp, cg, dr]} />}>
            <Try title="رتبهم بالصناديق">
                <label>شنو تكمل عليه؟<input type="text" maxLength={80} placeholder="مثال: أقرا كل يوم" value={review.keep} onChange={(e) => setReview({ ...review, keep: e.target.value })} /></label>
                {keeps.length > 0 && <Chips items={keeps.map((x) => [x, x])} value={kp} onPick={(x) => setReview({ ...review, keep: kp === x ? '' : x })} />}
                <label className="mt-5">شنو تغيّر؟<input type="text" maxLength={80} placeholder="مثال: وقت التمرين" value={review.change} onChange={(e) => setReview({ ...review, change: e.target.value })} /></label>
                <label className="mt-5">شنو تترك؟<input type="text" maxLength={80} placeholder="مثال: السهر على التلفون" value={review.drop} onChange={(e) => setReview({ ...review, drop: e.target.value })} /></label>
                {myBad && <Chips items={[[myBad, myBad]]} value={dr} onPick={(x) => setReview({ ...review, drop: dr === x ? '' : x })} />}
                <div role="status">{revTxt && <p className="lx-out"><b>انحفظت بخطتك</b>{revTxt}</p>}</div>
                <p className="lx-hint">ارجع لهالخطوة مرة كل كم شهر، وشوف شنو تغير.</p>
            </Try>
            <Saying text="«غَالِبُوا أَنْفُسَكُمْ عَلَى تَرْكِ الْعَادَاتِ تَغْلِبُوهَا، وَجَاهِدُوا أَهْوَاءَكُمْ تَمْلِكُوهَا.»" by="قال أمير المؤمنين الإمام علي (عليه السلام)" src="تصنيف غرر الحكم ودرر الكلم، ح٤٩٣٤">من الشروح، آية الله السيد هادي المدرسي في مقالته "تدرّب على التحكّم بعاداتك" (al-hodaonline.com)، يقول: "غالبوا أنفسكم على ترك العادات تغلبوها، وجاهدوا أهواءكم تملكوها."</Saying>
            <Coming>الحين نجمع كل اللي كتبته بمكان واحد.</Coming>
        </Step>
    );

    // ---- 5: الخطة وختام الدورة
    const PLAN = [
        ['fa-sliders', 'اللي يناسبني', fitTxt, 1],
        ['fa-scale-balanced', 'صعوبتها', levelTxt, 2],
        ['fa-eye', 'اللي بركز عليه', focusTxt, 3],
        ['fa-clipboard-check', 'مراجعتي', revTxt, 4],
    ];
    const got = PLAN.filter((p) => p[2]).length;
    const SHOTS = [
        focusTxt && { k: 'round', t: 'قبل كنت أسويها وأنا سرحان، وأنا بنفس المكان.', art: <Climb /> },
        fitTxt && { k: 'fit', t: fitTxt, art: <Fit who={fit.who} place={fit.place} time={fit.time} /> },
        levelTxt && { k: 'level', t: levelTxt, art: <Level k="ok" /> },
        focusTxt && { k: 'climb', t: focusTxt, art: <Climb on /> },
        revTxt && { k: 'sort', t: revTxt, art: <Sort on={[kp, cg, dr]} /> },
    ].filter(Boolean);
    const renderModule5 = (goTo) => (
        <Step key="s5" law={5} title={got === 4 ? 'خطتك جاهزة' : got ? 'خطتك شبه جاهزة' : 'خطتك تنطرك'} idea={got === 4 ? 'هذا آخر جزء من خطتك، وكله من كلامك.' : got ? `كتبت ${got} من 4. اضغط على الناقص وكمّله.` : 'اضغط على أي وحدة وكمّلها، وما تاخذ منك إلا دقايق.'} art={<Plan rows={PLAN} goTo={goTo} />}>
            {SHOTS.length > 1 && <Try title="قصتك: قبل والحين"><DayFilm label="شغّل القصة" shots={[...SHOTS, { k: 'end', t: 'شوي كل يوم، وتستمر.', art: <DayScene habits={[1, 2, 3, 4, 5].map((id) => ({ id, type: '+' }))} now={null} /> }]} /></Try>}
            <Jasim k="last" />
            <Try title="وصلت آخر الدورة">
                <p>عرفت شلون تبني عادتك، وشلون تترك اللي يضرك، وشلون تستمر. كل خطتك بمكان واحد بصفحة عاداتي، وشهادتك تنفتح هناك لما تخلص كل الدروس.</p>
                <a className="lx-btn lx-go" href="my-habits.html#tab=plan">شوف خطتي كاملة</a>
            </Try>
            <Coming>جاوب الاختبار القصير، وبجذي تخلص الدورة.</Coming>
        </Step>
    );

    return <LessonShell page="advanced-tactics" badge="الختام: شلون تستمر" modules={modules} render={(id, goTo) => [null, renderModule1, renderModule2, renderModule3, renderModule4, () => renderModule5(goTo)][id]()} quiz={QUIZ} next={{ href: 'summary.html', label: 'الملخص' }} finishTitle="آخر درس" />;
};

createRoot(document.getElementById('root')).render(<App />);
