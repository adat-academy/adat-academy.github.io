import React, { useState, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { makePersist, store, LessonShell } from '../shared.jsx';
import { Step, Try, Saying, MoreSayings, Coming, Chips } from '../step.jsx';
import { DayScene, TYPES, WhenScene, StackScene, RoomScene, CUES, HideScene, badKind, DayFilm } from '../law1.jsx';
import { QUIZ } from './quiz-first-law.js';

const useP = makePersist('first-law');
const T = (v) => String(v || '').trim();

const App = () => {
    const [habits, setHabits] = useP('habits', [
        { id: 1, text: 'أشرب قلاص ماي أول ما أقوم', type: '' },
        { id: 2, text: 'أأجل شغلي لآخر دقيقة', type: '' },
        { id: 3, text: 'أفرش أسناني', type: '' },
        { id: 4, text: 'أسهر وأنا وراي دوام', type: '' },
    ]);
    const [newHabit, setNewHabit] = useState('');
    const [pick, setPick] = useState(null);
    const [flash, setFlash] = useState(null);
    const [intention, setIntention] = useP('intention', { action: '', time: '', location: '' });
    const [stacking, setStacking] = useP('stacking', { current: '', newAction: '' });
    const [env, setEnv] = useP('env', { goodCue: '', badCue: '' });
    const [inv, setInv] = useP('invert', { habit: '', cue: '', hide: '' });

    // العادة اللي اختارها بأول صفحة تمشي معاه هني
    const firstHabit = T(store.get('index:firstHabit', ''));
    useEffect(() => {
        if (!firstHabit) return;
        if (!intention.action) setIntention((v) => ({ ...v, action: firstHabit }));
        if (!stacking.current && !stacking.newAction) setStacking((v) => ({ ...v, newAction: firstHabit }));
    }, []);
    const Mine = ({ v }) => (firstHabit && v === firstHabit ? <p className="lx-hint">هذي العادة اللي اخترتها بأول صفحة، وتقدر تغيرها.</p> : null);

    const modules = [
        { id: 1, title: 'لاحظ عاداتك', icon: 'fa-user-secret' },
        { id: 2, title: 'متى؟ ووين؟', icon: 'fa-clock' },
        { id: 3, title: 'نظام اللصقة', icon: 'fa-magnet' },
        { id: 4, title: 'رتّب دارك', icon: 'fa-couch' },
        { id: 5, title: 'اقلب القانون: خلها مخفية', icon: 'fa-eye-slash' },
        { id: 6, title: 'خطتك جاهزة', icon: 'fa-file-signature' },
    ];

    // ---- 1: يقيّم عادة وحدة بكل مرة
    const now = habits.find((h) => h.id === pick) || habits.find((h) => !h.type);
    // نوريه اختياره لحظة، وبعدين نمشي للي بعدها
    const rate = (type) => { if (flash) return; const { id } = now; setFlash(type); setTimeout(() => { setHabits((l) => l.map((h) => (h.id === id ? { ...h, type } : h))); setPick(null); setFlash(null); }, 420); };
    const drop = () => { setHabits(habits.filter((h) => h.id !== now.id)); setPick(null); };
    const add = (e) => { e.preventDefault(); if (!T(newHabit)) return; setHabits([...habits, { id: Date.now(), text: T(newHabit), type: '' }]); setNewHabit(''); };
    const count = (t) => habits.filter((h) => h.type === t).length;
    const left = habits.filter((h) => !h.type).length;
    const good = count('+'), bad = count('-');
    const verdict = !bad ? 'يومك زين. الحين نضيف عليه عادة يديدة.' : bad > good ? 'اللي يضرك أكثر. عادي، أول خطوة إنك عرفته.' : bad === good ? 'اللي ينفعك قد اللي يضرك. وبالدرس نقلل اللي يضرك.' : 'اللي ينفعك أكثر. كمّل عليه، وبالدرس نقلل اللي يضرك.';
    const renderModule1 = () => (
        <Step key="l1" law={1} title="لاحظ عاداتك" idea="نص يومك تسويه بدون ما تحس. فأول خطوة إنك تعرف شنو ينفعك وشنو يضرك."
            art={<DayScene habits={habits} now={now ? now.id : null} />}>
            <Try title={now ? 'هالعادة تنفعك ولا تضرك؟' : habits.length ? 'هذا يومك' : 'شنو تسوي كل يوم؟'}>
                {now ? (
                    <div className="rt" key={now.id}>
                        <p className="rt-t">{now.text}</p>
                        <div className="rt-b" role="group" aria-label={`قيّم: ${now.text}`}>
                            {Object.entries(TYPES).map(([k, [label, c]]) => <button key={k} type="button" aria-pressed={(flash || now.type) === k} style={{ '--k': c }} onClick={() => rate(k)}>{label}</button>)}
                        </div>
                        <p className="rt-f"><span>{left > 10 ? `باقي ${left} عادة` : left > 2 ? `باقي ${left} عادات` : left === 2 ? 'باقي عادتين' : left === 1 ? 'آخر عادة' : 'غيّر تقييمها'}</span><button type="button" aria-label={`امسح ${now.text}`} onClick={drop}>مو من عاداتي، شيلها</button></p>
                    </div>
                ) : (
                    <>
                        <div role="status">{habits.length > 0 && <p className="lx-out"><b>تنفعك {count('+')}، عادية {count('=')}، تضرك {count('-')}</b>{verdict}</p>}</div>
                        <div className="lx-chips rt-l">{habits.map((h) => <button key={h.id} type="button" onClick={() => setPick(h.id)} aria-label={`غيّر تقييم ${h.text}`}><i style={{ background: TYPES[h.type][1] }} aria-hidden="true"></i>{h.text}</button>)}</div>
                        <form onSubmit={add} className="rt-a"><label>ضيف شي من يومك إنت<input type="text" maxLength={50} placeholder="مثال: أشرب قهوتي العصر" value={newHabit} onChange={(e) => setNewHabit(e.target.value)} /></label><button type="submit" className="lx-btn" disabled={!T(newHabit)}>ضيفها</button></form>
                    </>
                )}
            </Try>
            <Saying text="«العادة طبع ثان.»" by="عن الإمام علي (عليه السلام)" src="تصنيف غرر الحكم ودرر الكلم، ح٧٤٧٧"><b>من الشروح، الشيخ صالح الكرباسي: </b>استشهد الشيخ صالح الكرباسي بهذه الحكمة (إلى جانب قول الإمام العسكري عليه السلام: "رياضة الجاهل وردّ المعتاد عن عادته كالمعجز") في جوابه عن سؤال "ما هي الوسيلة الناجعة لترك العادات السيئة والقبيحة؟"، مبيّناً إن ترك العادة يحتاج مجاهدة للنفس.</Saying>
            <Coming>صرت تشوف عاداتك. شلون تدخل عادة يديدة بدون ما تعتمد على المزاج؟</Coming>
        </Step>
    );

    // ---- 2: نية التنفيذ
    const setInt = (k) => (e) => setIntention({ ...intention, [k]: e.target.value });
    const planOk = T(intention.action) && T(intention.time) && T(intention.location);
    const planTxt = `راح ${T(intention.action)} الساعة ${T(intention.time)} في ${T(intention.location)}.`;
    const renderModule2 = () => (
        <Step key="l2" law={1} title="متى؟ ووين؟" idea={<>"باجر ببلش" ما تكفي. إذا حددت الوقت والمكان، صار أسهل تسويها. وهذي اسمها "نية التنفيذ".</>}
            art={<WhenScene time={T(intention.time)} place={T(intention.location)} />}>
            <Try title="كمّل الجملة">
                <label className="lx-line">أنا راح<input type="text" placeholder="أقرا صفحتين" value={intention.action} onChange={setInt('action')} /></label>
                <label className="lx-line">الساعة<input type="text" placeholder="9 بالليل" value={intention.time} onChange={setInt('time')} /></label>
                <label className="lx-line">في<input type="text" placeholder="غرفتي" value={intention.location} onChange={setInt('location')} /></label>
                <Mine v={T(intention.action)} />
                <div role="status">{planOk && <p className="lx-out"><b>انحفظت بخطتك</b>{planTxt}</p>}</div>
            </Try>
            <Saying text="«عوّد نفسك حسن النيّة وجميل المقصد تدرك في مباغيك النجاح.»" by="عن الإمام علي (عليه السلام)" src="تصنيف غرر الحكم ودرر الكلم، ح١٦٠٢">يعني خل النية الزينة والقصد الحلو عادة ثابتة فيك، وإذا سويت جذي بتوصل للنجاح باللي تبيه، لأن النية الزينة تمهّد الطريق للنهاية الزينة.</Saying>
            <Coming>وإذا نسيت الوقت؟ فيه طريقة تلصق العادة اليديدة بشي تسويه كل يوم.</Coming>
        </Step>
    );

    // ---- 3: اللصقة
    const cur = T(stacking.current), nw = T(stacking.newAction);
    const renderModule3 = () => (
        <Step key="l3" law={1} title="نظام اللصقة" idea="ألصق العادة اليديدة بشي تسويه كل يوم أصلاً. تخلص الأول، فتتذكر الثاني."
            art={<StackScene a={cur} b={nw} />}>
            <Try title="ألصقهم ببعض">
                <label className="lx-line">بعد ما<input type="text" placeholder="أفرش أسناني" value={stacking.current} onChange={(e) => setStacking({ ...stacking, current: e.target.value })} /></label>
                <Chips items={['أفرش أسناني', 'أشرب قهوتي', 'أصلي المغرب', 'أرد البيت'].map((x) => [x, x])} value={cur} onPick={(x) => setStacking({ ...stacking, current: cur === x ? '' : x })} />
                <div className="lx-gap"></div>
                <label className="lx-line">راح<input type="text" placeholder="أقرا صفحتين" value={stacking.newAction} onChange={(e) => setStacking({ ...stacking, newAction: e.target.value })} /></label>
                <Mine v={nw} />
                <div role="status">{cur && nw && <p className="lx-out"><b>لصقتهم ببعض</b>بعد ما {cur}، راح {nw}.</p>}</div>
            </Try>
            <MoreSayings label="قصة: شلون عادة تجر عادة؟"><p className="lx-tale">الفيلسوف دينيس ديدرو انهدى روب فخم، فحس إن أغراضه القديمة ما تناسبه. وصار يشتري وحدة ورا الثانية لين غيّر كل شي. واللصقة نفس الفكرة بس للزين: عادة تجر عادة.</p></MoreSayings>
            <Coming>وفيه شي أقوى من إرادتك، وهو المكان اللي إنت قاعد فيه.</Coming>
        </Step>
    );

    // ---- 4: البيئة
    const HINT = [[/قرا|قرأ|كتاب/, 'book'], [/تمر|رياض|نادي|مشي|أمشي|ركض/, 'shoe'], [/صل|قرآن|قران|ستغفر|دعاء/, 'mat'], [/درس|ذاكر|كتب|دفتر/, 'note'], [/ماي|شرب/, 'cup']];
    const habitName = T(intention.action) || firstHabit;
    const best = (HINT.find(([re]) => re.test(habitName)) || [])[1];
    const cues = best ? [...CUES].sort((a, b) => (b[0] === best) - (a[0] === best)) : CUES;
    const cue = (CUES.find((c) => c[1] === T(env.goodCue)) || [''])[0];
    const renderModule4 = () => (
        <Step key="l4" law={1} title="رتّب دارك" idea="بيئتك، يعني المكان اللي حولك، أقوى من إرادتك. فحط شي قدام عينك يذكرك بعادتك."
            art={<RoomScene cue={cue} />}>
            <Try title="شنو بتحط قدام عينك؟">
                <p>{best ? <>عادتك «{habitName}»، فأول اختيار يناسبها.</> : 'اختار، وشوف وين بينحط بالدار.'}</p>
                <Chips items={cues.map((c) => [c[1], c[1]])} value={T(env.goodCue)} onPick={(x) => setEnv({ ...env, goodCue: T(env.goodCue) === x ? '' : x })} />
                <div className="lx-gap"></div>
                <label>أو اكتب شي من عندك<input type="text" maxLength={60} placeholder="مثال: الدوا يم القهوة" value={cue ? '' : env.goodCue} onChange={(e) => setEnv({ ...env, goodCue: e.target.value })} /></label>
                <div role="status">{T(env.goodCue) && <p className="lx-out"><b>جهّزها الليلة: {T(env.goodCue)}</b>وباجر تشوفها قدامك وتتذكر عادتك.</p>}</div>
            </Try>
            <Saying text="«للعادة على كل إنسان سلطان.»" by="عن الإمام علي (عليه السلام)" src="تصنيف غرر الحكم ودرر الكلم، ح٧٤٨٤"><b>من الشروح، آية الله السيد هادي المدرسي: </b>في مقالته "تدرّب على التحكّم بعاداتك": "العادات لها سيطرة كبيرة علينا وان لم نشعر بها، يقول أمير المؤمنين، عليه السلام: 'للعادة على كل إنسان سلطان'."</Saying>
            <Coming>هذا للعادة الزينة. والعادة الشينة؟ نقلب عليها القانون.</Coming>
        </Step>
    );

    // ---- 5: خلها مخفية
    const setBad = (v) => { setInv({ ...inv, habit: v }); setEnv({ ...env, badCue: v }); };
    const bads = habits.filter((h) => h.type === '-').map((h) => T(h.text)).slice(0, 4);
    const shut = !!T(inv.hide); // الكبت يتسكر من كلامه
    const trap = badKind(T(inv.habit));
    const hideTxt = `بدال ما ${T(inv.habit)}، راح ${T(inv.hide).replace(/^ب(شحن|مسح|طفي|حط)/, 'أ$1')}.`;
    const renderModule5 = () => (
        <Step key="l5" law={1} title="خلها مخفية" idea={'العادة الزينة نخليها قدام العين، والعادة الشينة نخش اللي يذكرنا فيها. اللي ما تشوفه ما تشتهيه.'}>
            <Try title="خش اللي يذكرك فيها">
                <label>شنو العادة اللي تبي تتركها؟<input type="text" maxLength={60} placeholder="مثال: آكل حلاو بالليل" value={inv.habit} onChange={(e) => setBad(e.target.value)} /></label>
                {bads.length > 0 && <><p className="lx-hint">هذي اللي قلت إنها تضرك:</p><Chips items={bads.map((x) => [x, x])} value={T(inv.habit)} onPick={(x) => setBad(T(inv.habit) === x ? '' : x)} /></>}
                <div className="hd"><HideScene shut={shut} kind={trap.kind} /></div>
                <label>شنو بتسوي عشان ما تشوفها؟<input type="text" maxLength={60} placeholder="اختار من تحت أو اكتب" value={inv.hide} onChange={(e) => setInv({ ...inv, hide: e.target.value })} /></label>
                <Chips items={trap.ideas.map((x) => [x, x])} value={T(inv.hide)} onPick={(x) => setInv({ ...inv, hide: T(inv.hide) === x ? '' : x })} />
                <div role="status">{T(inv.habit) && T(inv.hide) && <p className="lx-out"><b>انحفظت بخطتك</b>{hideTxt}</p>}</div>
            </Try>
            <MoreSayings label={'حيلة من اليابان: "أشّر وقول"'}><p className="lx-tale">سواقين القطارات باليابان يأشرون على كل إشارة ويقولونها بصوت عالي: "الإشارة خضرا!". يذكر الكاتب إن هالحركة تقلل أخطاءهم لين 85%، لأنها تخليهم ينتبهون للي يسوونه.</p><p className="lx-tale"><b>جربها إنت: </b>قبل العادة الشينة قول بصوت عالي "أنا الحين {T(inv.habit) || 'بآكل حلاو'}، وأدري شنو بخسر".</p></MoreSayings>
            <Coming>الحين نجمع كل اللي كتبته بمكان واحد.</Coming>
        </Step>
    );

    // ---- 6: الخطة
    const PLAN = [
        ['fa-clock', 'متى ووين', planOk && planTxt, 2],
        ['fa-magnet', 'اللصقة', cur && nw && `بعد ما ${cur}، راح ${nw}.`, 3],
        ['fa-eye', 'قدام عيني', T(env.goodCue) && `${T(env.goodCue)}.`, 4],
        ['fa-eye-slash', 'مو قدام عيني', T(inv.habit) && T(inv.hide) && hideTxt, 5],
    ];
    const got = PLAN.filter((p) => p[2]).length;
    const SHOTS = [
        T(env.goodCue) && { k: 'cue', t: `قدام عيني: ${T(env.goodCue)}.`, art: <RoomScene cue={cue} /> },
        cur && nw && { k: 'stack', t: `بعد ما ${cur}، راح ${nw}.`, art: <StackScene a={cur} b={nw} /> },
        planOk && { k: 'when', t: planTxt, art: <WhenScene time={T(intention.time)} place={T(intention.location)} /> },
        T(inv.habit) && T(inv.hide) && { k: 'hide', t: hideTxt, art: <HideScene shut kind={trap.kind} /> },
    ].filter(Boolean);
    const renderModule6 = (goTo) => (
        <Step key="l6" law={1} title={got === 4 ? 'خطتك جاهزة' : got ? 'خطتك شبه جاهزة' : 'خطتك تنطرك'} idea={got === 4 ? 'كل القانون الأول بأربع جمل، وكلها من كلامك.' : got ? `كتبت ${got} من 4. اضغط على الناقص وكمّله.` : 'اضغط على أي وحدة وكمّلها، وكلها ما تاخذ دقايق.'}
            art={<ol className="pl">
                {PLAN.map(([ic, name, v, to], i) => (
                    <li key={name} style={{ '--d': `${i * 0.16}s` }} data-on={v ? '' : undefined}>
                        <button type="button" onClick={() => goTo(to)} aria-label={`${name}: ${v ? `${v} عدّلها` : 'كمّلها'}`}>
                            <span className="pl-i"><i className={`fa-solid ${ic}`} aria-hidden="true"></i></span>
                            <span className="pl-t"><small>{name}</small><b>{v || 'كمّلها'}</b></span>
                            <i className="fa-solid fa-chevron-left text-xs" aria-hidden="true"></i>
                        </button>
                    </li>
                ))}
            </ol>}>
            {SHOTS.length > 1 && <Try title="شوف يومك باجر"><DayFilm shots={[...SHOTS, { k: 'end', t: 'هذا يوم واحد. كرره، وتصير عادة.', art: <DayScene habits={[1, 2, 3, 4, 5].map((id) => ({ id, type: '+' }))} now={null} /> }]} /></Try>}
            <Coming>جاوب الاختبار القصير، وبعدها تنفتح لك صفحة عاداتي وتبدأ تسجل.</Coming>
        </Step>
    );

    return <LessonShell page="first-law" badge="القانون الأول: خلها واضحة" modules={modules} render={(id, goTo) => [null, renderModule1, renderModule2, renderModule3, renderModule4, renderModule5, () => renderModule6(goTo)][id]()} quiz={QUIZ} next={{ href: 'second-law.html', label: 'القانون الثاني' }} finishTitle="القانون الأول" />;
};

createRoot(document.getElementById('root')).render(<App />);
