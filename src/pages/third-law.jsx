import React, { useState, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { makePersist, LessonShell, ShareCard, Hadith, burst } from '../shared.jsx';
import { Invert3, DiderotCard, PaperClipCard } from '../invert.jsx';
import { QUIZ } from './quiz-third-law.js';

const useP = makePersist('third-law');

        

        const App = () => {
            

            // --- Module 1 State (Motion vs Action Game) ---
            const [actions, setActions] = useP('actions', [
                { id: 1, text: 'أسأل ربعي بالديوانية "شنو أحسن نادي؟" وأنا أبلع شاورما 🍔', isAction: false, status: null },
                { id: 2, text: 'أبطل الدفتر الحين وأحل مسألة رياضيات وحدة بس 📝', isAction: true, status: null },
                { id: 3, text: 'أسوي جدول دراسي بـ 3 ألوان وأسطره.. وبعدين أنام 😴', isAction: false, status: null },
                { id: 4, text: 'ألبس جوتي الرياضة وأمشي بالممشى ربع ساعة 🚶‍♂️', isAction: true, status: null },
                { id: 5, text: 'أنزل 5 تطبيقات حق الدايت وأشتري ملابس رياضة وأخليهم بالكبت 🛍️', isAction: false, status: null },
                { id: 6, text: 'أمسك تلفوني وأحط قيد وقت على الانستغرام الحين عشان أركز ⏱️', isAction: true, status: null },
                { id: 7, text: 'أقول "بصلي صلاة الليل باجر إن شاء الله" وأنام 😴', isAction: false, status: null },
                { id: 8, text: 'أستغفر الحين ١٠ مرات قبل ما أنام 🤲', isAction: true, status: null },
            ]);
            const [score, setScore] = useP('score', 0);

            const answeredCount = actions.filter(a => a.status !== null).length;
            const gameFinished = answeredCount === actions.length;

            const checkAction = (id, userChoice) => {
                setActions(actions.map(a => {
                    if(a.id === id) {
                        const correct = a.isAction === userChoice;
                        if(correct && a.status === null) setScore(s => s + 1);
                        return { ...a, status: correct ? 'correct' : 'wrong' };
                    }
                    return a;
                }));
            };

            const resetGame = () => {
                setActions(actions.map(a => ({...a, status: null})));
                setScore(0);
            };

            // --- Module 2 State (Reduce Friction) ---
            const [friction, setFriction] = useP('friction', { good: '', bad: '' });

            // --- Module 3 State (2-Minute Shrinker) ---
            const [bigGoal, setBigGoal] = useP('bigGoal', '');
            const [smallGoal, setSmallGoal] = useP('smallGoal', '');
            const [isShrinking, setIsShrinking] = useState(false);

            const shrinkGoal = () => {
                if(!bigGoal.trim()) return;
                setIsShrinking(true);
                setTimeout(() => {
                    let result = "راح أسوي هالشغلة لمدة دقيقتين بس وأوقف!";
                    const norm = (w) => w.replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').toLowerCase();
                    const goal = norm(bigGoal);
                    const has = (w) => goal.indexOf(norm(w)) !== -1;
                    
                    if(has('كتاب') || has('قراءة') || has('اقرا')) result = "راح أبطل الكتاب وأقرا صفحة وحدة بس وأصكه.";
                    else if(has('نادي') || has('رياضة') || has('تمرين') || has('حديد') || has('اركض') || has('مشي')) result = "راح ألبس جوتي الرياضة وأوقف عند الباب بس.";
                    else if(has('دراسة') || has('مذاكرة') || has('واجب') || has('ادرس') || has('امتحان')) result = "راح أبطل الدفتر وأكتب سطر واحد بس.";
                    else if(has('قرآن') || has('صلاة') || has('اصلي')) result = "راح أفرش سيادتي / راح أبطل المصحف وأقرا آية وحدة.";
                    else if(has('استغفار') || has('استغفر')) result = "راح أستغفر 10 مرات بس وأخلص.";
                    else if(has('عاشوراء') || has('زيارة')) result = "راح أقرا سطرين بس من زيارة عاشوراء.";
                    else if(has('صلوات') || has('محمد وآل محمد')) result = "راح أصلي على محمد وآل محمد 3 مرات بس.";
                    else if(has('دايت') || has('رجيم') || has('اكل')) result = "راح أكل تفاحة الحين أو أشرب قلاص ماي.";
                    else if(has('نوم') || has('انام') || has('سهر')) result = "راح أطفي الليت وأنسدح بفراشي لمدة دقيقتين.";
                    else result = "راح أبدأ بالخطوة الأولى بس لمدة 120 ثانية!";
                    
                    setSmallGoal(result);
                    setIsShrinking(false);
                }, 1000);
            };

            // --- Module 4 State (Automation Toggles) ---
            const [autoTools, setAutoTools] = useP('autoTools', [
                { id: 1, text: 'تطبيق يقفل الانستغرام والتيك توك وقت دراستي 📱', checked: false },
                { id: 2, text: 'استقطاع 10% من راتبي/مكافأتي تلقائياً للتوفير 💰', checked: false },
                { id: 3, text: 'أشترك بخدمة توصل لي أكل صحي كل يوم للبيت 🥗', checked: false },
                { id: 4, text: 'أخلي تلفوني على وضع (عدم الإزعاج) تلقائياً الساعة 10 بالليل 🌙', checked: false },
                { id: 5, text: 'ألغي اشتراك نتفلكس عشان ما أسهر وأضيع وقتي 🚫', checked: false },
                { id: 6, text: 'منبّه يذكرني بصلاة الليل قبل الفجر 🌙', checked: false },
            ]);

            const toggleAuto = (id) => {
                setAutoTools(autoTools.map(t => t.id === id ? { ...t, checked: !t.checked } : t));
            };
            
            const autoScore = autoTools.filter(t => t.checked).length;
            const rank = autoScore === 0 ? { emoji: '😴', label: 'عادي (تعتمد على المزاج)', color: 'text-slate-500' } : autoScore <= 2 ? { emoji: '👍', label: 'مبتدئ ذكي', color: 'text-emerald-400' } : autoScore <= 4 ? { emoji: '🔥', label: 'محترف أتمتة', color: 'text-amber-400' } : { emoji: '👾', label: 'هكر العادات الأعظم!', color: 'text-violet-400 animate-pulse' };

            const [inv, setInv] = useP('invert', { devices: [], own: '' });

            const modules = [
                { id: 1, title: 'لا تقص على روحك', subtitle: 'حركة ولا فعل؟', icon: 'fa-person-running' },
                { id: 2, title: 'قانون الكسل', subtitle: 'قلل الاحتكاك', icon: 'fa-sliders' },
                { id: 3, title: 'قاعدة الدقيقتين', subtitle: 'الماكينة السحرية', icon: 'fa-stopwatch' },
                { id: 4, title: 'أتمتة حياتك', subtitle: 'هكر العادات', icon: 'fa-microchip' },
                { id: 5, title: 'اقلب القانون', subtitle: 'خلها صعبة', icon: 'fa-lock' },
                { id: 6, title: 'وثيقة السهولة', subtitle: 'الخلاصة', icon: 'fa-file-signature' },
            ];

            const renderModule1 = () => (
                <div className="animate-in space-y-6 md:space-y-8">
                    <div className="bg-sky-900 text-white p-6 md:p-8 rounded-3xl shadow-xl relative overflow-hidden border border-sky-800">
                        <div className="absolute top-0 right-0 w-64 h-64 bg-sky-500 rounded-full mix-blend-screen filter blur-[80px] opacity-20 pointer-events-none"></div>
                        <h2 className="text-2xl md:text-3xl font-black mb-4 flex items-center gap-3 relative z-10">
                            <i className="fa-solid fa-person-running text-sky-400"></i> لا تقص على روحك!
                        </h2>
                        <div className="bg-white/10 p-5 rounded-2xl border border-white/20 relative z-10 flex gap-4 items-start backdrop-blur-sm">
                            <i className="fa-solid fa-brain text-sky-300 text-3xl mt-1"></i>
                            <p className="text-sky-50 text-base md:text-lg leading-relaxed font-medium">
                                أكبر فخ نطيح فيه هو إننا نخلط بين <strong className="text-amber-300 bg-amber-500/20 px-2 rounded">"التخطيط (الحركة)"</strong> وبين <strong className="text-emerald-300 bg-emerald-500/20 px-2 rounded">"الإنجاز (الفعل)"</strong>. 
                                التخطيط يعطيك إحساس إنك قاعد تسوي شي مفيد، بس بالصج أنت قاعد بمكانك وماكو نتيجة فعلية!
                            </p>
                        </div>
                    </div>

                    <div className="bg-white p-6 md:p-8 rounded-3xl border border-slate-200 shadow-sm">
                        <div className="flex flex-col md:flex-row justify-between items-center mb-6 border-b pb-4 gap-4">
                            <h3 className="font-bold text-slate-800 text-lg md:text-xl"><i className="fa-solid fa-gamepad text-sky-500 mx-2"></i> لعبة التخطيط ولا الإنجاز:</h3>
                            <div className="flex items-center gap-3 w-full md:w-auto">
                                <div className="bg-slate-100 h-2 w-full md:w-32 rounded-full overflow-hidden">
                                    <div className="bg-sky-500 h-full transition-all duration-300" style={{width: `${(answeredCount/actions.length)*100}%`}}></div>
                                </div>
                                <span className="bg-slate-800 text-white font-black px-4 py-1.5 rounded-full text-sm shrink-0">السكور: {score}/{actions.length}</span>
                            </div>
                        </div>
                        <p className="text-sm text-slate-500 mb-6 font-medium">طق على كل جملة وقول هل هذي مجرد (تخطيط ووهم) ولا (فعل وإنجاز صجي)؟</p>
                        
                        <div className="grid md:grid-cols-2 gap-4 mb-6">
                            {actions.map(action => (
                                <div key={action.id} className={`p-5 rounded-2xl border-2 transition-all flex flex-col gap-4 relative overflow-hidden
                                    ${action.status === 'correct' ? 'border-emerald-400 bg-emerald-50 shadow-md scale-[1.02]' : action.status === 'wrong' ? 'border-rose-400 bg-rose-50 opacity-80' : 'border-slate-200 bg-slate-50 hover:border-sky-300'}
                                `}>
                                    {action.status === 'correct' && <div className="absolute -left-4 -top-4 text-7xl opacity-10 text-emerald-500"><i className="fa-solid fa-check-circle"></i></div>}
                                    {action.status === 'wrong' && <div className="absolute -left-4 -top-4 text-7xl opacity-10 text-rose-500"><i className="fa-solid fa-circle-xmark"></i></div>}
                                    
                                    <span className="font-bold text-slate-700 text-base md:text-lg z-10 leading-relaxed">{action.text}</span>
                                    
                                    <div className="flex gap-2 z-10 mt-auto pt-2">
                                        <button 
                                            onClick={() => checkAction(action.id, false)}
                                            disabled={action.status !== null}
                                            className={`flex-1 py-2 rounded-xl font-bold text-sm transition-colors ${action.status !== null ? 'opacity-50 cursor-not-allowed' : 'bg-white border border-slate-300 hover:bg-amber-100 hover:text-amber-700 hover:border-amber-300 text-slate-600 shadow-sm'}`}
                                        >
                                            <i className="fa-solid fa-cloud mr-1"></i> تخطيط (وهم)
                                        </button>
                                        <button 
                                            onClick={() => checkAction(action.id, true)}
                                            disabled={action.status !== null}
                                            className={`flex-1 py-2 rounded-xl font-bold text-sm transition-colors ${action.status !== null ? 'opacity-50 cursor-not-allowed' : 'bg-white border border-slate-300 hover:bg-emerald-100 hover:text-emerald-700 hover:border-emerald-300 text-slate-600 shadow-sm'}`}
                                        >
                                            <i className="fa-solid fa-fire mr-1"></i> فعل (إنجاز)
                                        </button>
                                    </div>
                                    
                                    {action.status === 'correct' && <p className="text-emerald-600 text-sm font-black text-center animate-in zoom-in">صح عليك! كفو 👏</p>}
                                    {action.status === 'wrong' && <p className="text-rose-600 text-sm font-black text-center animate-in zoom-in">غلط! لا تقص على روحك 😅</p>}
                                </div>
                            ))}
                        </div>

                        {gameFinished && (
                            <div className="bg-slate-900 text-white p-8 rounded-3xl text-center mb-8 pop-in shadow-xl relative overflow-hidden">
                                <div className="relative z-10">
                                    <div className="text-6xl mb-4">
                                        {score === actions.length ? '🏆' : score >= 4 ? '🔥' : '🤡'}
                                    </div>
                                    <h4 className="text-2xl font-black mb-2">
                                        {score === actions.length ? 'أنت وحش الإنجاز!' : score >= 4 ? 'مستواك حلو بس ركز!' : 'ملك الوهم والتخطيط!'}
                                    </h4>
                                    <p className="text-slate-300 font-medium mb-6">يبت {score} من {actions.length} صح. تذكر دايماً: دقيقة وحدة من الفعل أحسن من شهر تخطيط.</p>
                                    <button onClick={resetGame} className="bg-sky-500 hover:bg-sky-600 text-white px-6 py-2 rounded-full font-bold transition-colors">
                                        <i className="fa-solid fa-rotate-right mr-2"></i> العب مرة ثانية
                                    </button>
                                </div>
                            </div>
                        )}

                        <div className="bg-sky-50 border-r-4 border-sky-500 p-5 rounded-2xl flex gap-4 items-center mt-8 shadow-sm">
                            <i className="fa-solid fa-link text-sky-500 text-3xl"></i>
                            <div>
                                <h5 className="font-black text-sky-900 mb-1 text-lg">🔗 الربط مع المفهوم الياي:</h5>
                                <p className="text-slate-700 text-sm md:text-base font-medium leading-relaxed">فهمنا اللعبة! التخطيط الطويل ماله فايدة، المهم تبدأ بالفعل! زين، مرات الفعل يكون صعب وثقيل ونتعايز نسويه، شلون نسهله ونخليه يزلق؟ الجواب بـ (قانون الكسل العالمي) بالصفحة الياية.</p>
                            </div>
                        </div>
                    </div>
                </div>
            );

            const renderModule2 = () => (
                <div className="animate-in space-y-6 md:space-y-8">
                    <div className="bg-orange-600 text-white p-6 md:p-8 rounded-3xl shadow-xl relative overflow-hidden border border-orange-500">
                        <div className="absolute top-0 left-0 w-64 h-64 bg-amber-400 rounded-full mix-blend-screen filter blur-[80px] opacity-30 pointer-events-none"></div>
                        <h2 className="text-2xl md:text-3xl font-black mb-4 flex items-center gap-3 relative z-10">
                            <i className="fa-solid fa-sliders text-amber-200"></i> قانون الكسل العالمي!
                        </h2>
                        <div className="bg-black/10 p-5 rounded-2xl border border-white/20 relative z-10 flex gap-4 items-start backdrop-blur-sm">
                            <i className="fa-solid fa-bed text-amber-200 text-3xl mt-1"></i>
                            <p className="text-orange-50 text-base md:text-lg leading-relaxed font-medium">
                                اعترف: الإنسان بطبعه يدور الراحة ويحب الكسل! الكاتب يقولك لا تحارب هالشي، بل استغله لصالحك. 
                                <strong className="text-white bg-orange-800/50 px-2 rounded">قلل الاحتكاك (الخطوات) للشي الزين، وزيد الخطوات للشي الشين.</strong>
                            </p>
                        </div>
                    </div>

                    <div className="grid lg:grid-cols-2 gap-6">
                        {/* Reduce Friction */}
                        <div className="bg-white p-6 md:p-8 rounded-3xl border border-slate-200 shadow-sm flex flex-col hover:border-emerald-300 transition-colors">
                            <div className="flex items-center gap-4 border-b border-slate-100 pb-4 mb-5">
                                <div className="bg-emerald-100 text-emerald-600 w-14 h-14 rounded-2xl flex items-center justify-center text-2xl shadow-sm shrink-0">
                                    <i className="fa-solid fa-down-long"></i>
                                </div>
                                <div>
                                    <h3 className="font-black text-slate-800 text-xl">قلل خطوات العادة الزينة</h3>
                                    <p className="text-xs text-slate-500 font-medium">خلها أسهل من شرب الماي!</p>
                                </div>
                            </div>
                            
                            <div className="space-y-4 mt-auto">
                                <div>
                                    <label className="block text-sm font-bold text-slate-600 mb-2">العادة الزينة اللي تبي تسهلها:</label>
                                    <input type="text" placeholder="مثال: أجهز لبس النادي عند باب غرفتي" value={friction.good} onChange={e => setFriction({...friction, good: e.target.value})} className="w-full p-4 rounded-xl border border-slate-200 outline-none focus:border-emerald-500 focus:bg-white bg-slate-50 transition-colors font-bold text-base"/>
                                </div>
                                {/* Quick Tags */}
                                <div className="flex flex-wrap gap-2">
                                    <span className="text-xs font-bold text-slate-400 mt-1 mr-1">اقتراحات:</span>
                                    <button onClick={() => setFriction({...friction, good: 'أجهز لبس النادي وأحطه عند باب الدار من بالليل'})} className="text-xs bg-slate-100 hover:bg-emerald-100 hover:text-emerald-700 text-slate-600 px-3 py-1.5 rounded-lg font-medium transition-colors border border-slate-200">لبس النادي</button>
                                    <button onClick={() => setFriction({...friction, good: 'أقصص فواكه وأحطها بعلبة بالثلاجة عشان آكلها بسرعة'})} className="text-xs bg-slate-100 hover:bg-emerald-100 hover:text-emerald-700 text-slate-600 px-3 py-1.5 rounded-lg font-medium transition-colors border border-slate-200">فواكه جاهزة</button>
                                    <button onClick={() => setFriction({...friction, good: 'أبطل الكتاب وأخليه مفتوح على مخدتي'})} className="text-xs bg-slate-100 hover:bg-emerald-100 hover:text-emerald-700 text-slate-600 px-3 py-1.5 rounded-lg font-medium transition-colors border border-slate-200">كتاب عالمخدة</button>
                                    <button onClick={() => setFriction({...friction, good: 'أحط دعاء زيارة عاشوراء مفتوح على جنب سريري'})} className="text-xs bg-slate-100 hover:bg-emerald-100 hover:text-emerald-700 text-slate-600 px-3 py-1.5 rounded-lg font-medium transition-colors border border-slate-200">زيارة عاشوراء جنب السرير</button>
                                </div>
                                <p className="text-sm text-emerald-800 font-bold bg-emerald-50 p-4 rounded-xl border border-emerald-100 leading-relaxed"><i className="fa-solid fa-check-circle mr-1 text-emerald-500"></i> جذي أنت شلت عقبة التجهيز، وصار الشي بويْهك جاهز!</p>
                            </div>
                        </div>

                        {/* Increase Friction */}
                        <div className="bg-white p-6 md:p-8 rounded-3xl border border-slate-200 shadow-sm flex flex-col hover:border-rose-300 transition-colors">
                            <div className="flex items-center gap-4 border-b border-slate-100 pb-4 mb-5">
                                <div className="bg-rose-100 text-rose-600 w-14 h-14 rounded-2xl flex items-center justify-center text-2xl shadow-sm shrink-0">
                                    <i className="fa-solid fa-up-long"></i>
                                </div>
                                <div>
                                    <h3 className="font-black text-slate-800 text-xl">زيد خطوات العادة الشينة</h3>
                                    <p className="text-xs text-slate-500 font-medium">حط بينك وبينها مليون عقبة!</p>
                                </div>
                            </div>
                            
                            <div className="space-y-4 mt-auto">
                                <div>
                                    <label className="block text-sm font-bold text-slate-600 mb-2">العادة الشينة اللي تبي تصعبها:</label>
                                    <input type="text" placeholder="مثال: أمسح تطبيق المطاعم وأخش بطاقتي" value={friction.bad} onChange={e => setFriction({...friction, bad: e.target.value})} className="w-full p-4 rounded-xl border border-slate-200 outline-none focus:border-rose-500 focus:bg-white bg-slate-50 transition-colors font-bold text-base"/>
                                </div>
                                {/* Quick Tags */}
                                <div className="flex flex-wrap gap-2">
                                    <span className="text-xs font-bold text-slate-400 mt-1 mr-1">اقتراحات:</span>
                                    <button onClick={() => setFriction({...friction, bad: 'أفصل واير السوني وأخشه بالكبت وقت الامتحانات'})} className="text-xs bg-slate-100 hover:bg-rose-100 hover:text-rose-700 text-slate-600 px-3 py-1.5 rounded-lg font-medium transition-colors border border-slate-200">خش واير السوني</button>
                                    <button onClick={() => setFriction({...friction, bad: 'أحط باسورد طويل ومعقد حق الانستغرام وأسوي تسجيل خروج'})} className="text-xs bg-slate-100 hover:bg-rose-100 hover:text-rose-700 text-slate-600 px-3 py-1.5 rounded-lg font-medium transition-colors border border-slate-200">باسورد معقد للتطبيقات</button>
                                </div>
                                <p className="text-sm text-rose-800 font-bold bg-rose-50 p-4 rounded-xl border border-rose-100 leading-relaxed"><i className="fa-solid fa-shield mr-1 text-rose-500"></i> جذي إذا اشتهيت تسويها، بتتعايز تطوف هالعقبات، وراح تبطل وتريح!</p>
                            </div>
                        </div>
                    </div>

                    <div className="my-2 p-6 md:p-10 border-t-2 border-b-2 border-double border-amber-700/40 bg-[#fbf6ea] relative">
                        <div className="text-center text-amber-700/70 text-xs tracking-[0.4em] mb-5 font-bold">❋ مِن أقوالِ أهلِ البيت ❋</div>
                        <p style={{fontFamily: "'Amiri', serif"}} className="text-xl md:text-2xl leading-loose text-center text-stone-800 mb-5">
                            «أُتي أمير المؤمنين (عليه السلام) بخوان فالوذج فوضع بين يديه ونظر إلى صفائه وحسنه، فوجأ بإصبعه فيه حتى بلغ أسفله ثم سلّها ولم يأخذ منه شيئاً وتلمّظ إصبعه، وقال: إن الحلال طيّب وما هو بحرام ولكني أكره أن أعوّد نفسي ما لم أعوّدها، إرفعوه عني، فرفعوه.»
                        </p>
                        <p className="text-center text-sm md:text-base font-bold text-amber-800 mb-1">عن حبّة العرني قال</p>
                        <p className="text-center text-xs md:text-sm text-stone-500 mb-5">(المحاسن، للبرقي، ج٢ ص٤٠٩)</p>
                        <p className="text-xs text-amber-700 font-bold text-center mb-2">📖 من الشروح: السيد حسين نجيب محمد</p>
                        <p className="text-sm md:text-base text-stone-600 leading-relaxed border-t border-amber-700/20 pt-5 text-center">
                            في كتابه "الشفاء في الغذاء في طب النبي والأئمة (عليهم السلام)" (ص٥٣٣-٥٣٦): يُظهر هذا الموقف مبدأً تربوياً إسلامياً، وهو الامتناع عما لم يعتده الإنسان حتى لو كان مباحاً؛ فقد رفع الإمام علي نفسه عن الانجذاب للملذات الزائدة، مفضلاً الزهد البسيط على الترف المادي، مما يعكس التزامه بنمط حياة متقشف يشبه سيرة النبي (صلى الله عليه وآله).
                        </p>
                    </div>

                    <div className="bg-orange-50 border-r-4 border-orange-500 p-5 md:p-6 rounded-2xl flex gap-4 items-center shadow-sm mt-8">
                        <i className="fa-solid fa-link text-orange-500 text-3xl"></i>
                        <div>
                            <h5 className="font-black text-orange-800 mb-1 text-lg">🔗 الربط مع المفهوم الياي:</h5>
                            <p className="text-slate-700 text-sm md:text-base font-medium leading-relaxed">سهلناها وقللنا الخطوات، بس مرات مجرد التفكير بإنك راح تدرس "ساعتين" أو تتمرن يخليك تكنسل كل شي! شلون نقنع مخنا يبدأ بأصعب الشغلات بدون خوف؟ الحل باختراع اسمه (قاعدة الدقيقتين).</p>
                        </div>
                    </div>
                </div>
            );

            const renderModule3 = () => (
                <div className="animate-in space-y-6 md:space-y-8">
                    <div className="bg-teal-700 text-white p-6 md:p-8 rounded-3xl shadow-xl relative overflow-hidden border border-teal-600">
                        <div className="absolute top-0 right-0 w-64 h-64 bg-teal-400 rounded-full mix-blend-screen filter blur-[80px] opacity-30 pointer-events-none"></div>
                        <h2 className="text-2xl md:text-3xl font-black mb-4 flex items-center gap-3 relative z-10">
                            <i className="fa-solid fa-stopwatch text-teal-200"></i> قاعدة الدقيقتين ⏱️ (قص على مخك)
                        </h2>
                        <div className="bg-white/10 p-5 rounded-2xl border border-white/20 relative z-10 flex gap-4 items-start backdrop-blur-sm">
                            <i className="fa-solid fa-wand-magic-sparkles text-teal-200 text-3xl mt-1"></i>
                            <p className="text-teal-50 text-base md:text-lg leading-relaxed font-medium">
                                مخك يخاف من الشغلات الكبيرة. كلمة "بدرس حق الفاينل" تخرع! بس "ببطل الدفتر وبس" سهلة حيل. 
                                دايماً صغر أي عادة يديدة وخليها <strong className="text-white bg-teal-800/60 px-2 py-0.5 rounded">تاخذ دقيقتين بس!</strong> الهدف مو الإنجاز، الهدف إنك تكتسب عادة (الحضور والبدء).
                            </p>
                        </div>
                    </div>

                    <div className="bg-white p-6 md:p-8 rounded-3xl border border-slate-200 shadow-sm flex flex-col items-center">
                        <div className="w-full border-b border-slate-100 pb-5 mb-6 flex items-center justify-between">
                            <h3 className="font-bold text-slate-800 text-xl md:text-2xl"><i className="fa-solid fa-compress text-teal-500 mx-2"></i> ماكينة تصغير الأهداف العِملاقة:</h3>
                            <i className="fa-solid fa-gears text-3xl text-slate-300 gear-spin hidden md:block"></i>
                        </div>
                        
                        <div className="w-full space-y-4 mb-8">
                            <div className="bg-slate-50 p-6 rounded-2xl border-2 border-slate-200 transition-all hover:border-teal-200 hover:shadow-md">
                                <label className="block text-sm font-bold text-slate-600 mb-3"><i className="fa-solid fa-mountain mr-1 text-slate-400"></i> شنو هدفك الكبير اللي يخرع ويتعب؟</label>
                                <input 
                                    type="text" 
                                    placeholder="مثال: أبي أقرأ كتاب 300 صفحة / بركض 5 كيلو / بدرس 3 ساعات" 
                                    value={bigGoal} 
                                    onChange={e => {setBigGoal(e.target.value); setSmallGoal('');}} 
                                    className="w-full p-4 rounded-xl border border-slate-300 bg-white outline-none focus:border-teal-500 font-bold text-base md:text-lg transition-colors"
                                />
                            </div>

                            <div className="flex justify-center relative z-10 py-4">
                                <button 
                                    onClick={shrinkGoal}
                                    disabled={!bigGoal || isShrinking}
                                    className="bg-gradient-to-r from-teal-500 to-emerald-500 text-white px-8 py-4 rounded-full font-black text-lg shadow-lg hover:from-teal-600 hover:to-emerald-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all hover:scale-105 active:scale-95 flex items-center gap-3 border-4 border-white"
                                >
                                    {isShrinking ? <i className="fa-solid fa-spinner fa-spin text-xl"></i> : <i className="fa-solid fa-compress text-xl"></i>}
                                    {isShrinking ? 'جاري تصغير الهدف ومعالجته...' : 'صغّر الهدف الحين!'}
                                </button>
                            </div>

                            {smallGoal && (
                                <div className={`bg-teal-50 p-6 md:p-8 rounded-2xl border-2 border-teal-400 text-center shadow-inner relative overflow-hidden ${isShrinking ? '' : 'shrink-anim'}`}>
                                    <div className="absolute top-0 right-0 w-32 h-32 bg-teal-200 rounded-full mix-blend-multiply filter blur-2xl opacity-50"></div>
                                    <h4 className="text-sm font-bold text-teal-700 mb-4 uppercase tracking-widest"><i className="fa-solid fa-check-circle"></i> النسخة السهلة المبرمجة:</h4>
                                    <p className="text-2xl md:text-3xl font-black text-teal-900 leading-relaxed relative z-10 drop-shadow-sm">
                                        "{smallGoal}"
                                    </p>
                                    <p className="text-teal-700 font-bold mt-5 text-sm md:text-base bg-white/60 p-3 rounded-xl border border-teal-200 inline-block relative z-10 shadow-sm">
                                        بمجرد ما تبدأ وتطوف الدقيقتين، مخك راح يندمج وتكمل غصبن عليك! (السحب أسهل من الدفع)
                                    </p>
                                </div>
                            )}
                        </div>

                        <div className="w-full my-2 p-6 md:p-10 border-t-2 border-b-2 border-double border-amber-700/40 bg-[#fbf6ea] relative">
                            <div className="text-center text-amber-700/70 text-xs tracking-[0.4em] mb-5 font-bold">❋ مِن أقوالِ أهلِ البيت ❋</div>
                            <p style={{fontFamily: "'Amiri', serif"}} className="text-xl md:text-2xl leading-loose text-center text-stone-800 mb-5">
                                «ذلّلوا أنفسكم بترك العادات، وقودوها إلى فعل الطاعات، وحمّلوها أعباء المغارم، وحلّوها بفعل المكارم، وصونوها عن دنس المآثم.»
                            </p>
                            <p className="text-center text-sm md:text-base font-bold text-amber-800 mb-1">عن الإمام علي (عليه السلام)</p>
                            <p className="text-center text-xs md:text-sm text-stone-500 mb-5">(تصنيف غرر الحكم ودرر الكلم، ح٤٧٩٧)</p>
                            <p className="text-xs text-amber-700 font-bold text-center mb-2">المعنى الظاهر:</p>
                            <p className="text-sm md:text-base text-stone-600 leading-relaxed border-t border-amber-700/20 pt-5 text-center">
                                يعني ليّن نفسك وسهّل عليها تنقاد لك بإنك تترك العادات الشينة، وبعدها قودها لفعل الطاعات، وعوّدها تتحمّل تعب العطاء، وزيّنها بالأخلاق الحلوة، واحمها من الذنوب. فترك العادة الشينة هو أول خطوة عشان نفسك تمشي ورا الخير.
                            </p>
                        </div>

                        <div className="w-full bg-teal-50 border-r-4 border-teal-500 p-5 md:p-6 rounded-2xl flex gap-4 items-center shadow-sm">
                            <i className="fa-solid fa-link text-teal-500 text-3xl"></i>
                            <div>
                                <h5 className="font-black text-teal-800 mb-1 text-lg">🔗 الربط مع المفهوم الياي:</h5>
                                <p className="text-slate-700 text-sm md:text-base font-medium leading-relaxed">صغرنا العادة وخليناها تافهة وسهلة! بس تدري إن في عادات تقدر تسويها <strong className="text-teal-800 font-bold">بدون لا تسويها؟</strong> شلون؟ استخدم التكنولوجيا عشان تقفل على روحك وترتاح طول العمر.. خل نشوف (هكر العادات) بالصفحة الياية!</p>
                            </div>
                        </div>
                    </div>
                </div>
            );

            const renderModule4 = () => (
                <div className="animate-in space-y-6 md:space-y-8">
                    <div className="bg-violet-900 text-white p-6 md:p-8 rounded-3xl shadow-xl relative overflow-hidden border border-violet-800">
                        <div className="absolute top-0 left-0 w-64 h-64 bg-violet-500 rounded-full mix-blend-screen filter blur-[80px] opacity-20 pointer-events-none"></div>
                        <h2 className="text-2xl md:text-3xl font-black mb-4 flex items-center gap-3 relative z-10">
                            <i className="fa-solid fa-microchip text-violet-400"></i> أتمتة حياتك (هكر العادات) 👾
                        </h2>
                        <div className="bg-white/10 p-5 rounded-2xl border border-white/20 relative z-10 flex gap-4 items-start backdrop-blur-sm">
                            <i className="fa-solid fa-robot text-violet-300 text-3xl mt-1"></i>
                            <p className="text-violet-50 text-base md:text-lg leading-relaxed font-medium">
                                أقوى طريقة عشان تضمن التزامك هي إنك تستخدم التكنولوجيا أو تتخذ <strong className="text-white bg-violet-500/50 px-2 py-0.5 rounded">قرار واحد بس يريحك طول العمر</strong>. 
                                جذي أنت تسحب القرار من يد "إرادتك الضعيفة" وتخليه يشتغل بروحه أوتوماتيك!
                            </p>
                        </div>
                    </div>

                    <div className="bg-white p-6 md:p-8 rounded-3xl border border-slate-200 shadow-sm flex flex-col lg:flex-row gap-8">
                        
                        <div className="flex-1 space-y-6">
                            <div>
                                <h3 className="font-bold text-slate-800 text-xl md:text-2xl mb-2"><i className="fa-solid fa-toggle-on text-violet-500 mx-2"></i> لوحة تحكم حياتك:</h3>
                                <p className="text-sm text-slate-500 font-medium">فعل الأدوات اللي تبي تشغلها عشان تقفل على روحك وتجبر نفسك عالصح:</p>
                            </div>
                            
                            <div className="space-y-3">
                                {autoTools.map(tool => (
                                    <div key={tool.id} className={`flex items-center justify-between p-4 rounded-xl border-2 transition-all cursor-pointer
                                        ${tool.checked ? 'border-violet-500 bg-violet-50 shadow-sm' : 'border-slate-200 bg-slate-50 hover:bg-slate-100 hover:border-violet-200'}
                                    `} onClick={() => toggleAuto(tool.id)}>
                                        <span className={`font-bold text-sm md:text-base w-4/5 leading-relaxed ${tool.checked ? 'text-violet-900' : 'text-slate-700'}`}>{tool.text}</span>
                                        
                                        {/* Custom Toggle Switch */}
                                        <div className="relative inline-block w-12 mr-3 align-middle select-none transition duration-200 ease-in shrink-0">
                                            <input type="checkbox" checked={tool.checked} readOnly className="toggle-checkbox absolute block w-6 h-6 rounded-full bg-white border-4 appearance-none cursor-pointer z-10 top-0 transition-all duration-300"/>
                                            <label className={`toggle-label block overflow-hidden h-6 rounded-full cursor-pointer transition-colors duration-300 ${tool.checked ? 'bg-violet-500' : 'bg-slate-300'}`}></label>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="w-full lg:w-1/3 bg-slate-900 p-6 md:p-8 rounded-3xl text-center shadow-xl border border-violet-500/30 relative overflow-hidden flex flex-col justify-center">
                            <i className="fa-solid fa-shield-halved absolute -right-4 -bottom-4 text-8xl text-violet-500 opacity-10 pointer-events-none"></i>
                            
                            <div className="relative z-10 mb-6">
                                <div className="text-6xl mb-4 transition-transform duration-300">
                                    {rank.emoji}
                                </div>
                                <h4 className="text-white font-black text-xl mb-1">رتبتك كـ "هكر":</h4>
                                <p className={`text-xl font-black transition-colors duration-300 ${rank.color}`}>
                                    {rank.label}
                                </p>
                            </div>

                            <div className="bg-slate-800 p-4 rounded-xl border border-slate-700 relative z-10">
                                <p className="text-violet-200 font-medium text-sm leading-relaxed">لما تقفل انستغرام ببرنامج، ما راح تحتاج "تقاوم" عشان ما تبطله وقت الدراسة، لأن أصلاً مقفول! أنت جذي شريت راحتك وحطيت مستقبلك بيد التكنولوجيا مو بيد مزاجك.</p>
                            </div>
                        </div>
                    </div>

                    <div className="bg-violet-50 border-r-4 border-violet-500 p-5 md:p-6 rounded-2xl flex gap-4 items-center shadow-sm mt-8">
                        <i className="fa-solid fa-link text-violet-500 text-3xl"></i>
                        <div>
                            <h5 className="font-black text-violet-800 mb-1 text-lg">🔗 الربط مع المفهوم الياي:</h5>
                            <p className="text-slate-700 text-sm md:text-base font-medium leading-relaxed">كفو! قللنا الخطوات للزين، وزدناها للشين، وصغرنا العادات لي دقيقتين، وقفلنا على روحنا بالبرامج. باقي نقلب القانون ونصعّب الشين، وبعدها نوقع (وثيقة السهولة) ونختم القانون الثالث!</p>
                        </div>
                    </div>
                </div>
            );

            const renderModule5 = () => (
                <div className="animate-in zoom-in-95 duration-500 space-y-6">
                    <div className="bg-gradient-to-br from-slate-900 via-sky-900 to-teal-900 text-white p-8 md:p-12 rounded-3xl shadow-2xl relative overflow-hidden border border-teal-500/50">
                        <div className="absolute top-0 right-0 w-full h-1 bg-gradient-to-r from-transparent via-white to-transparent opacity-30 pointer-events-none"></div>
                        <div className="absolute bottom-0 left-0 w-64 h-64 bg-emerald-500 rounded-full mix-blend-screen filter blur-[100px] opacity-30 pointer-events-none"></div>
                        
                        <div className="text-center relative z-10 mb-10">
                            <div className="inline-flex bg-white/10 p-5 rounded-full mb-5 shadow-xl backdrop-blur-sm border border-white/20">
                                <i className="fa-solid fa-file-signature text-6xl text-amber-400 drop-shadow-md"></i>
                            </div>
                            <h2 className="text-3xl md:text-4xl font-black mb-3 text-transparent bg-clip-text bg-gradient-to-r from-teal-300 to-emerald-300 py-2 leading-relaxed">وثيقة السهولة! 📜</h2>
                            <p className="text-sky-200 text-base md:text-lg font-medium">أنت طبقت القانون الثالث (خلها سهلة) باحترافية. هذي خطتك الجاهزة للتنفيذ من باجر:</p>
                        </div>

                        <div className="grid md:grid-cols-2 gap-6 relative z-10 max-w-4xl mx-auto">
                            <div className="bg-slate-900/60 backdrop-blur-md border border-amber-500/30 p-6 md:p-8 rounded-2xl hover:bg-slate-800/80 transition-colors shadow-lg">
                                <h4 className="text-amber-400 font-bold mb-4 flex items-center gap-2 text-xl"><i className="fa-solid fa-sliders"></i> قانون الكسل:</h4>
                                <p className="text-white text-base md:text-lg leading-relaxed font-medium">عشان ألتزم راح أخليها سهلة بـ: <br/><strong className="text-emerald-300">"{friction.good || '[تجهيز العادة الزينة]'}"</strong>.<br/><br/> وعشان أقطع الشين راح أصعبه بـ: <br/><strong className="text-rose-300">"{friction.bad || '[تصعيب العادة الشينة]'}"</strong>.</p>
                            </div>
                            
                            <div className="bg-slate-900/60 backdrop-blur-md border border-teal-500/30 p-6 md:p-8 rounded-2xl hover:bg-slate-800/80 transition-colors shadow-lg">
                                <h4 className="text-teal-400 font-bold mb-4 flex items-center gap-2 text-xl"><i className="fa-solid fa-stopwatch"></i> قاعدة الدقيقتين:</h4>
                                <p className="text-white text-base md:text-lg leading-relaxed font-medium">بدال لا أخاف من الهدف الكبير <span className="text-slate-400 text-sm">({bigGoal || '...'})</span>، راح أقص على مخي وأبدأ بالنسخة المصغرة: <br/><strong className="text-teal-300 bg-teal-500/20 px-2 py-1 rounded inline-block mt-3 border border-teal-500/30 shadow-sm">"{smallGoal || '[النسخة المصغرة]'}"</strong>.</p>
                            </div>

                            <div className="bg-slate-900/60 backdrop-blur-md border border-violet-500/30 p-6 md:p-8 rounded-2xl md:col-span-2 hover:bg-slate-800/80 transition-colors shadow-lg">
                                <div className="flex justify-between items-center mb-5 border-b border-white/10 pb-4">
                                    <h4 className="text-violet-300 font-black flex items-center gap-2 text-xl"><i className="fa-solid fa-lock"></i> هكر العادات (الأتمتة):</h4>
                                    <span className="bg-violet-500 text-white text-xs font-bold px-3 py-1 rounded-full shadow-sm">رتبتك: {rank.label} {rank.emoji}</span>
                                </div>
                                <div className="grid md:grid-cols-2 gap-4">
                                    {autoTools.map(tool => tool.checked && (
                                        <div key={tool.id} className="bg-violet-900/40 p-4 rounded-xl border border-violet-500/50 shadow-inner">
                                            <p className="text-white font-medium text-sm md:text-base"><i className="fa-solid fa-check-circle text-emerald-400 mr-2"></i> {tool.text}</p>
                                        </div>
                                    ))}
                                    {autoScore === 0 && (
                                        <p className="text-slate-400 italic md:col-span-2 text-center p-4 bg-white/5 rounded-xl border border-white/5">ما اخترت أدوات أتمتة للحين. راح تعتمد على إرادتك بس!</p>
                                    )}
                                </div>
                            </div>
                        </div>

                        <div className="no-print mt-12 relative z-10">

                            <ShareCard theme="sky" fileName="wathiqat-al-suhoola" title="وثيقة السهولة 📜" subtitle="القانون الثالث: خلها سهلة"
                                lines={[
                                    { label: 'بسهّل العادة الزينة', value: friction.good },
                                    { label: 'وبصعّب العادة الشينة', value: friction.bad },
                                    { label: 'قاعدة الدقيقتين', value: smallGoal },
                                    { label: 'أجهزة التزامي (خلها صعبة)', value: [...(inv.devices || []), inv.own].filter(Boolean).join(' • ') },
                                    { label: `رتبتي كهكر: ${rank.label}`, value: autoTools.filter(t => t.checked).map(t => t.text.replace(/\s*\S+$/, '')).join(' • ') },
                                ]}
                                disabled={!friction.good && !friction.bad && !smallGoal && autoScore === 0}
                                disabledHint="عبّ الخطوات اللي طافت عشان تطلع بطاقتك." />

                        </div>
                    </div>
                </div>
            );

            return <LessonShell page="third-law" badge="القانون الثالث: خلها سهلة" modules={modules} render={(id) => [null, renderModule1, renderModule2, renderModule3, renderModule4, () => <Invert3 inv={inv} setInv={setInv} />, renderModule5][id]()} quiz={QUIZ} next={{ href: 'fourth-law.html', label: 'القانون الرابع' }} finishTitle="القانون الثالث" />;
        };

createRoot(document.getElementById('root')).render(<App />);
