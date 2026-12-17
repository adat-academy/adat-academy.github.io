import React, { useState } from 'react';

// classes used dynamically: focus:border-rose-500 focus:border-amber-500 focus:border-sky-500
// خطوة "اقلب القانون" لكل قانون — عشان نكسر العادة الشينة بعكس القانون
const Header = ({ icon, title, children, from = 'from-slate-900', to = 'to-rose-900' }) => (
    <div className={`bg-gradient-to-br ${from} ${to} text-white p-6 md:p-8 rounded-3xl shadow-xl relative overflow-hidden border border-white/10`}>
        <div className="absolute top-0 left-0 w-64 h-64 bg-rose-500 rounded-full mix-blend-screen filter blur-[90px] opacity-20 pointer-events-none"></div>
        <span className="inline-block bg-white/15 border border-white/20 text-xs font-black px-3 py-1 rounded-full mb-3 relative z-10">🔄 اقلب القانون</span>
        <h2 className="text-2xl md:text-3xl font-black mb-4 flex items-center gap-3 relative z-10"><i className={`fa-solid ${icon} text-rose-300`} aria-hidden="true"></i> {title}</h2>
        <div className="bg-white/10 p-5 rounded-2xl border border-white/20 relative z-10 backdrop-blur-sm">
            <p className="text-rose-50 text-base md:text-lg leading-relaxed font-medium">{children}</p>
        </div>
    </div>
);

const Field = ({ id, label, value, onChange, placeholder, color = 'rose' }) => (
    <div>
        <label htmlFor={id} className="block text-sm font-bold text-slate-600 mb-2">{label}</label>
        <input id={id} type="text" value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder}
            className={`w-full p-4 rounded-xl border border-slate-200 bg-slate-50 outline-none focus:border-${color}-500 focus:bg-white font-bold text-base md:text-lg transition-colors`} />
    </div>
);

const Chips = ({ items, onPick }) => (
    <div className="flex flex-wrap gap-2">
        <span className="text-xs font-bold text-slate-400 mt-1.5">اقتراحات:</span>
        {items.map((t) => (
            <button key={t} type="button" onClick={() => onPick(t)} className="text-xs bg-slate-100 hover:bg-rose-100 hover:text-rose-700 text-slate-600 px-3 py-1.5 rounded-lg font-bold border border-slate-200 transition-colors">{t}</button>
        ))}
    </div>
);

const Result = ({ show, children }) => show ? (
    <div className="bg-slate-900 border-2 border-rose-500/50 p-6 md:p-8 rounded-3xl text-center zoom-in-95 shadow-xl">
        <h4 className="text-sm font-bold text-rose-300 mb-4 tracking-widest">خطة الكسر تبرمجت:</h4>
        <p className="text-lg md:text-2xl font-black text-white leading-loose">{children}</p>
    </div>
) : null;

const Bridge = ({ children }) => (
    <div className="bg-rose-50 border-r-4 border-rose-500 p-5 md:p-6 rounded-2xl flex gap-4 items-center shadow-sm">
        <i className="fa-solid fa-link text-rose-500 text-3xl" aria-hidden="true"></i>
        <div>
            <h5 className="font-black text-rose-800 mb-1 text-lg">🔗 الربط مع الخطوة الياية:</h5>
            <p className="text-slate-700 text-sm md:text-base font-medium leading-relaxed">{children}</p>
        </div>
    </div>
);

const Card = ({ icon, title, children }) => (
    <div className="bg-white p-6 md:p-8 rounded-3xl border border-slate-200 shadow-sm">
        <h3 className="font-black text-slate-800 text-lg md:text-xl mb-3 flex items-center gap-2"><i className={`fa-solid ${icon} text-indigo-500`} aria-hidden="true"></i> {title}</h3>
        <div className="text-slate-600 font-medium leading-relaxed text-sm md:text-base space-y-3">{children}</div>
    </div>
);

// ---------- القانون الأول مقلوب: خلها مخفية ----------
export const Invert1 = ({ inv, setInv }) => {
    const [said, setSaid] = useState(false);
    const set = (k) => (v) => setInv({ ...inv, [k]: v });
    return (
        <div className="animate-in space-y-6 md:space-y-8">
            <Header icon="fa-eye-slash" title="خلها مخفية 🙈" from="from-slate-900" to="to-indigo-900">
                كل قانون له عكس عشان تكسر فيه العادة الشينة. عكس "خلها واضحة" هو <strong className="text-white bg-rose-500/40 px-2 rounded">"خلها مخفية"</strong>: شيل الإشارة اللي تشعل العادة من قدام عيونك. اللي ما تشوفه.. ما تشتهيه.
            </Header>
            <div className="bg-white p-6 md:p-8 rounded-3xl border border-slate-200 shadow-sm space-y-5">
                <h3 className="font-bold text-slate-800 text-lg md:text-xl"><i className="fa-solid fa-user-ninja text-rose-500 mx-2" aria-hidden="true"></i> خبّي عدوك:</h3>
                <Field id="inv1-habit" label="شنو العادة الشينة؟" value={inv.habit} onChange={set('habit')} placeholder="مثال: أسهر على التيك توك" />
                <Field id="inv1-cue" label="شنو الإشارة اللي تشعلها؟ (شنو تشوف أو تسمع قبلها)" value={inv.cue} onChange={set('cue')} placeholder="مثال: التلفون جنبي على المخدة" />
                <Field id="inv1-hide" label="شلون بتخفي هالإشارة؟" value={inv.hide} onChange={set('hide')} placeholder="مثال: بشحن التلفون برا الغرفة" />
                <Chips items={['بشحن التلفون برا الغرفة', 'بمسح التطبيق من الشاشة الرئيسية', 'بطفي الإشعارات', 'ما بشتري حلويات للبيت']} onPick={set('hide')} />
                <Result show={inv.habit && inv.hide}>
                    عشان أكسر <span className="text-rose-300 line-through">{inv.habit}</span>، {inv.cue ? <>إشارتها <span className="text-amber-300">{inv.cue}</span>، </> : null}و<span className="text-emerald-300">{inv.hide}</span>.
                </Result>
            </div>
            <Card icon="fa-hand-point-left" title={'تكنيك "أشّر وقول" (Pointing-and-Calling)'}>
                <p>سواقين القطارات باليابان يأشرون على كل إشارة ويقولونها بصوت عالي: "الإشارة خضرا!". يذكر الكاتب إن هالحركة البسيطة تقلل أخطاءهم لين 85%، لأنها تحوّل الشي اللي تسويه بدون وعي لشي واعي.</p>
                <p>جربها على عادتك الشينة: قبل لا تسويها، قول بصوت عالي شنو قاعد تسوي وشنو بتخسر.</p>
                <button type="button" onClick={() => setSaid(true)} className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-xl font-black"><i className="fa-solid fa-bullhorn ml-2" aria-hidden="true"></i> طلّع لي الجملة</button>
                {said && (
                    <div className="bg-indigo-50 border-2 border-indigo-200 p-5 rounded-2xl text-indigo-900 font-black text-lg leading-relaxed zoom-in-95">
                        "أنا الحين بـ{inv.habit || '[العادة الشينة]'}.. وراح يضيع علي وقت ونوم وتركيز، وباجر بندم."
                    </div>
                )}
            </Card>
            <Bridge>خبّينا الإشارة وصرنا واعين فيها. الحين صار وقت نجمع كل شغل القانون الأول بـ (وثيقة التغيير)!</Bridge>
        </div>
    );
};

// ---------- القانون الثاني مقلوب: خلها منفّرة ----------
export const Invert2 = ({ inv, setInv }) => {
    const set = (k) => (v) => setInv({ ...inv, [k]: v });
    const costs = [inv.c1, inv.c2, inv.c3].filter((c) => c && c.trim());
    return (
        <div className="animate-in space-y-6 md:space-y-8">
            <Header icon="fa-face-grimace" title="خلها منفّرة 🤢" from="from-slate-900" to="to-pink-900">
                عكس "خلها جذابة" هو <strong className="text-white bg-rose-500/40 px-2 rounded">"خلها منفّرة"</strong>. العادة الشينة تجذبك لأنك تشوف متعتها بس. غيّر النظرة: ركز على اللي بتخسره منها، لين مخك يربطها بإحساس شين.
            </Header>
            <div className="bg-white p-6 md:p-8 rounded-3xl border border-slate-200 shadow-sm space-y-5">
                <h3 className="font-bold text-slate-800 text-lg md:text-xl"><i className="fa-solid fa-magnifying-glass-minus text-rose-500 mx-2" aria-hidden="true"></i> شوف الوجه الثاني للعادة:</h3>
                <Field id="inv2-habit" label="شنو العادة الشينة اللي تجذبك؟" value={inv.habit} onChange={set('habit')} placeholder="مثال: أطلب مطاعم كل يوم" />
                <p className="text-sm font-bold text-slate-500">اكتب ٣ أشياء تخسرها بسببها:</p>
                <Field id="inv2-c1" label="١." value={inv.c1} onChange={set('c1')} placeholder="مثال: فلوس سفرتي تروح" />
                <Field id="inv2-c2" label="٢." value={inv.c2} onChange={set('c2')} placeholder="مثال: وزني يزيد ونفسي تضيق" />
                <Field id="inv2-c3" label="٣." value={inv.c3} onChange={set('c3')} placeholder="مثال: أحس إني ما أتحكم بنفسي" />
                <Result show={inv.habit && costs.length > 0}>
                    كل مرة أفكر بـ<span className="text-rose-300">{inv.habit}</span>، بتذكر إني بخسر: <span className="text-amber-300">{costs.join('، و')}</span>. مو مستاهلة! ✋
                </Result>
            </div>
            <Card icon="fa-users-slash" title="وانتبه من الشلة بعد">
                <p>نفس ما الربع يخلون العادة الزينة طبيعية، يقدرون يخلون الشينة طبيعية. إذا العادة الشينة "عادية" بالمكان أو مع الناس اللي حولك، قلل وقتك هناك أو غيّر النشاط اللي تسوونه سوا.</p>
            </Card>
            <Bridge>الحين العادة الشينة صارت منفّرة بعينك. صار وقت نوقع (ميثاق الجاذبية) ونختم القانون الثاني!</Bridge>
        </div>
    );
};

// ---------- القانون الثالث مقلوب: خلها صعبة ----------
const DEVICES = [
    'أعطي أبوي أو أخوي الجهاز وقت الدراسة',
    'أشتري أكل صحي بس، وما أخلي شي ثاني بالبيت',
    'أقفل التطبيقات بتطبيق حجب بوقت محدد',
    'ما أحفظ بطاقتي البنكية بتطبيقات الشراء',
    'أحط فلوس التوفير بحساب ما أقدر أسحب منه بسهولة',
];
export const Invert3 = ({ inv, setInv }) => {
    const set = (k) => (v) => setInv({ ...inv, [k]: v });
    const picked = inv.devices || [];
    const toggle = (d) => setInv({ ...inv, devices: picked.includes(d) ? picked.filter((x) => x !== d) : [...picked, d] });
    return (
        <div className="animate-in space-y-6 md:space-y-8">
            <Header icon="fa-lock" title="خلها صعبة 🧱" from="from-slate-900" to="to-sky-900">
                عكس "خلها سهلة" هو <strong className="text-white bg-rose-500/40 px-2 rounded">"خلها صعبة"</strong>. زيد الخطوات بينك وبين العادة الشينة، وأقوى سلاح هني اسمه <strong className="text-white">"جهاز الالتزام"</strong>: قرار تاخذه اليوم يقفل عليك الغلط باجر.
            </Header>
            <Card icon="fa-anchor" title="قصة عوليس (Odysseus)">
                <p>بالأسطورة اليونانية، عوليس كان يعرف إن غناء الحوريات بيسحبه للهلاك. فطلب من بحارته يربطونه بالصاري قبل لا يوصلون، وسد آذانهم بالشمع. ما اعتمد على إرادته وقتها.. قفل على نفسه من قبل!</p>
                <p>نفس الشي سوّه أنت: لا تنطر لحظة الضعف، قرّر وأنت قوي.</p>
            </Card>
            <div className="bg-white p-6 md:p-8 rounded-3xl border border-slate-200 shadow-sm space-y-5">
                <h3 className="font-bold text-slate-800 text-lg md:text-xl"><i className="fa-solid fa-link-slash text-rose-500 mx-2" aria-hidden="true"></i> اختار أجهزة التزامك:</h3>
                <div className="space-y-3">
                    {DEVICES.map((d) => (
                        <button key={d} type="button" onClick={() => toggle(d)} aria-pressed={picked.includes(d)}
                            className={`w-full text-right p-4 rounded-xl border-2 font-bold text-sm md:text-base flex items-center justify-between gap-3 transition-all ${picked.includes(d) ? 'border-sky-500 bg-sky-50 text-sky-900' : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-sky-300'}`}>
                            <span>{d}</span>
                            <i className={`fa-solid ${picked.includes(d) ? 'fa-square-check text-sky-600' : 'fa-square text-slate-300'} text-xl`} aria-hidden="true"></i>
                        </button>
                    ))}
                </div>
                <Field id="inv3-own" label="أو اكتب جهاز التزام من عندك:" value={inv.own} onChange={set('own')} placeholder="مثال: أطلع للدراسة بالمكتبة وأخلي البلايستيشن بالبيت" color="sky" />
                <Result show={picked.length > 0 || (inv.own && inv.own.trim())}>
                    من اليوم بقفل على نفسي: <span className="text-sky-300">{[...picked, inv.own].filter(Boolean).join('، و')}</span>. 🔒
                </Result>
            </div>
            <Bridge>صعّبنا الشين وقفلنا عليه. الحين صار وقت نوقع (وثيقة السهولة) ونختم القانون الثالث!</Bridge>
        </div>
    );
};

// ---------- القانون الرابع مقلوب: خلها مو مشبعة ----------
export const Invert4 = ({ inv, setInv }) => {
    const set = (k) => (v) => setInv({ ...inv, [k]: v });
    const kd = Math.max(0, Number(inv.kd) || 0), mins = Math.max(0, Number(inv.mins) || 0), times = Math.max(0, Math.min(50, Number(inv.times) || 0));
    const yearKd = Math.round(kd * times * 52);
    const yearHours = Math.round((mins * times * 52) / 60);
    const show = inv.habit && times > 0 && (kd > 0 || mins > 0);
    return (
        <div className="animate-in space-y-6 md:space-y-8">
            <Header icon="fa-receipt" title="خلها مو مشبعة 😖" from="from-slate-900" to="to-amber-900">
                عكس "خلها مشبعة" هو <strong className="text-white bg-rose-500/40 px-2 rounded">"خلها مو مشبعة"</strong>. العادة الشينة متعتها فورية وضررها بعدين. الحل: خل ضررها يبين لك <strong className="text-white">الحين</strong>، بالأرقام.
            </Header>
            <div className="bg-white p-6 md:p-8 rounded-3xl border border-slate-200 shadow-sm space-y-5">
                <h3 className="font-bold text-slate-800 text-lg md:text-xl"><i className="fa-solid fa-calculator text-amber-500 mx-2" aria-hidden="true"></i> حاسبة الخسارة السنوية:</h3>
                <Field id="inv4-habit" label="شنو العادة الشينة؟" value={inv.habit} onChange={set('habit')} placeholder="مثال: أطلب كوفي من برا" color="amber" />
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                        <label htmlFor="inv4-kd" className="block text-sm font-bold text-slate-600 mb-2">تكلفتها كل مرة (د.ك)</label>
                        <input id="inv4-kd" type="number" min="0" step="0.25" inputMode="decimal" value={inv.kd} onChange={(e) => set('kd')(e.target.value)} placeholder="1.5" className="w-full p-4 rounded-xl border border-slate-200 bg-slate-50 outline-none focus:border-amber-500 font-black text-lg text-center" />
                    </div>
                    <div>
                        <label htmlFor="inv4-mins" className="block text-sm font-bold text-slate-600 mb-2">وقتها كل مرة (دقايق)</label>
                        <input id="inv4-mins" type="number" min="0" inputMode="numeric" value={inv.mins} onChange={(e) => set('mins')(e.target.value)} placeholder="20" className="w-full p-4 rounded-xl border border-slate-200 bg-slate-50 outline-none focus:border-amber-500 font-black text-lg text-center" />
                    </div>
                    <div>
                        <label htmlFor="inv4-times" className="block text-sm font-bold text-slate-600 mb-2">كم مرة بالأسبوع؟</label>
                        <input id="inv4-times" type="number" min="0" max="50" inputMode="numeric" value={inv.times} onChange={(e) => set('times')(e.target.value)} placeholder="5" className="w-full p-4 rounded-xl border border-slate-200 bg-slate-50 outline-none focus:border-amber-500 font-black text-lg text-center" />
                    </div>
                </div>
                {show && (
                    <div className="bg-slate-900 text-white p-6 md:p-8 rounded-3xl text-center zoom-in-95 border-2 border-amber-500/50">
                        <p className="text-slate-300 font-bold mb-4">{inv.habit} تكلفك بالسنة:</p>
                        <div className="grid grid-cols-2 gap-4 mb-5">
                            <div className="bg-rose-500/15 border border-rose-500/40 rounded-2xl p-4">
                                <div className="text-3xl md:text-5xl font-black text-rose-400">{yearKd.toLocaleString('en-US')}</div>
                                <div className="text-rose-200 font-bold text-sm mt-1">دينار كويتي 💸</div>
                            </div>
                            <div className="bg-amber-500/15 border border-amber-500/40 rounded-2xl p-4">
                                <div className="text-3xl md:text-5xl font-black text-amber-400">{yearHours.toLocaleString('en-US')}</div>
                                <div className="text-amber-200 font-bold text-sm mt-1">ساعة من عمرك ⏳</div>
                            </div>
                        </div>
                        <p className="text-slate-300 text-sm md:text-base font-medium">تخيل هالفلوس والساعات بسفرة، أو بمهارة يديدة، أو بأهلك. كل مرة تشتهيها، تذكر هالرقم.</p>
                    </div>
                )}
            </div>
            <Card icon="fa-user-shield" title="شريك المحاسبة">
                <p>يذكر الكاتب إن وجود شخص يراقبك يخلي لعدم التزامك ثمن فوري: إحراج قدامه. خل واحد تثق فيه يعرف بعادتك ويسألك عنها كل أسبوع. وإذا تبي تشد أكثر، ارجع لـ (عقد التوريط) بالخطوة الرابعة.</p>
            </Card>
            <Bridge>شفنا الخسارة بعيوننا. الحين صار وقت نصدر (الوثيقة الختامية) اللي تختصر الكتاب كله!</Bridge>
        </div>
    );
};

// ---------- بطاقات مفاهيم إضافية من الكتاب ----------
export const DiderotCard = () => (
    <div className="bg-indigo-50 border-2 border-indigo-200 p-5 md:p-6 rounded-2xl">
        <h4 className="font-black text-indigo-800 text-lg mb-2"><i className="fa-solid fa-shirt ml-2" aria-hidden="true"></i> تأثير ديدرو 🧩</h4>
        <p className="text-slate-700 font-medium leading-relaxed text-sm md:text-base">الفيلسوف دينيس ديدرو انهدى روب فخم، فحس إن أغراضه القديمة ما تناسبه، وصار يشتري وحدة ورا الثانية لين غيّر كل شي! يعني شي واحد يجر الثاني. ونظام اللزقة يستغل نفس الفكرة بس للزين: عادة تجر عادة.</p>
    </div>
);

export const PaperClipCard = () => (
    <div className="bg-white border-2 border-amber-200 p-5 md:p-6 rounded-2xl text-right mt-8">
        <h4 className="font-black text-amber-800 text-lg mb-2"><i className="fa-solid fa-paperclip ml-2" aria-hidden="true"></i> استراتيجية مشابك الورق 📎</h4>
        <p className="text-slate-700 font-medium leading-relaxed text-sm md:text-base">يذكر الكاتب قصة موظف مبيعات اسمه ترنت ديرسميد: كان يحط جرتين على مكتبه، وحدة مليانة 120 مشبك ورق. كل ما يسوي اتصال، ينقل مشبك للجرة الثانية لين يخلصهم. شوفة التقدم بعينه خلته يكمل كل يوم. نفس فكرة الدوائر اللي فوق!</p>
    </div>
);
