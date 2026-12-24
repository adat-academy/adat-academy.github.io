import React, { useState, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { makePersist, store, LessonShell } from '../shared.jsx';
import { Step, Try, Saying, MoreSayings, Coming, Chips, Plan } from '../step.jsx';
import { DayScene, DayFilm, badKind } from '../law1.jsx';
import { Reward, Miss, Follow, Bill } from '../law4.jsx';
import { QUIZ } from './quiz-fourth-law.js';

const useP = makePersist('fourth-law');
const T = (v) => String(v || '').trim();
const unit = (n, w) => (n === 1 ? `${w[0]} وحدة` : n === 2 ? w[1] : `${n.toLocaleString('en-US')} ${n % 100 >= 3 && n % 100 <= 10 ? w[2] : w[0]}`);
const num = (v, max) => Math.max(0, Math.min(max, Number(v) || 0));
// مكافآت صغيرة حسب العادة، وما تخربها عليه
const GIFTS = [
    [/صل|قرآن|قران|دعاء|زيارة|ستغفر|سبح|سبّح|أذكار/, ['أقعد دقيقة بهدوء', 'أشرب شاي وأرتاح', 'أقعد ويا أهلي']],
    [/تمر|نادي|رياض|مشي|أركض|حديد/, ['آخذ شاور وأرتاح', 'أشوف حلقة', 'أكلم أحد أحبه']],
    [/تلفون|سوشال|نام|نوم/, ['أشرب شي دافي', 'أقرا صفحتين', 'أقعد ويا أهلي']],
    [/درس|ذاكر|واجب|قرا|قرأ|كتاب|شغل/, ['أشوف حلقة', 'أتمشى شوي', 'أشرب شي أحبه']],
    [/طبخ|أكل صحي|دايت/, ['آكل ويا أهلي', 'أشوف حلقة', 'أقعد بمكان أحبه']],
    [/رتب|نظف|أغسل/, ['أشرب قهوة بالمكان المرتب', 'أولّع بخور', 'أشوف حلقة']],
    [/وفر|أصرف|فلوس/, ['أشوف المبلغ شلون يكبر', 'أشرب قهوتي بالبيت', 'أطلع أتمشى']],
];
const CHOICES = [
    ['back', 'أسويها اليوم، لو دقيقتين', 'هذا الصح', 'رجعت على طول، ويوم واحد ما خرب عليك شي.'],
    ['wait', 'أنطر أول الأسبوع وأبدأ من يديد', 'مو أحسن شي', 'اليوم صار أسبوع، والرجعة صارت أصعب.'],
    ['double', 'أعوضها وأسوي الضعف', 'مو أحسن شي', 'ثقّلتها على نفسك، وممكن باجر تتهرب منها. ارجع لها عادي.'],
];
const WHEN = ['كل يوم', 'آخر كل أسبوع', 'أول كل شهر'].map((x) => [x, x]);

const App = () => {
    const [reward, setReward] = useP('reward', { habit: '', gift: '' });
    const [recovery, setRecovery] = useP('recovery', '');
    const [small, setSmall] = useP('comeback', () => T(store.get('third-law:smallGoal', '')).replace(/^راح\s+/, '').replace(/\.$/, ''));
    const [contract, setContract] = useP('contract', { habit: '', partner: '', when: '' }); // تقراها صفحة "خطتي"
    const [inv, setInv] = useP('invert', { habit: '', kd: '', mins: '', times: '' });
    const [copied, setCopied] = useState(false);

    // عادته واللي اختاره قبل يمشي معاه هني
    const g = (k) => store.get(k, {}) || {};
    const myHabit = T(g('first-law:intention').action) || T(store.get('index:firstHabit', ''));
    const myBad = T(g('first-law:invert').habit) || T(g('second-law:invert').habit);
    const want = T(g('second-law:bundle').want);
    useEffect(() => {
        if (!T(reward.habit) && myHabit) setReward((v) => ({ ...v, habit: myHabit }));
        if (!T(contract.partner) && T(store.get('second-law:buddy', ''))) setContract((v) => ({ ...v, partner: T(store.get('second-law:buddy', '')) }));
        if (!T(inv.habit) && myBad) setInv((v) => ({ ...v, habit: myBad }));
    }, []);

    const modules = [
        { id: 1, title: 'كافئ نفسك على طول', icon: 'fa-gift' },
        { id: 2, title: 'لا تفوتها مرتين', icon: 'fa-rotate-left' },
        { id: 3, title: 'منو يتابع معاك؟', icon: 'fa-user-group' },
        { id: 4, title: 'اقلب القانون: احسب خسارتها', icon: 'fa-receipt' },
        { id: 5, title: 'خطتك جاهزة', icon: 'fa-file-signature' },
    ];

    // ---- 1: المكافأة
    const h = T(reward.habit), gift = T(reward.gift);
    const gifts = [...new Set([want, ...(GIFTS.find(([re]) => re.test(h)) || [0, ['أشرب شي أحبه', 'أتمشى شوي', 'أقعد ويا أهلي']])[1]].filter(Boolean))].slice(0, 4);
    const giftTxt = h && gift ? `بعد ما ${h.replace(/\s*(كل يوم|يومياً)$/, '')}، على طول ${gift}.` : '';
    const renderModule1 = () => (
        <Step key="s1" law={4} title="كافئ نفسك على طول" idea="مخك يكرر الشي اللي يستانس منه الحين. والعادة الزينة تعبها الحين وفايدتها بعدين. فخذ بعدها مكافأة صغيرة على طول، عشان تحب ترجع لها." art={<Reward on={!!giftTxt} />}>
            <Try title="اختار مكافأتك">
                <label>شنو عادتك؟<input type="text" maxLength={60} placeholder="مثال: أقرا كل يوم" value={reward.habit} onChange={(e) => setReward({ ...reward, habit: e.target.value })} /></label>
                {myHabit && h === myHabit && <p className="lx-hint">هذي عادتك من الدروس اللي قبل، وتقدر تغيرها.</p>}
                {h && <><div className="lx-gap"></div><p><b>شنو تسوي بعدها على طول؟</b> خلها شي بسيط تحبه، وما يخرب عليك عادتك.</p>
                    <Chips items={gifts.map((x) => [x, x])} value={gift} onPick={(x) => setReward({ ...reward, gift: gift === x ? '' : x })} />
                    <div className="lx-gap"></div>
                    <label>أو اكتب مكافأتك<input type="text" maxLength={50} placeholder="مثال: أشرب كوب شاي" value={gifts.includes(gift) ? '' : reward.gift} onChange={(e) => setReward({ ...reward, gift: e.target.value })} /></label></>}
                <div role="status">{giftTxt && <p className="lx-out"><b>انحفظت بخطتك</b>{giftTxt}</p>}</div>
            </Try>
            <Saying text="«وعوّد نفسك التصبّر على المكروه، ونِعمَ الخُلُق التصبّر في الحق.»" by="من وصايا أمير المؤمنين الإمام علي (عليه السلام) لابنه الحسن (عليه السلام)" src="نهج البلاغة، الكتاب ٣١">يعني عوّد نفسك تصبر على الشي اللي ما تحبه وتتعب فيه، لأن الصبر بطريق الحق من أحلى الأخلاق. والتصبّر هنا إنك تمسك نفسك وما تنهار ولا تتحلطم لما يصير شي ما يعجبك.</Saying>
            <Coming>وإذا يوم من الأيام ما سويتها؟ عادي، بس في قاعدة وحدة لازم تعرفها.</Coming>
        </Step>
    );

    // ---- 2: لا تفوتها مرتين
    const pick = CHOICES.find((c) => c[0] === (recovery === 'good' ? 'back' : recovery === 'bad' ? 'wait' : recovery)), sm = T(small);
    const backTxt = sm ? `إذا طافني يوم، اليوم اللي بعده أرجع بـ"${sm}".` : '';
    const renderModule2 = () => (
        <Step key="s2" law={4} title="لا تفوتها مرتين" idea="عادي يطوفك يوم، كلنا يصير لنا جذي. المهم ترجع اليوم اللي بعده، لأن مرتين ورا بعض تبدي معاهم عادة شينة." art={<Miss s={pick && pick[0]} />}>
            <Try title="أمس ما سويت عادتك">
                <p>شنو تسوي اليوم؟ اختار وشوف شنو يصير.</p>
                <Chips items={CHOICES.map((c) => [c[1], c[0]])} value={pick && pick[0]} onPick={(v) => setRecovery(v)} />
                <div role="status">{pick && <p className="lx-out"><b>{pick[2]}</b>{pick[3]}</p>}</div>
                <div className="lx-gap"></div>
                <label>إذا طافك يوم، بشنو ترجع؟<input type="text" maxLength={60} placeholder="مثال: أقرا صفحة وحدة" value={small} onChange={(e) => setSmall(e.target.value)} /></label>
                <p className="lx-hint">خلها أصغر نسخة من عادتك، عشان تكون الرجعة سهلة.</p>
                <div role="status">{backTxt && <p className="lx-out"><b>انحفظت بخطتك</b>{backTxt}</p>}</div>
            </Try>
            <Saying text="«عوّد نفسك السماح وتجنّب الإلحاح يلزمك الصلاح.»" by="عن الإمام علي (عليه السلام)" src="تصنيف غرر الحكم ودرر الكلم، ح١٠١٨٤">يعني عوّد نفسك تكون سهل ومتسامح وتعدّي، وابتعد عن اللحّة والإصرار على الطلب، وإذا سويت جذي الصلاح بيلزمك ويصير جزء منك.</Saying>
            <Coming>والرجعة أسهل إذا في أحد يسألك عن عادتك.</Coming>
        </Step>
    );

    // ---- 3: المتابعة، بدون فلوس ولا عقاب
    const who = T(contract.partner), when = T(contract.when), whoTxt = who && when ? `أتابع عادتي ويا ${who} ${when}.` : '';
    const msg = `السلام عليكم، بديت بعادة يديدة${h ? `: ${h}` : ''}. ممكن تسألني عنها ${when || 'آخر كل أسبوع'}؟ عشان ألتزم فيها أكثر.`;
    const saveWho = (v) => setContract({ ...contract, habit: h, ...v });
    const copy = async () => {
        try { await navigator.clipboard.writeText(msg); }
        catch (e) { const t = document.createElement('textarea'); t.value = msg; document.body.appendChild(t); t.select(); document.execCommand('copy'); t.remove(); }
        setCopied(true); setTimeout(() => setCopied(false), 2500);
    };
    const renderModule3 = () => (
        <Step key="s3" law={4} title="منو يتابع معاك؟" idea="إذا في واحد تثق فيه يدري بعادتك ويسألك عنها، يسهل عليك تلتزم. ما يبيلها عقاب، سؤال واحد منه يكفي." art={<Follow on={!!whoTxt} />}>
            <Try title="اختار اللي يتابع معاك">
                <label>منو الشخص؟<input type="text" maxLength={40} placeholder="مثال: أخوي، رفيجي، زميل بالدوام" value={contract.partner} onChange={(e) => saveWho({ partner: e.target.value })} /></label>
                {who && who === T(store.get('second-law:buddy', '')) && <p className="lx-hint">هذا اللي كتبته بالقانون الثاني، وتقدر تغيره.</p>}
                {who && <><div className="lx-gap"></div><p><b>متى يسألك؟</b></p><Chips items={WHEN} value={when} onPick={(x) => saveWho({ when: when === x ? '' : x })} /></>}
                <div role="status">{whoTxt && <p className="lx-out"><b>انحفظت بخطتك</b>{whoTxt}</p>}</div>
                {whoTxt && <><div className="lx-gap"></div><p><b>رسالة جاهزة، بس دزها:</b></p><p className="fo-msg">{msg}</p><a className="lx-btn lx-go" href={`https://wa.me/?text=${encodeURIComponent(msg)}`} target="_blank" rel="noopener noreferrer"><i className="fa-brands fa-whatsapp fo-wa" aria-hidden="true"></i>دزها بالواتساب</a><button type="button" className="lx-btn lx-alt" onClick={copy}>{copied ? 'انتسخت' : 'انسخ الرسالة'}</button></>}
            </Try>
            <Coming>هذا كله للعادة الزينة. والعادة الشينة نبين لك شكثر تخسر منها.</Coming>
        </Step>
    );

    // ---- 4: فاتورة العادة الشينة
    const bh = T(inv.habit), times = num(inv.times, 100), kd = Math.round(num(inv.kd, 5000) * times * 52), hrs = Math.round((num(inv.mins, 1440) * times * 52) / 60);
    const loss = [kd > 0 && `${kd.toLocaleString('en-US')} دينار`, hrs > 0 && unit(hrs, ['ساعة', 'ساعتين', 'ساعات'])].filter(Boolean);
    const lossTxt = bh && loss.length ? `إذا ظليت ${bh}، بخسر بالسنة ${loss.join(' و')}.` : '';
    const setI = (k) => (e) => setInv({ ...inv, [k]: e.target.value });
    const renderModule4 = () => (
        <Step key="s4" law={4} title="احسب خسارتها" idea="العادة الشينة تستانس منها الحين، وضررها يبين بعدين. فاحسبه الحين، عشان تشوف الخسارة قبل ما تسويها.">
            <Try title="طلّع الفاتورة">
                <label>شنو العادة اللي تبي تتركها؟<input type="text" maxLength={60} placeholder="مثال: أطلب مطعم كل يوم" value={inv.habit} onChange={setI('habit')} /></label>
                {bh && bh === myBad && <p className="lx-hint">هذي اللي كتبتها قبل، وتقدر تغيرها.</p>}
                <div className="hd"><Bill kind={badKind(bh).kind} kd={bh ? kd : 0} hrs={bh ? hrs : 0} /></div>
                {bh && <div className="bi-f">
                    <label>كم مرة بالأسبوع؟<input type="number" inputMode="numeric" min="0" max="100" placeholder="5" value={inv.times} onChange={setI('times')} /></label>
                    <label>كم دقيقة تاخذ كل مرة؟<input type="number" inputMode="numeric" min="0" max="1440" placeholder="30" value={inv.mins} onChange={setI('mins')} /></label>
                    <label>كم دينار كل مرة؟<input type="number" inputMode="decimal" min="0" step="0.25" placeholder="0" value={inv.kd} onChange={setI('kd')} /></label>
                    <p className="lx-hint">إذا ما تكلفك فلوس، خل الدينار فاضي.</p>
                </div>}
                <div role="status">{lossTxt && <p className="lx-out"><b>انحفظت بخطتك</b>{lossTxt}{hrs >= 60 ? ` يعني حوالي ${unit(Math.round(hrs / 24), ['يوم', 'يومين', 'أيام'])} من عمرك.` : ''}</p>}</div>
            </Try>
            <Coming>الحين نجمع كل اللي كتبته بمكان واحد.</Coming>
        </Step>
    );

    // ---- 5: الخطة، وبعدها صفحة عاداتي
    const PLAN = [
        ['fa-gift', 'مكافأتي', giftTxt, 1],
        ['fa-rotate-left', 'إذا طافني يوم', backTxt, 2],
        ['fa-user-group', 'اللي يتابع معاي', whoTxt, 3],
        ['fa-receipt', 'خسارة العادة الشينة', lossTxt, 4],
    ];
    const got = PLAN.filter((p) => p[2]).length;
    const SHOTS = [
        giftTxt && { k: 'far', t: 'قبل كنت أتعب، وأقول وين الفايدة؟', art: <Reward /> },
        giftTxt && { k: 'gift', t: giftTxt, art: <Reward on /> },
        backTxt && { k: 'back', t: backTxt, art: <Miss s="back" /> },
        whoTxt && { k: 'who', t: whoTxt, art: <Follow on /> },
        lossTxt && { k: 'bill', t: lossTxt, art: <Bill kind={badKind(bh).kind} kd={kd} hrs={hrs} /> },
    ].filter(Boolean);
    const mine = store.get('my-habits:habits', []) || [], has = mine.some((x) => x && T(x.name) === h), canAdd = h && !has && mine.length < 5;
    const renderModule5 = (goTo) => (
        <Step key="s5" law={4} title={got === 4 ? 'خطتك جاهزة' : got ? 'خطتك شبه جاهزة' : 'خطتك تنطرك'} idea={got === 4 ? 'كل القانون الرابع هني، وكله من كلامك.' : got ? `كتبت ${got} من 4. اضغط على الناقص وكمّله.` : 'اضغط على أي وحدة وكمّلها، وكلها ما تاخذ دقايق.'} art={<Plan rows={PLAN} goTo={goTo} />}>
            {SHOTS.length > 1 && <Try title="قصتك: قبل والحين"><DayFilm label="شغّل القصة" shots={[...SHOTS, { k: 'end', t: 'العادة اللي تستانس منها ترجع لها بروحك.', art: <DayScene habits={[1, 2, 3, 4, 5].map((id) => ({ id, type: '+' }))} now={null} /> }]} /></Try>}
            <Try title="كمّل بصفحة عاداتي">
                <p>كل يوم تسوي عادتك، حط عليها علامة صح هناك. شوفة تقدمك بعينك مكافأة بروحها.</p>
                <a className="lx-btn lx-go" href={`my-habits.html#tab=today${canAdd ? '&add' : ''}`} onClick={() => canAdd && store.set('my-habits:add', h, true)}>{canAdd ? `ضيف "${h}" بعاداتي` : 'روح لعاداتي'}</a>
            </Try>
            <MoreSayings label="قصة مشابك الورق"><p className="lx-tale">يذكر الكاتب موظف مبيعات اسمه ترنت ديرسميد، حط قدامه علبتين، وحدة فيها 120 مشبك ورق والثانية فاضية. كل ما يسوي اتصال ينقل مشبك، لين يخلصون. شوفة المشابك وهي تنتقل خلته يكمل كل يوم. وعلامة الصح بعاداتي نفس الفكرة.</p></MoreSayings>
            <Saying text="«أصعب السياسات نقل العادات.»" by="عن الإمام علي (عليه السلام)" src="تصنيف غرر الحكم ودرر الكلم، ح٧٤٧٩">يعني أصعب شي تديره هو إنك تنقل عادة أو تغيّرها، لأن العادة إذا ثبتت صارت مثل الطبع. عشان جذي تغييرها يبيله صبر وجهاد وتدرّج، واللي ينجح فيه سوّى أصعب شي.</Saying>
            <Coming>خلصت القوانين الأربعة. جاوب الاختبار القصير، وبعدها آخر درس: شلون تستمر.</Coming>
        </Step>
    );

    return <LessonShell page="fourth-law" badge="القانون الرابع: خلها ممتعة" modules={modules} render={(id, goTo) => [null, renderModule1, renderModule2, renderModule3, renderModule4, () => renderModule5(goTo)][id]()} quiz={QUIZ} next={{ href: 'advanced-tactics.html', label: 'شلون تستمر' }} finishTitle="القانون الرابع" />;
};

createRoot(document.getElementById('root')).render(<App />);
