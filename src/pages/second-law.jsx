import React, { useState, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { makePersist, store, LessonShell } from '../shared.jsx';
import { Step, Try, Saying, MoreSayings, Extra, Coming, Chips, Plan } from '../step.jsx';
import { Jasim } from '../jasim.jsx';
import { DayScene, DayFilm, badKind } from '../law1.jsx';
import { Gift, Blend, Circle, PALS, Lift, Night, Cost, Cozy, Swap } from '../law2.jsx';
import { QUIZ } from './quiz-second-law.js';

const useP = makePersist('second-law');
const T = (v) => String(v || '').trim();
const LOSS = ['فلوسي', 'نومي', 'صحتي', 'وقتي', 'تركيزي', 'مزاجي'];
// شي بسيط يخلي وقت العادة أحلى، حسب العادة نفسها
const NICE = [
    [/صل|قرآن|قران|استغفر|تسبيح|أسبّح|أدعي|دعاء|أذكار/, ['سجادة مريحة', 'عطر أحبه', 'مكان هادي']],
    [/تمر|نادي|رياض|مشي|أمشي|أركض|حديد/, ['ملابس أحبها', 'شي أسمعه', 'غرشة ماي باردة']],
    [/درس|ذاكر|قرا|قرأ|كتاب|أكتب|شغل|أتعلم/, ['كوب شاي أو قهوة', 'مكان مرتب', 'إضاءة مريحة']],
    [/رتب|نظف|طبخ|أغسل|أكوي/, ['شي أسمعه', 'ريحة حلوة', 'ملابس مريحة']],
    [/ماي/, ['قلاص أحبه', 'ماي بارد وليمون']],
];
// ليش يسوي العادة الشينة: [بداية الجملة، بدايل تعطيه نفس الشي]
const NEED = {
    'عشان أرتاح': ['إذا بغيت أرتاح', ['أتمدد ربع ساعة', 'أشرب شاي بهدوء', 'أسبح بماي دافي']],
    'تضييع وقت': ['إذا عندي وقت فاضي', ['أمشي ربع ساعة', 'أقرا صفحتين', 'أرتب شي صغير']],
    'عشان أستانس': ['إذا بغيت أستانس', ['أطلع أتمشى', 'أسوي أكلة أحبها', 'ألعب لعبة ويا أهلي']],
    'عشان أقعد ويا الناس': ['إذا بغيت أقعد ويا الناس', ['أقعد ويا أهلي', 'أتصل على أحد أحبه', 'أعزم أحد على شاي']],
    'لأن ضايق خلقي': ['إذا ضاق خلقي', ['أتوضا وأصلي ركعتين', 'أكلم أحد أرتاح له', 'أطلع أتمشى']],
};
const and = (l) => l.join(' و');

const App = () => {
    const [bundle, setBundle] = useP('bundle', { current: '', need: '', want: '' });
    const [circle, setCircle] = useP('circle', () => (store.get('second-law:friends', []) || []).filter((f) => f && f.checked).map((f) => f.id));
    const [buddy, setBuddy] = useP('buddy', '');
    const [how, setHow] = useP('buddyHow', '');
    const [mindset, setMindset] = useP('mindset', { chore: '', benefit: '' });
    const [inv, setInv] = useP('invert', { habit: '', c1: '', c2: '', c3: '' });
    const [nice, setNice] = useP('nice', '');
    const [swap, setSwap] = useP('swap', { why: '', alt: '' });
    // الاختيارات الجاهزة بروحها، واللي يكتبه بيده بروحه
    const had = [inv.c1, inv.c2, inv.c3].map(T).filter(Boolean);
    const [lossSel, setLossSel] = useState(() => had.filter((c) => LOSS.includes(c)));
    const [own, setOwn] = useState(() => and(had.filter((c) => !LOSS.includes(c))));

    // اللي كتبه بالمقدمة والقانون الأول يمشي معاه هني
    const l1 = store.get('first-law:intention', {}) || {}, s1 = store.get('first-law:stacking', {}) || {}, i1 = store.get('first-law:invert', {}) || {};
    const myHabit = T(l1.action) || T(store.get('index:firstHabit', ''));
    useEffect(() => {
        if (!bundle.need && myHabit) setBundle((v) => ({ ...v, need: myHabit, current: v.current || T(s1.current) }));
        if (!inv.habit && T(i1.habit)) setInv((v) => ({ ...v, habit: T(i1.habit) }));
    }, []);

    const modules = [
        { id: 1, title: 'ليش نتحمس؟', icon: 'fa-gift' },
        { id: 2, title: 'الخلطة', icon: 'fa-blender' },
        { id: 3, title: 'الصاحب ساحب', icon: 'fa-users' },
        { id: 4, title: 'غيّر نظرتك', icon: 'fa-arrows-rotate' },
        { id: 5, title: 'اقلب القانون: خلها منفّرة', icon: 'fa-face-grimace' },
        { id: 6, title: 'خطتك جاهزة', icon: 'fa-file-signature' },
    ];

    const cur = T(bundle.current), need = T(bundle.need), want = T(bundle.want);
    const setB = (k) => (e) => setBundle({ ...bundle, [k]: e.target.value });
    const WANTS = ['أشرب قهوتي', 'أشوف حلقة', 'أقعد ويا أهلي', 'أتمشى برا'].map((x) => [x, x]);
    const pickWant = (x) => setBundle({ ...bundle, want: want === x ? '' : x });

    // ---- 1: الترقب
    const renderModule1 = () => (
        <Step key="s1" law={2} title="ليش نتحمس؟" idea="بمخك مادة اسمها الدوبامين، واهي اللي تعطيك الحماس. وهالحماس ما ينطر لين تاخذ الشي الحلو. يبدأ من قبل، وإنت ناطره. شوفها بهالهدية:" art={<Gift />}>
            <Try title="شنو أكثر شي تتحمس له كل يوم؟">
                <Chips items={WANTS} value={want} onPick={pickWant} />
                <div className="lx-gap"></div>
                <label>أو اكتب شي ثاني تتحمس له<input type="text" maxLength={50} placeholder="مثال: آكل حلاو بعد الغدا" value={WANTS.some((w) => w[0] === want) ? '' : bundle.want} onChange={setB('want')} /></label>
                <div role="status">{want && <p className="lx-out"><b>هذا اللي يحمسك: {want}</b>بالخطوة الياية بنربطه بعادتك، فتتحمس لها بعد.</p>}</div>
            </Try>
            <Coming>عرفنا شنو يحمسك. الحين نربطه بالشي اللي تتكاسل عنه.</Coming>
            <p className="lx-book">هالقانون اسمه بكتاب «العادات&nbsp;الذرية»: اجعلها جذابة.</p>
        </Step>
    );

    // ---- 2: الخلطة
    const mixTxt = `${cur ? `بعد ما ${cur}، ` : ''}راح ${need}، وبعدها ${want}.`;
    const NS = (NICE.find(([re]) => re.test(need)) || [0, ['مكان مرتب', 'ريحة حلوة', 'كوب شاي أو قهوة']])[1];
    const niceTxt = need && T(nice) ? `قبل ما ${need}، بجهّز ${T(nice)}.` : '';
    const renderModule2 = () => (
        <Step key="s2" law={2} title="الخلطة" idea="خل الشي اللي تحبه يصير بعد الشي اللي تتكاسل عنه. فتسوي الأول وإنت متحمس حق الثاني." art={<Blend need={need} want={want} />}>
            <Try title="سو خلطتك">
                <label className="lx-line">بعد ما<input type="text" placeholder="أرد البيت" value={bundle.current} onChange={setB('current')} /></label>
                <label className="lx-line">راح<input type="text" placeholder="أرتب البيت" value={bundle.need} onChange={setB('need')} /></label>
                {myHabit && need === myHabit && <p className="lx-hint">هذي عادتك من الدرس اللي قبل، وتقدر تغيرها.</p>}
                <div className="lx-gap"></div>
                <label className="lx-line">وبعدها<input type="text" placeholder="أشوف حلقة" value={bundle.want} onChange={setB('want')} /></label>
                <Chips items={WANTS} value={want} onPick={pickWant} />
                <div role="status">{need && want && <p className="lx-out"><b>خلطتك جاهزة</b>{mixTxt}</p>}</div>
            </Try>
            {need && <Extra title="شلون تخلي العادة نفسها أحلى؟" done={niceTxt}>
                <p>الخلطة تعطيك شي حلو بعد العادة. وهني تجهّز شي بسيط تحبه يكون وياك وإنت تسويها، فيصير وقتها أحلى.</p>
                <div className="hd"><Cozy nice={T(nice)} /></div>
                <p><b>شنو تجهّز قبل ما {need}؟</b></p>
                <Chips items={NS.map((x) => [x, x])} value={T(nice)} onPick={(x) => setNice(T(nice) === x ? '' : x)} />
                <div className="lx-gap"></div>
                <label>أو اكتب شي ثاني<input type="text" maxLength={40} placeholder="مثال: دفتر أحبه" value={NS.includes(T(nice)) ? '' : nice} onChange={(e) => setNice(e.target.value)} /></label>
                <div role="status">{niceTxt && <p className="lx-out"><b>انحفظت بخطتك</b>{niceTxt}</p>}</div>
            </Extra>}
            <Coming>وفيه شي ثاني يحمسك للعادة، واهو الناس اللي تقعد معاهم.</Coming>
        </Step>
    );

    // ---- 3: الشلة
    const good = PALS.filter((p) => p[2] && circle.includes(p[0])).length, bad = PALS.filter((p) => !p[2] && circle.includes(p[0])).length;
    const toggle = (id) => setCircle(circle.includes(id) ? circle.filter((x) => x !== id) : [...circle, id]);
    const say = good > bad ? 'أغلب اللي حولك يسهلون عليك العادة الزينة.' : bad > good ? 'أغلب اللي حولك يصعبون عليك العادة الزينة. ما يعني تتركهم، بس اقعد أكثر ويا اللي يسوون اللي تبيه.' : 'اللي حولك نص بنص: ناس يسهلون عليك وناس يصعبون عليك. اقعد أكثر ويا اللي يسوون العادة اللي تبيها.';
    const HOW = {
        'نسويها سوا': (b) => `بسويها ويا ${b}.`,
        'نذكّر بعض فيها': (b) => `كل واحد يسويها بروحه، وأنا و${b} نذكّر بعض فيها.`,
        'أسأل عن السر': (b) => `بسأل ${b}: شنو اللي ساعدك تلتزم فيها؟`,
        'نقعد مع بعض أكثر': (b) => `بقعد أكثر ويا ${b}.`,
    };
    const palTxt = T(buddy) && HOW[how] ? HOW[how](T(buddy)) : '';
    const renderModule3 = () => (
        <Step key="s3" law={2} title="الصاحب ساحب" idea="إحنا نقلد اللي نقعد معاهم بدون ما نحس. الشي العادي عندهم يصير عادي عندك." art={<Circle ids={circle} />}>
            <Try title="اللي تقعد معاهم شنو عاداتهم؟">
                <p>أهلك أو ربعك أو زملاءك. اختار اللي ينطبق عليهم، وشوف شلون يتغير لون الشخصية اللي بالنص.</p>
                <div className="lx-chips">{PALS.map(([id, label]) => <button key={id} type="button" aria-pressed={circle.includes(id)} onClick={() => toggle(id)}>{label}</button>)}</div>
                <div role="status">{circle.length > 0 && <p className="lx-out">{say}</p>}</div>
            </Try>
            <Extra title="منو يعينك على عادتك؟" done={palTxt}>
                <label>منو من اللي تعرفهم عنده العادة اللي تبيها؟<input type="text" maxLength={40} placeholder="مثال: أخوي، رفيجي، زميل بالدوام" value={buddy} onChange={(e) => setBuddy(e.target.value)} /></label>
                {T(buddy) && <><p className="lx-hint">شلون تستفيدون من بعض؟ إذا عادتك تسويها بروحك، مثل القراية، يناسبك "نذكّر بعض فيها" أو "أسأل عن السر".</p><Chips items={Object.keys(HOW).map((x) => [x, x])} value={how} onPick={(x) => setHow(how === x ? '' : x)} /></>}
                <div role="status">{palTxt && <p className="lx-out"><b>انحفظت بخطتك</b>{palTxt}</p>}</div>
            </Extra>
            <Saying text={[['«عادة الكرام الجود.»', 'ح٨٤٩٧'], ['«عادة الكرام حسن الصنيعة.»', 'ح٨٧٥١'], ['«سنّة الكرام الوفاء بالعهود.»', 'ح٥٢٨٣']]} by="عن الإمام علي (عليه السلام)" src="تصنيف غرر الحكم ودرر الكلم">يعني الكرماء ينعرفون بعاداتهم: الجود عادتهم، والمعاملة الزينة والفعل الحلو عادتهم، والوفاء بالوعد طبع ثابت فيهم. فالكرم مو موقف واحد، الكرم عادات يومية.</Saying>
            <Coming>وإذا الشي ثقيل عليك ولازم تسويه بروحك؟ غيّر كلمة وحدة.</Coming>
        </Step>
    );

    // ---- 4: النظرة
    const chore = T(mindset.chore).replace(/^لازم\s+/, ''), gain = T(mindset.benefit).replace(/^عندي فرصة\s+/, '');
    const pray = /صلاة الليل|صلاه الليل|قيام الليل/.test(chore);
    const WHY = [
        [/صلاة الليل|صلاه الليل|قيام الليل/, ['أنال شرف المؤمن', 'أناجي الله عز وجل والناس نايمة']],
        [/درس|ذاكر|دراس/, ['أتعلم شي ينفعني', 'أفتح لنفسي باب شغل أحبه']],
        [/تمر|نادي|رياض|مشي|أمشي/, ['أصير أقوى', 'أحافظ على صحتي']],
        [/وفر|أوفر|فلوس|أصرف/, ['أشتري اللي أبيه بدون دين', 'أرتاح آخر الشهر']],
        [/طبخ/, ['آكل أكل صحي وأوفر', 'أجمع أهلي على سفرة وحدة']],
        [/رتب|أنظف|نظف/, ['أقعد بمكان مرتب ومريح', 'أريّح أهلي']],
        [/دوام|شغل/, ['أصرف على نفسي وأهلي', 'أتعلم شي يديد']],
        [/قرا|قرأ|كتاب/, ['أتعلم شي يديد كل يوم', 'أريّح بالي']],
    ];
    const why = (WHY.find(([re]) => re.test(chore)) || [0, ['أصير أحسن من أمس', 'أريّح بالي بعد ما أخلصه']])[1];
    const newTxt = `بدال ما أقول "ثقيل علي ${chore}"، أقول "عندي فرصة ${gain}".`;
    const renderModule4 = () => (
        <Step key="s4" law={2} title="غيّر نظرتك" idea={'إذا قلت "ثقيل علي"، ما تشوف إلا التعب. قول "عندي فرصة"، وتشوف اللي بتكسبه منه.'} art={pray ? <Night on={!!gain} /> : <Lift on={!!(chore && gain)} />}>
            <Try title="شيل الصخرة">
                <label>شنو الشي الزين اللي تحسه ثقيل عليك؟<input type="text" maxLength={50} placeholder="مثال: أدرس حق الامتحان" value={mindset.chore} onChange={(e) => setMindset({ ...mindset, chore: e.target.value })} /></label>
                <Chips items={['أصلي صلاة الليل', 'أدرس', 'أتمرن', 'أطبخ بالبيت', 'أوفر فلوسي'].map((x) => [x, x])} value={T(mindset.chore)} onPick={(x) => setMindset({ chore: T(mindset.chore) === x ? '' : x, benefit: '' })} />
                <label className="mt-5">شنو بتكسب منه؟ كمّل: عندي فرصة...<input type="text" maxLength={60} placeholder="مثال: أتعلم شي ينفعني" value={mindset.benefit} onChange={(e) => setMindset({ ...mindset, benefit: e.target.value })} /></label>
                {chore && <Chips items={why.map((x) => [x, x])} value={T(mindset.benefit)} onPick={(x) => setMindset({ ...mindset, benefit: T(mindset.benefit) === x ? '' : x })} />}
                <div role="status">{chore && gain && <p className="lx-out"><b>قولها قبل ما تبدأ</b>{newTxt}</p>}</div>
            </Try>
            <Saying text="«شَرَفُ المُؤمِنِ صلاتُهُ بالليلِ، وعِزُّ المؤمِنِ كَفُّهُ عن أعراضِ الناسِ.»" by="عن الإمام الصادق (عليه السلام)" src="الكافي، ج٣، ص٤٨٨، ح٩">يعني شرف المؤمن بصلاته بالليل، وعزته إنه ما يتكلم على أعراض الناس. وصلاة الليل مستحبة مو واجبة، يعني فعلاً فرصة.</Saying>
            <Coming>هذا للعادة الزينة. والعادة الشينة نسوي لها العكس.</Coming>
        </Step>
    );

    // ---- 5: خلها منفّرة
    const costs = [...lossSel, T(own)].filter(Boolean);
    const saveLoss = (sel, mine) => { setLossSel(sel); setOwn(mine); const l = [...sel, T(mine)].filter(Boolean); setInv({ ...inv, c1: l[0] || '', c2: l[1] || '', c3: l[2] || '' }); };
    const lose = (x) => (lossSel.includes(x) ? saveLoss(lossSel.filter((c) => c !== x), own) : costs.length < 3 && saveLoss([...lossSel, x], own));
    const bh = T(inv.habit), lossTxt = `كل ما ${bh}، أخسر ${and(costs)}.`;
    const way = NEED[swap.why], alt = T(swap.alt), altTxt = bh && way && alt ? `${way[0]}، راح ${alt} بدال ما ${bh}.` : '';
    const renderModule5 = () => (
        <Step key="s5" law={2} title="خلها منفّرة" idea="منفّرة يعني ما تشتهيها. العادة الشينة تجذبك لأنك تشوف متعتها بس، فإذا شفت اللي تخسره منها تخف رغبتك فيها.">
            <Try title="شوفها على حقيقتها">
                <label>شنو العادة اللي تبي تتركها؟<input type="text" maxLength={60} placeholder="مثال: أطلب مطعم كل يوم" value={inv.habit} onChange={(e) => setInv({ ...inv, habit: e.target.value })} /></label>
                {bh && bh === T(i1.habit) && <p className="lx-hint">هذي اللي كتبتها بالقانون الأول، وتقدر تغيرها.</p>}
                <div className="hd"><Cost kind={badKind(bh).kind} costs={costs} /></div>
                <p><b>شنو تخسر بسببها؟</b> اختار 3 بالكثير.</p>
                <div className="lx-chips">{LOSS.map((x) => <button key={x} type="button" aria-pressed={lossSel.includes(x)} disabled={!lossSel.includes(x) && costs.length > 2} onClick={() => lose(x)}>{x}</button>)}</div>
                {(own || costs.length < 3) && <><div className="lx-gap"></div><label>أو اكتب شي ثاني<input type="text" maxLength={90} placeholder="مثال: وقتي ويا أهلي" value={own} onChange={(e) => saveLoss(lossSel, e.target.value)} /></label></>}
                <div role="status">{bh && costs.length > 0 && <p className="lx-out"><b>تذكرها قبل ما تسويها</b>{lossTxt}</p>}</div>
            </Try>
            {bh && <Extra title="شنو تسوي بدالها؟" done={altTxt}>
                <p>إنت تسوي العادة الشينة لأنها تعطيك شي تبيه. إذا لقيت شي ثاني يعطيك نفسه، يسهل عليك تركها.</p>
                <p><b>ليش تسويها؟</b></p>
                <Chips items={Object.keys(NEED).map((x) => [x, x])} value={swap.why} onPick={(x) => setSwap({ why: swap.why === x ? '' : x, alt: '' })} />
                {way && <><div className="hd"><Swap kind={badKind(bh).kind} on={!!alt} /></div>
                    <p><b>اختار شي يعطيك نفس الشعور</b></p>
                    <Chips items={way[1].map((x) => [x, x])} value={alt} onPick={(x) => setSwap({ ...swap, alt: alt === x ? '' : x })} />
                    <div className="lx-gap"></div>
                    <label>أو اكتب شي ثاني<input type="text" maxLength={50} placeholder="مثال: أزرع بالحوش" value={way[1].includes(alt) ? '' : swap.alt} onChange={(e) => setSwap({ ...swap, alt: e.target.value })} /></label></>}
                <div role="status">{altTxt && <p className="lx-out"><b>انحفظت بخطتك</b>{altTxt}</p>}</div>
            </Extra>}
            <MoreSayings label="وإذا اللي حولك يسوونها؟"><p className="lx-tale">مثل ما اللي حولك يشجعونك على العادة الزينة، يقدرون يجرونك للشينة. إذا كلكم تسوونها سوا، غيّر الشي اللي تسوونه أو المكان. مثلاً بدال المطعم كل يوم، مرة تمشون ومرة تطبخون.</p></MoreSayings>
            <Coming>الحين نجمع كل اللي كتبته بمكان واحد.</Coming>
        </Step>
    );

    // ---- 6: الخطة
    const PLAN = [
        ['fa-blender', 'خلطتي', need && want && [mixTxt, niceTxt].filter(Boolean).join(' '), 2],
        ['fa-users', 'اللي وياي', palTxt, 3],
        ['fa-arrows-rotate', 'نظرتي', chore && gain && newTxt, 4],
        ['fa-face-grimace', 'اللي بتركه', bh && costs.length > 0 && [lossTxt, altTxt].filter(Boolean).join(' '), 5],
    ];
    const got = PLAN.filter((p) => p[2]).length;
    const SHOTS = [
        chore && gain && { k: 'rock', t: `قبل كنت أقول: "ثقيل علي ${chore}".`, art: pray ? <Night /> : <Lift /> },
        chore && gain && { k: 'lift', t: `الحين أقول: "عندي فرصة ${gain}".`, art: pray ? <Night on /> : <Lift on /> },
        need && want && { k: 'mix', t: mixTxt, art: <Blend need={need} want={want} /> },
        palTxt && { k: 'pal', t: palTxt, art: <Circle ids={[1, 6]} /> },
        bh && costs.length > 0 && { k: 'cost', t: lossTxt, art: <Cost kind={badKind(bh).kind} costs={costs} /> },
        altTxt && { k: 'swap', t: altTxt, art: <Swap kind={badKind(bh).kind} on /> },
    ].filter(Boolean);
    const renderModule6 = (goTo) => (
        <Step key="s6" law={2} title={got === 4 ? 'خطتك جاهزة' : got ? 'خطتك شبه جاهزة' : 'خطتك تنطرك'} idea={got === 4 ? 'كل القانون الثاني هني، وكله من كلامك.' : got ? `كتبت ${got} من 4. اضغط على الناقص وكمّله.` : 'اضغط على أي وحدة وكمّلها، وما تاخذ منك إلا دقايق.'} art={<Plan rows={PLAN} goTo={goTo} />}>
            {SHOTS.length > 1 && <Try title="قصتك: قبل والحين"><DayFilm label="شغّل القصة" shots={[...SHOTS, { k: 'end', t: 'العادة اللي تتحمس لها أسهل من اللي تغصب نفسك عليها.', art: <DayScene habits={[1, 2, 3, 4, 5].map((id) => ({ id, type: '+' }))} now={null} /> }]} /></Try>}
            <Jasim k="second" />
            <Coming>جاوب الاختبار القصير، وبعدها القانون الثالث: شلون تخلي العادة سهلة.</Coming>
        </Step>
    );

    return <LessonShell page="second-law" badge="القانون الثاني: خلها مشوّقة" modules={modules} render={(id, goTo) => [null, renderModule1, renderModule2, renderModule3, renderModule4, renderModule5, () => renderModule6(goTo)][id]()} quiz={QUIZ} next={{ href: 'third-law.html', label: 'القانون الثالث' }} finishTitle="القانون الثاني" />;
};

createRoot(document.getElementById('root')).render(<App />);
