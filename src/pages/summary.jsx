import React, { useState, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { atTime, makePersist, store, seen, ShareCard } from '../shared.jsx';
import { Step, Try, Saying } from '../step.jsx';
import { CUES, RoomScene, HideScene, DayScene, DayFilm, badKind } from '../law1.jsx';
import { Blend, Cost } from '../law2.jsx';
import { Tiny, Wall } from '../law3.jsx';
import { Reward, Miss, Bill } from '../law4.jsx';
import { Level } from '../law5.jsx';
import { JasimAll } from '../jasim.jsx';

const useP = makePersist('summary');
const T = (v) => String(v || '').trim();
const O = (k) => store.get(k, {}) || {};
const V = (k) => { const v = store.get(k, ''); return typeof v === 'string' ? T(v) : ''; };

const quotes = [
                { text: "لا ترتقي لمستوى أهدافك، بل تسقط لمستوى أنظمتك.", desc: "الهدف يعطيك اتجاه، بس النظام اهو اللي يمشيك. الفايز والخسران ثنينهم عندهم نفس الهدف، الفرق بالروتين اليومي!" },
                { text: "النجاح نتاج عادات يومية، لا تحوّلات تحدث مرة واحدة في العمر.", desc: "لا تنطر اللحظة المثالية. النجاح الحقيقي عبارة عن أفعال مكررة ومملة تسويها كل يوم بتركيز." },
                { text: "كل فعل تقوم به هو تصويت للشخص الذي ترغب في أن تصبحه.", desc: "السر إنك تغير نظرتك لنفسك. لا تقول \"بحاول أقرا\"، قول \"أنا قارئ\". كل مرة تفتح كتاب، تثبت لنفسك هالشي." },
                { text: "البيئة هي اليد الخفية التي تشكل السلوك البشري.", desc: "الإرادة تخلص وتتعب. رتّب دارك: خل الزين جدام عينك، وخش الشين أو امسحه من تلفونك." },
                { text: "العادات هي الفائدة المركبة لتطوير الذات.", desc: "إذا تحسّنت 1% كل يوم، تصير أحسن بـ 37 مرة بعد سنة! التغيير الصغير يتجمع ويبين مرة وحدة." },
                { text: "المحترفون يلتزمون بالجدول، والهواة يسمحون للحياة باعتراض طريقهم.", desc: "المزاج يوم فوق ويوم تحت. المحترف يسوي اللي عليه حتى لو ماله خلق، ولو ينجز دقيقتين بس!" },
                { text: "يجب أن تهتم بمسارك الحالي أكثر من اهتمامك بنتيجتك الحالية.", desc: "مو مهم وين إنت الحين، المهم وين رايح. عادة صغيرة زينة اليوم، تصير بعد سنين نتيجة كبيرة، حتى لو الحين ما تحس بفرق." },
                { text: "أنجح طريقة لتغيير عاداتك هي أن تركّز على من تريد أن تصبح، لا على ما تريد أن تحققه.", desc: "بدال ما تركز على الهدف بس، اسأل نفسك: أي شخص يسوي هالعادة؟ وحاول تصير هالشخص. هذا أقوى من أي هدف." },
                { text: "الوقت يُكبّر الفارق بين النجاح والفشل، ويضاعف كل ما تغذّيه به.", desc: "العادة الزينة والشينة ثنينهم يكبرون مع الوقت. فالوقت يا معاك يا عليك، على حسب عاداتك." },
                { text: "الأهداف جيدة لتحديد الاتجاه، لكن الأنظمة هي الأفضل لتحقيق التقدم.", desc: "الهدف يقولك وين تبي توصل، بس النظام اهو اللي يمشيك يوم بيوم. بدون نظام، الهدف يظل حلم." }
            ];
const hadithGems = [
                { text: "تخيّر لنفسك من كل خلق أحسنه فإن الخير عادة، وتجنّب من كل خلق أسوأه وجاهد نفسك على تجنّبه فإن الشرّ لَجاجة.", speaker: "عن الإمام علي (عليه السلام)", source: "تصنيف غرر الحكم ودرر الكلم، ح٥٣٥٢ وح٤٩١٢", meaning: "يعني اختار لنفسك أحلى الأخلاق، لأن الخير إذا تكرر صار عادة سهلة عليك. وجاهد نفسك عشان تبتعد عن أشين الأخلاق، لأن الشر لَجاجة: يعني عناد وإصرار، كل ما مشيت معاه تمادى فيك أكثر." },
                { text: "عوّد نفسك فعل المكارم، وتحمّل أعباء المغارم تشرف نفسك وتعمر آخرتك، ويكثر حامدوك.", speaker: "عن الإمام علي (عليه السلام)", source: "تصنيف غرر الحكم ودرر الكلم، ح٤٦١٨", meaning: "يعني عوّد نفسك على الأفعال الكريمة وتحمّل تكاليفها وتعبها، لأن هذا يرفع قدرك، ويعمّر آخرتك، ويكثّر اللي يمدحونك." },
                { text: "خير الحلم التحلّم.", speaker: "عن الإمام علي (عليه السلام)", source: "تصنيف غرر الحكم ودرر الكلم، ح٦٤٣٤", meaning: "يعني أحسن الحلم (طولة البال) اهو اللي تغصّب نفسك عليه وتتدرب عليه لين يصير عادة وطبع فيك؛ فالحلم ينكسب بالتعوّد، مو بس شي ينولد مع الإنسان." },
                { text: "عوّد لسانك لين الكلام، وبذل السلام، يكثر محبّوك ويقلّ مبغضوك.", speaker: "عن الإمام علي (عليه السلام)", source: "تصنيف غرر الحكم ودرر الكلم، ح٩٩٤٦", meaning: "يعني عوّد لسانك على الكلام الطيب وإنك تسلّم على اللي تشوفه، والنتيجة إن اللي يحبونك يكثرون واللي يكرهونك يقلّون، لأن الكلمة الحلوة تجيب القلوب والشينة تنفّرها." },
                { text: "عوّد أذنك حسن الاستماع، ولا تُصغِ إلى ما لا يزيد في صلاحك استماعه، فإن ذلك يُصدئ القلوب ويوجب المذام.", speaker: "عن الإمام علي (عليه السلام)", source: "تصنيف غرر الحكم ودرر الكلم، ح٤٢١١", meaning: "يعني عوّد أذنك تسمع زين وتنصت للي يكلمك، ولا تشغل سمعك باللي ما ينفعك، لأن سماع اللي ما يصلحك يصدّي القلب ويجيب لك الذم." },
                { text: "عوّد لسانك حسن الكلام تأمن الملام.", speaker: "عن الإمام علي (عليه السلام)", source: "تصنيف غرر الحكم ودرر الكلم، ح٤٠٥٥", meaning: "يعني عوّد لسانك على الكلام الزين، واللي يتعوّد على جذي يأمن إن أحد يلومه على كلامه، لأن الكلام الحلو ما يجيب وراه إلا الرضا." },
                { text: "بغلبة العادات الوصول إلى أشرف المقامات.", speaker: "عن الإمام علي (عليه السلام)", source: "تصنيف غرر الحكم ودرر الكلم، ح٧٤٨١", sharhBy: "الشيخ حبيب الكاظمي", sharh: "في محاضرة \"العادة الطيبة والعادة المحرمة\": \"أمیرالمؤمنین صلوات الله علیه یمدح العادة الطیبة، بغلبة العادات الوصول إلى أشرف المقامات\"، ومثّل لذلك بقيام الليل الذي يصير طبيعياً بالتعوّد عليه، فينتقل جهد المتعبّد من مجاهدة الاستيقاظ إلى تحقيق الحضور الروحي." },
                { text: "غيّروا العادات تسهل عليكم الطاعات.", speaker: "عن الإمام علي (عليه السلام)", source: "تصنيف غرر الحكم ودرر الكلم، ح٧٤٨٢", meaning: "يعني بدّل عاداتك الشينة بعادات زينة، لأن هالتغيير يسهّل عليك الطاعات؛ العادة الزينة تساعدك على الطاعة بدال ما توقف بطريقها." },
                { text: "أُتي أمير المؤمنين (عليه السلام) بخوان فالوذج فوضع بين يديه ونظر إلى صفائه وحسنه، فوجأ بإصبعه فيه حتى بلغ أسفله ثم سلّها ولم يأخذ منه شيئاً وتلمّظ إصبعه، وقال: إن الحلال طيّب وما هو بحرام ولكني أكره أن أعوّد نفسي ما لم أعوّدها، إرفعوه عني، فرفعوه.", speaker: "عن حبّة العرني قال", source: "المحاسن، للبرقي، ج٢ ص٤٠٩", sharhBy: "السيد حسين نجيب محمد", sharh: 'في كتابه "الشفاء في الغذاء في طب النبي والأئمة (عليهم السلام)" (ص٥٣٣-٥٣٦): يُظهر هذا الموقف مبدأً تربوياً إسلامياً، وهو الامتناع عما لم يعتده الإنسان حتى لو كان مباحاً؛ فقد رفع الإمام علي نفسه عن الانجذاب للملذات الزائدة، مفضلاً الزهد البسيط على الترف المادي، مما يعكس التزامه بنمط حياة متقشف يشبه سيرة النبي (صلى الله عليه وآله).' },
            ];


// كل أجوبته من الدروس. واللي كان مجاوب بالملخص القديم وما كتبها بالدروس، ناخذ جوابه القديم
const readAll = () => {
    const good = O('summary:good'), bad = O('summary:bad');
    const it = O('first-law:intention'), st = O('first-law:stacking'), i1 = O('first-law:invert'), i2 = O('second-law:invert'), bu = O('second-law:bundle'), fr = O('third-law:friction'), re = O('fourth-law:reward'), i4 = O('fourth-law:invert'), lv = O('advanced-tactics:level');
    const time = T(it.time) || T(good.time), place = T(it.location) || T(good.location), n = (x) => Number(x) || 0;
    const kd = Math.round(n(i4.kd) * n(i4.times) * 52), hrs = Math.round((n(i4.mins) * n(i4.times) * 52) / 60);
    const who = T(O('index:identityData').identity) || T(good.identity);
    return {
        who: who && `أنا ${who}`,
        habit: T(it.action) || V('index:firstHabit') || T(good.target),
        when: [atTime(time), place].filter(Boolean).join('، '),
        after: (T(st.current) || T(good.anchor)) && `بعد ما ${T(st.current) || T(good.anchor)}`,
        cue: T(O('first-law:env').goodCue), prep: T(seen(fr.good)) || T(good.env),
        need: T(bu.need), want: T(bu.want), pal: T(O('fourth-law:contract').partner),
        two: V('third-law:smallGoal') || T(good.twoMin), gift: T(re.gift) || T(good.reward), back: V('fourth-law:comeback'), next: T(lv.next),
        bad: T(i1.habit) || T(i2.habit) || T(bad.target), hide: T(i1.hide) || T(bad.hide), lose: [i2.c1, i2.c2, i2.c3].map(T).filter(Boolean),
        gain: T(bad.mindset), alt: T(O('second-law:swap').alt), hard: T(fr.bad) || T(bad.hard), kd, hrs,
        loss: [kd > 0 && `${kd.toLocaleString('en-US')} دينار`, hrs > 0 && `${hrs.toLocaleString('en-US')} ساعة`].filter(Boolean).join(' و'),
    };
};

const TABS = [['laws', 'القوانين'], ['sheet', 'ورقتي'], ['book', 'الكتاب'], ['hadith', 'الأحاديث']];
// أسماء الأقسام القديمة المحفوظة عند الزوار
const OLD = { home: 'laws', map: 'laws', 'cheat-sheet': 'laws', build: 'sheet', break: 'sheet', pact: 'sheet', print: 'sheet', quotes: 'book' };

// شي واحد كل مرة: جملة أو حديث
const Pager = ({ n, name, children }) => {
    const [i, setI] = useState(0);
    return (
        <section className="su-pg">
            <div key={i} className="su-in">{children(i)}</div>
            <div className="su-ctl">
                <button type="button" className="lx-btn lx-alt" onClick={() => setI((i + n - 1) % n)}>اللي قبل</button>
                <span aria-live="polite" aria-label={`${name} ${i + 1} من ${n}`}>{i + 1} من {n}</span>
                <button type="button" className="lx-btn" onClick={() => setI((i + 1) % n)}>التالي</button>
            </div>
        </section>
    );
};

const App = () => {
    const [saved, setTab] = useP('activeTab', 'laws');
    const tab = TABS.some(([k]) => k === saved) ? saved : OLD[saved] || 'laws';
    const [side, setSide] = useState(() => (/tark/.test(window.location.hash) ? 2 : 1));
    const [open, setOpen] = useState(0);
    const [msg, setMsg] = useState('');
    const [a, setA] = useState(readAll);
    useEffect(() => {
        const again = () => { if (!document.hidden) setA(readAll()); };
        document.addEventListener('visibilitychange', again); window.addEventListener('pageshow', again);
        return () => { document.removeEventListener('visibilitychange', again); window.removeEventListener('pageshow', again); };
    }, []);
    const copy = async (text) => {
        let ok = true;
        try { await navigator.clipboard.writeText(text); } catch (e) {
            const ta = document.createElement('textarea'); ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0'; document.body.appendChild(ta); ta.select();
            try { ok = document.execCommand('copy'); } catch (x) { ok = false; } ta.remove();
        }
        setMsg(ok ? 'انتسخت' : 'ما قدرنا ننسخها'); setTimeout(() => setMsg(''), 2200);
    };

    const kind = badKind(a.bad).kind, cue = (CUES.find((c) => c[1] === a.cue) || CUES[0])[0], bareHabit = a.habit.replace(/\s*(كل يوم|يومياً)$/, '');
    // ---- القوانين: [الاسم، الفكرة، الرسمة، اللي كتبه، رابط الخطوة]
    const LAWS = side === 1 ? [
        ['خلها واضحة', 'حدد متى ووين تسويها، وحط اللي يذكرك فيها جدام عينك.', <RoomScene cue={cue} />, a.habit && a.when && `${a.habit}، ${a.when}`, 'first-law.html#step-2'],
        ['خلها مشوّقة', 'خل الشي اللي تحبه يصير بعدها، وخلك ويا ناس يسوونها.', <Blend need="عادتك" want="شي تحبه" />, a.need && a.want && `${a.need}، وبعدها ${a.want}`, 'second-law.html#step-2'],
        ['خلها سهلة', 'جهز لها من قبل، وابدأ بنسخة صغيرة تاخذ دقيقتين.', <Tiny on />, a.two, 'third-law.html#step-3'],
        ['خلها ممتعة', 'خذ مكافأة صغيرة بعدها على طول. وإذا طافك يوم، ارجع اليوم اللي بعده.', <Reward on />, a.gift, 'fourth-law.html#step-1'],
        ['شلون تستمر', 'خلها أصعب شوي من اللي متعود عليه، وراجع عاداتك كل فترة.', <Level k="ok" />, a.next, 'advanced-tactics.html#step-2'],
    ] : [
        ['خلها مخفية', 'خش اللي يذكرك فيها. اللي ما تشوفه ما تشتهيه.', <HideScene shut kind={kind} />, a.hide, 'first-law.html#step-5'],
        ['خلها منفّرة', 'شوف شنو تخسر بسببها، مو متعتها بس.', <Cost kind={kind} costs={a.lose.length ? a.lose : ['نومي', 'وقتي', 'صحتي']} />, a.lose.join('، '), 'second-law.html#step-5'],
        ['خلها صعبة', 'خذ اليوم قرار يمنعك عنها باجر.', <Wall n={3} kind={kind} />, a.hard, 'third-law.html#step-5'],
        ['احسب خسارتها', 'احسب شكثر تخسر منها بالسنة، وشوفه الحين.', <Bill kind={kind} kd={a.loss ? a.kd : 260} hrs={a.loss ? a.hrs : 130} />, a.loss, 'fourth-law.html#step-4'],
    ];
    const SHOTS = [
        a.habit && a.when && { k: 'when', t: `${a.habit}، ${a.when}.`, art: <RoomScene cue={cue} /> },
        a.need && a.want && { k: 'mix', t: `${a.need}، وبعدها ${a.want}.`, art: <Blend need={a.need} want={a.want} /> },
        a.two && { k: 'two', t: `أبدأ بنسخة صغيرة: ${a.two}.`, art: <Tiny on /> },
        a.gift && { k: 'gift', t: `ومكافأتي بعدها: ${a.gift}.`, art: <Reward on /> },
        a.back && { k: 'back', t: `وإذا طافني يوم، أرجع بـ"${a.back}".`, art: <Miss s="back" /> },
        a.bad && a.hide && { k: 'hide', t: `والعادة اللي بتركها: ${a.bad}. ${a.hide}.`, art: <HideScene shut kind={kind} /> },
        a.bad && a.hard && { k: 'hard', t: `وصعبتها على نفسي: ${a.hard}.`, art: <Wall n={3} kind={kind} /> },
    ].filter(Boolean);
    const Laws = () => (
        <Step key="laws" law={5} title="الدورة بصفحة وحدة" idea="أربع قوانين تبني فيهم عادتك. واعكسهم إذا تبي تترك عادة تضرك.">
            <section className="lx-try">
                <div className="lw-tabs" data-side={side} role="group" aria-label="شنو تبي تسوي">
                    {[[1, 'أبني عادة'], [2, 'أترك عادة']].map(([n, t]) => <button key={n} type="button" aria-pressed={side === n} onClick={() => { setSide(n); setOpen(0); }}>{t}</button>)}
                </div>
                <ol className="su-laws">{LAWS.map(([name, line, art, mine, href], i) => (
                    <li key={name} data-open={open === i || undefined}>
                        <button type="button" aria-expanded={open === i} onClick={() => setOpen(open === i ? -1 : i)}><i aria-hidden="true">{i + 1}</i><b>{name}</b><span className="fa-solid fa-chevron-down" aria-hidden="true"></span></button>
                        {open === i && <div className="su-in"><p>{line}</p><div className="lx-art">{art}</div><p className="lx-out"><b>{mine ? 'إنت كتبت' : 'للحين ما كتبتها'}</b>{mine}<a href={href}>{mine ? 'ارجع للدرس' : 'كمّلها بالدرس'}</a></p></div>}
                    </li>))}
                </ol>
            </section>
            {SHOTS.length > 1 && <Try title="قصتك من أول الدورة"><DayFilm label="شغّل القصة" shots={[...SHOTS, { k: 'end', t: 'شوي كل يوم، وتستمر.', art: <DayScene habits={[1, 2, 3, 4, 5].map((id) => ({ id, type: '+' }))} now={null} /> }]} /></Try>}
            <JasimAll key={side} off={side === 2} />
        </Step>
    );

    // ---- ورقتي: تنكتب بروحها من الدروس
    const GOOD = [
        ['العادة', a.habit, 'first-law.html#step-2'], ['منو أبي أصير', a.who, 'intro.html#step-5'], ['متى ووين', a.when, 'first-law.html#step-2'], ['بعد شنو', a.after, 'first-law.html#step-3'],
        ['شنو أجهز لها', a.prep || a.cue, 'third-law.html#step-2'], ['نسخة الدقيقتين', a.two, 'third-law.html#step-3'], ['مكافأتي', a.gift, 'fourth-law.html#step-1'], ['إذا طافني يوم', a.back && `أرجع بـ"${a.back}"`, 'fourth-law.html#step-2'], ['اللي يتابع معاي', a.pal, 'fourth-law.html#step-3'],
    ];
    const BAD = [
        ['العادة', a.bad, 'first-law.html#step-5'], ['شلون أخفيها', a.hide, 'first-law.html#step-5'], ['شنو أخسر بسببها', a.lose.join('، '), 'second-law.html#step-5'], a.gain && ['شنو بكسب لو تركتها', a.gain, 'second-law.html#step-5'],
        ['شنو أسوي بدالها', a.alt, 'second-law.html#step-5'], ['شلون أصعّبها', a.hard, 'third-law.html#step-5'], ['خسارتها بالسنة', a.loss, 'fourth-law.html#step-4'],
    ].filter(Boolean);
    const has = (r) => r.filter((x) => x[1]), gN = has(GOOD).length, bN = has(BAD).length, all = gN + bN;
    // اللي للحين ما وصل لدرسه ما نطلبه منه الحين
    const later = ([, v, href]) => !v && !store.get(`done:${href.split('.')[0].replace('intro', 'index')}`, false), soon = [...GOOD, ...BAD].filter(later).length, left = GOOD.length + BAD.length - all - soon;
    const lines = (r) => has(r).map(([l, v]) => `${l}: ${v}`).join('\n');
    const text = [gN && `العادة اللي ببنيها\n${lines(GOOD)}`, bN && `العادة اللي بتركها\n${lines(BAD)}`].filter(Boolean).join('\n\n');
    const Rows = ({ title, rows }) => (
        <section className="lx-try su-sh"><h3>{title}</h3>
            {rows.some((r) => !later(r)) && <ul>{rows.filter((r) => !later(r)).map(([l, v, href]) => <li key={l} data-off={v ? undefined : ''}><a href={href} aria-label={`${l}: ${v || 'كمّلها'}`}><small>{l}</small><b>{v || 'كمّلها'}</b><i className={`fa-solid ${v ? 'fa-pen' : 'fa-plus'}`} aria-hidden="true"></i></a></li>)}</ul>}
            {rows.some(later) && <p className="lx-hint">تنكتب لما توصل لدروسها: {rows.filter(later).map((r) => r[0]).join('، ')}.</p>}
        </section>
    );
    const Sheet = () => (
        <Step key="sheet" law={5} title="ورقتك" idea={!all ? 'هالورقة تنكتب بروحها من أجوبتك بالدروس. ابدأ الدورة وارجع لها.' : left ? `تنكتب بروحها من أجوبتك بالدروس. باقي ${left === 1 ? 'شي واحد' : left === 2 ? 'شيئين' : left <= 10 ? `${left} أشياء` : `${left} شي`}، اضغط عليها وكمّلها.` : soon ? 'تنكتب بروحها من أجوبتك وإنت تمشي بالدورة.' : 'انكتبت بروحها من أجوبتك بالدروس. اطبعها وعلقها جدامك.'}>
            {!all && <a className="lx-btn lx-go" href="intro.html">ابدأ الدورة</a>}
            {all > 0 && <>
                <Rows title="العادة اللي ببنيها" rows={GOOD} />
                <Rows title="العادة اللي بتركها" rows={BAD} />
                <section className="lx-try su-act"><h3>خلها جدامك</h3>
                    <button type="button" className="lx-btn" onClick={() => window.print()}><i className="fa-solid fa-print" aria-hidden="true"></i> اطبعها</button>
                    <button type="button" className="lx-btn lx-alt" onClick={() => copy(text)}><i className="fa-regular fa-copy" aria-hidden="true"></i> <span role="status">{msg || 'انسخها'}</span></button>
                    <ShareCard theme="royal" fileName="warqati" title="خطتي" subtitle="أكاديمية العادات" label="صوّرها وشاركها" className="su-cam" lines={[['العادة اللي ببنيها', a.habit], ['متى ووين', a.when], ['نسخة الدقيقتين', a.two], ['مكافأتي', a.gift], ['إذا طافني يوم', a.back && `أرجع بـ"${a.back}"`], ['العادة اللي بتركها', a.bad], ['شلون أصعّبها', a.hard || a.hide]].map(([label, value]) => ({ label, value }))} />
                </section>
            </>}
        </Step>
    );

    // ---- جمل الكتاب والأحاديث
    const Book = () => (
        <Step key="book" law={5} title="جمل من الكتاب" idea="كل جملة تختصر لك فكرة، ومعاها شرحها.">
            <Pager n={quotes.length} name="الجملة">{(i) => (
                <figure className="su-q"><blockquote>{quotes[i].text}</blockquote><figcaption>جيمس كلير، العادات الذرية</figcaption><p>{quotes[i].desc}</p>
                    <button type="button" className="lx-link" onClick={() => copy(`«${quotes[i].text}»\n${quotes[i].desc}\n\nمن أكاديمية العادات: https://adat-academy.github.io/`)}><i className="fa-regular fa-copy" aria-hidden="true"></i> <span role="status">{msg || 'انسخها'}</span></button></figure>)}</Pager>
        </Step>
    );
    const Hadiths = () => (
        <Step key="hadith" law={5} title="أقوال أهل البيت (عليهم السلام)" idea="روايات عن العادة، ومصدر كل وحدة معاها.">
            <Pager n={hadithGems.length} name="الحديث">{(i) => { const h = hadithGems[i]; return <Saying text={`«${h.text}»`} by={h.speaker} src={h.source}>{h.sharh ? `من الشروح، ${h.sharhBy} ${h.sharh}` : `المعنى الظاهر: ${h.meaning}`}</Saying>; }}</Pager>
        </Step>
    );

    return (
        <main className="su">
            <div className="no-print">
                <h1 className="sr-only">الملخص</h1>
                <nav className="su-tabs lx-5" role="tablist" aria-label="أقسام الملخص">{TABS.map(([k, t]) => <button key={k} type="button" role="tab" aria-selected={tab === k} onClick={() => { setTab(k); window.scrollTo(0, 0); }}>{t}</button>)}</nav>
                {{ laws: Laws, sheet: Sheet, book: Book, hadith: Hadiths }[tab]()}
            </div>
            <div className="su-print" aria-hidden="true">
                <p className="su-h1">خطتي</p>
                {[['العادة اللي ببنيها', GOOD], ['العادة اللي بتركها', BAD]].map(([t, r]) => has(r).length > 0 && <section key={t}><h2>{t}</h2><table><tbody>{has(r).map(([l, v]) => <tr key={l}><th>{l}</th><td>{v}</td></tr>)}</tbody></table></section>)}
                <p>أكاديمية العادات، adat-academy.github.io</p>
            </div>
        </main>
    );
};

createRoot(document.getElementById('root')).render(<App />);
