import React, { useState, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { makePersist, LessonShell, ShareCard, Hadith, burst } from '../shared.jsx';
import { Invert1, DiderotCard, PaperClipCard } from '../invert.jsx';
import { QUIZ } from './quiz-first-law.js';

const useP = makePersist('first-law');

        

        const App = () => {
            

            // --- Module 1 State (Scorecard & Health Meter) ---
            const [habits, setHabits] = useP('habits', [
                { id: 1, text: 'أشرب قلاص ماي أول ما أقوم 💧', type: '+' },
                { id: 2, text: 'أجيك تيك توك وأنا بالفراش 📱', type: '-' },
                { id: 3, text: 'أفرش أسناني 🪥', type: '=' },
                { id: 4, text: 'أصلي صلاة الليل قبل الفجر 🌙', type: '+' },
                { id: 5, text: 'أستغفر قبل ما أنام 🤲', type: '+' }
            ]);
            const [newHabit, setNewHabit] = useState('');

            const addHabit = (e) => {
                e.preventDefault();
                if(!newHabit.trim()) return;
                setHabits([...habits, { id: Date.now(), text: newHabit.trim(), type: '=' }]);
                setNewHabit('');
            };

            const setType = (id, type) => {
                setHabits(habits.map(h => h.id === id ? { ...h, type } : h));
            };

            const removeHabit = (id) => {
                setHabits(habits.filter(h => h.id !== id));
            };

            // Calculate Health Score for Module 1
            const calculateHealth = () => {
                let score = 0;
                habits.forEach(h => {
                    if (h.type === '+') score += 20;
                    if (h.type === '-') score -= 20;
                });
                return Math.max(-50, Math.min(50, score)); // Keep between -50 and +50
            };
            const healthScore = calculateHealth();
            const gaugeValue = ((healthScore + 50) / 100) * 100;

            // --- Module 2 State (Intention / Terminal) ---
            const [intention, setIntention] = useP('intention', { action: '', time: '', location: '' });

            // --- Module 3 State (Stacking) ---
            const [stacking, setStacking] = useP('stacking', { current: '', newAction: '' });

            // --- Module 4 State (Environment) ---
            const [env, setEnv] = useP('env', { goodCue: '', badCue: '' });

            const [inv, setInv] = useP('invert', { habit: '', cue: '', hide: '' });

            const modules = [
                { id: 1, title: 'صيد روحك!', subtitle: 'الطيار الآلي', icon: 'fa-user-secret' },
                { id: 2, title: 'برمجة المخ', subtitle: 'أوامر واضحة', icon: 'fa-terminal' },
                { id: 3, title: 'نظام اللزقة', subtitle: 'المغناطيس', icon: 'fa-magnet' },
                { id: 4, title: 'هندسة الدار', subtitle: 'البيئة تغلب', icon: 'fa-couch' },
                { id: 5, title: 'اقلب القانون', subtitle: 'خلها مخفية', icon: 'fa-eye-slash' },
                { id: 6, title: 'وثيقة التغيير', subtitle: 'الخلاصة', icon: 'fa-file-signature' },
            ];

            const renderModule1 = () => (
                <div className="animate-in space-y-6 md:space-y-8">
                    <div className="bg-indigo-900 text-white p-6 md:p-8 rounded-3xl shadow-xl relative overflow-hidden border border-indigo-800">
                        <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500 rounded-full mix-blend-screen filter blur-[80px] opacity-20 pointer-events-none"></div>
                        <h2 className="text-2xl md:text-3xl font-black mb-4 flex items-center gap-3 relative z-10">
                            <i className="fa-solid fa-user-secret text-indigo-400"></i> صيد روحك! (رادار العادات)
                        </h2>
                        <div className="bg-white/10 p-5 rounded-2xl border border-white/20 relative z-10 flex gap-4 items-start backdrop-blur-sm">
                            <i className="fa-solid fa-robot text-indigo-300 text-3xl mt-1"></i>
                            <p className="text-indigo-50 text-base md:text-lg leading-relaxed font-medium">
                                تدري إن نص شغلاتك اليومية تسويها وأنت "مو حاس"؟ مخك شغال على نظام الطيار الآلي! 
                                عشان تغير أي عادة، الخطوة الأولى مو إنك تسوي جدول، الخطوة الأولى إنك <strong className="text-white bg-indigo-500/40 px-2 py-0.5 rounded">"تصير واعي"</strong> وتصيد روحك!
                            </p>
                        </div>
                    </div>

                    <div className="bg-white p-6 md:p-8 rounded-3xl border border-slate-200 shadow-sm flex flex-col lg:flex-row gap-8">
                        
                        <div className="flex-1 w-full space-y-4">
                            <h3 className="font-bold text-slate-800 text-lg md:text-xl mb-2"><i className="fa-solid fa-clipboard-list text-indigo-500 mx-2"></i> بطاقة تقييم روتينك:</h3>
                            <p className="text-sm text-slate-500 mb-4 font-medium">قيم يومك: إيجابية (+) تنفعك، سلبية (-) تضرك، محايدة (=) عادية.</p>
                            
                            <div className="space-y-3 mb-6 max-h-[300px] overflow-y-auto pr-2 custom-scroll">
                                {habits.map(habit => (
                                    <div key={habit.id} className={`flex flex-col md:flex-row md:items-center justify-between p-4 rounded-xl border-2 transition-all gap-3
                                        ${habit.type === '+' ? 'border-emerald-300 bg-emerald-50' : habit.type === '-' ? 'border-rose-300 bg-rose-50' : 'border-slate-200 bg-slate-50 hover:border-indigo-200'}
                                    `}>
                                        <span className={`font-bold text-base md:text-lg ${habit.type === '+' ? 'text-emerald-800' : habit.type === '-' ? 'text-rose-800' : 'text-slate-700'}`}>{habit.text}</span>
                                        <div className="flex items-center gap-2 self-end md:self-auto shrink-0">
                                            <button onClick={() => setType(habit.id, '+')} className={`w-9 h-9 md:w-10 md:h-10 rounded-lg font-black text-lg transition-all ${habit.type === '+' ? 'bg-emerald-500 text-white shadow-md scale-110' : 'bg-slate-200 text-slate-400 hover:bg-emerald-200'}`}>+</button>
                                            <button onClick={() => setType(habit.id, '=')} className={`w-9 h-9 md:w-10 md:h-10 rounded-lg font-black text-lg transition-all ${habit.type === '=' ? 'bg-slate-500 text-white shadow-md scale-110' : 'bg-slate-200 text-slate-400 hover:bg-slate-300'}`}>=</button>
                                            <button onClick={() => setType(habit.id, '-')} className={`w-9 h-9 md:w-10 md:h-10 rounded-lg font-black text-lg transition-all ${habit.type === '-' ? 'bg-rose-500 text-white shadow-md scale-110' : 'bg-slate-200 text-slate-400 hover:bg-rose-200'}`}>-</button>
                                            <button onClick={() => removeHabit(habit.id)} className="w-9 h-9 md:w-10 md:h-10 rounded-lg text-slate-400 hover:text-rose-500 transition-colors"><i className="fa-solid fa-trash text-sm"></i></button>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <form onSubmit={addHabit} className="flex gap-2">
                                <input 
                                    type="text" 
                                    placeholder="مثال: أطلب قهوة / ألعب سوني / أقرأ كتاب..." 
                                    value={newHabit}
                                    onChange={(e) => setNewHabit(e.target.value)}
                                    className="flex-1 p-3 md:p-4 rounded-xl border border-slate-300 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 bg-white transition-all font-medium text-sm md:text-base"
                                />
                                <button type="submit" className="bg-indigo-600 text-white px-4 md:px-6 rounded-xl font-bold hover:bg-indigo-700 shadow-md transition-colors flex items-center gap-2 shrink-0">
                                    <span className="hidden md:inline">ضيف عادة</span> <i className="fa-solid fa-plus"></i>
                                </button>
                            </form>
                        </div>

                        {/* Health Meter Widget */}
                        <div className="w-full lg:w-1/3 bg-slate-900 rounded-3xl p-6 text-center flex flex-col justify-center relative overflow-hidden shadow-inner">
                            <h3 className="text-slate-300 font-bold mb-6 relative z-10"><i className="fa-solid fa-heart-pulse text-rose-400 mr-2"></i> مؤشر صحة يومك:</h3>
                            
                            <div className="w-full bg-slate-800 h-6 rounded-full border border-slate-700 overflow-hidden relative z-10 mb-6 flex p-0.5">
                                <div 
                                    className={`h-full rounded-full transition-all duration-700 ease-out
                                        ${healthScore > 0 ? 'bg-emerald-500' : healthScore < 0 ? 'bg-rose-500' : 'bg-slate-400'}
                                    `}
                                    style={{ width: `${gaugeValue}%` }}
                                ></div>
                            </div>
                            
                            <div className="relative z-10 min-h-[6rem] flex items-center justify-center">
                                {healthScore > 0 ? (
                                    <div className="animate-in zoom-in">
                                        <div className="text-4xl mb-2">🚀</div>
                                        <p className="text-emerald-400 font-black text-lg md:text-xl">يومك إيجابي وبطل!</p>
                                        <p className="text-emerald-100/70 text-xs md:text-sm mt-1">عاداتك الزينة أكثر، استمر!</p>
                                    </div>
                                ) : healthScore < 0 ? (
                                    <div className="animate-in zoom-in">
                                        <div className="text-4xl mb-2">📉</div>
                                        <p className="text-rose-400 font-black text-lg md:text-xl">يومك قاعد يضيع!</p>
                                        <p className="text-rose-100/70 text-xs md:text-sm mt-1">لازم نعدل المسار ونقلل العادات الشينة.</p>
                                    </div>
                                ) : (
                                    <div className="animate-in zoom-in">
                                        <div className="text-4xl mb-2">⚖️</div>
                                        <p className="text-slate-300 font-black text-lg md:text-xl">يومك متوازن (عادي)</p>
                                        <p className="text-slate-400 text-xs md:text-sm mt-1">ضيف عادات زينة عشان ترفع الرصيد.</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    <div className="my-2 p-6 md:p-10 border-t-2 border-b-2 border-double border-amber-700/40 bg-[#fbf6ea] relative">
                        <div className="text-center text-amber-700/70 text-xs tracking-[0.4em] mb-5 font-bold">❋ مِن أقوالِ أهلِ البيت ❋</div>
                        <p style={{fontFamily: "'Amiri', serif"}} className="text-xl md:text-2xl leading-loose text-center text-stone-800 mb-5">
                            «العادة طبع ثان.»
                        </p>
                        <p className="text-center text-sm md:text-base font-bold text-amber-800 mb-1">عن الإمام علي (عليه السلام)</p>
                        <p className="text-center text-xs md:text-sm text-stone-500 mb-5">(تصنيف غرر الحكم ودرر الكلم، ح٧٤٧٧)</p>
                        <p className="text-xs text-amber-700 font-bold text-center mb-2">📖 من الشروح: الشيخ صالح الكرباسي</p>
                        <p className="text-sm md:text-base text-stone-600 leading-relaxed border-t border-amber-700/20 pt-5 text-center">
                            استشهد الشيخ صالح الكرباسي بهذه الحكمة (إلى جانب قول الإمام العسكري عليه السلام: "رياضة الجاهل وردّ المعتاد عن عادته كالمعجز") في جوابه عن سؤال "ما هي الوسيلة الناجعة لترك العادات السيئة والقبيحة؟"، مبيّناً إن ترك العادة يحتاج مجاهدة للنفس.
                        </p>
                    </div>

                    <div className="bg-indigo-50 border-r-4 border-indigo-500 p-5 md:p-6 rounded-2xl flex gap-4 items-center shadow-sm">
                        <i className="fa-solid fa-link text-indigo-500 text-3xl"></i>
                        <div>
                            <h5 className="font-black text-indigo-800 mb-1 text-lg">🔗 الربط مع المفهوم الياي:</h5>
                            <p className="text-slate-700 text-sm md:text-base font-medium leading-relaxed">حلو، الحين إنت صرت "واعي" باللي تسويه. شلون الحين ندخل عادة يديدة قوية (مثل الرياضة أو القراءة) بدون لا نعتمد على "المزاج" اللي يوم فوق ويوم تحت؟ الحل بـ (برمجة المخ)!</p>
                        </div>
                    </div>
                </div>
            );

            const renderModule2 = () => (
                <div className="animate-in space-y-6 md:space-y-8">
                    <div className="bg-cyan-900 text-white p-6 md:p-8 rounded-3xl shadow-xl relative overflow-hidden border border-cyan-800">
                        <div className="absolute top-0 left-0 w-64 h-64 bg-cyan-500 rounded-full mix-blend-screen filter blur-[80px] opacity-20 pointer-events-none"></div>
                        <h2 className="text-2xl md:text-3xl font-black mb-4 flex items-center gap-3 relative z-10">
                            <i className="fa-solid fa-terminal text-cyan-400"></i> عط مخك أوامر! (نية التنفيذ)
                        </h2>
                        <div className="bg-white/10 p-5 rounded-2xl border border-white/20 relative z-10 flex gap-4 items-start backdrop-blur-sm">
                            <i className="fa-solid fa-brain text-cyan-300 text-3xl mt-1"></i>
                            <p className="text-cyan-50 text-base md:text-lg leading-relaxed font-medium">
                                أكبر كذبة نقص فيها على روحنا: "باجر ببلش نادي" أو "بقرأ كتب أكثر". مخك يكره الغموض وما يشتغل عليه أبداً! 
                                إذا تبي تسوي شي صج، لازم تعطيه <strong className="text-white bg-cyan-500/40 px-2 py-0.5 rounded">أمر برمجي</strong> واضح، يعني تحدد (الزمان والمكان بالضبط).
                            </p>
                        </div>
                    </div>

                    <div className="bg-white p-6 md:p-8 rounded-3xl border border-slate-200 shadow-sm">
                        <h3 className="font-bold text-slate-800 text-lg md:text-xl mb-6"><i className="fa-solid fa-code text-cyan-500 mx-2"></i> برمج هدفك بهذي المعادلة:</h3>
                        
                        <div className="space-y-5 mb-8">
                            <div>
                                <label className="block text-sm font-bold text-slate-500 mb-2">شنو العادة؟ (الشي اللي تبي تسويه)</label>
                                <input type="text" placeholder="مثال: بلعب حديد / بصلي صلاة الليل / بطبخ أكل صحي" value={intention.action} onChange={e => setIntention({...intention, action: e.target.value})} className="w-full p-4 rounded-xl border border-slate-200 bg-slate-50 outline-none focus:border-cyan-500 focus:bg-white transition-all font-bold text-base md:text-lg"/>
                            </div>
                            <div className="grid grid-cols-2 gap-4 md:gap-6">
                                <div>
                                    <label className="block text-sm font-bold text-slate-500 mb-2">متى؟ (الساعة جم؟)</label>
                                    <input type="text" placeholder="مثال: الساعة 5 العصر" value={intention.time} onChange={e => setIntention({...intention, time: e.target.value})} className="w-full p-4 rounded-xl border border-slate-200 bg-slate-50 outline-none focus:border-cyan-500 focus:bg-white transition-all font-bold text-base md:text-lg"/>
                                </div>
                                <div>
                                    <label className="block text-sm font-bold text-slate-500 mb-2">وين؟ (المكان بالضبط)</label>
                                    <input type="text" placeholder="مثال: بنادي أوكسجين / بداري" value={intention.location} onChange={e => setIntention({...intention, location: e.target.value})} className="w-full p-4 rounded-xl border border-slate-200 bg-slate-50 outline-none focus:border-cyan-500 focus:bg-white transition-all font-bold text-base md:text-lg"/>
                                </div>
                            </div>
                        </div>

                        {/* Terminal UI */}
                        <div className="bg-[#1e1e1e] p-6 md:p-8 rounded-2xl shadow-2xl border border-slate-700 relative overflow-hidden">
                            <div className="flex gap-2 mb-5">
                                <div className="w-3 h-3 rounded-full bg-rose-500"></div>
                                <div className="w-3 h-3 rounded-full bg-amber-500"></div>
                                <div className="w-3 h-3 rounded-full bg-emerald-500"></div>
                            </div>
                            <p className="terminal-text text-xs md:text-sm text-cyan-500 mb-3 opacity-80">&gt; Initiating Brain Command Protocol...</p>
                            <p className="terminal-text text-lg md:text-2xl text-emerald-400 font-bold leading-loose md:leading-loose">
                                <span className="text-slate-300">أنا راح</span> <span className="bg-cyan-900/50 px-2 py-1 rounded text-cyan-200 border border-cyan-700/50 mx-1">{intention.action || '[اكتب العادة]'}</span> 
                                <span className="text-slate-300 mx-1">الساعة</span> <span className="bg-cyan-900/50 px-2 py-1 rounded text-cyan-200 border border-cyan-700/50 mx-1">{intention.time || '[الوقت]'}</span> 
                                <span className="text-slate-300 mx-1">متواجد في</span> <span className="bg-cyan-900/50 px-2 py-1 rounded text-cyan-200 border border-cyan-700/50 mx-1">{intention.location || '[المكان]'}</span><span className="text-emerald-400 animate-pulse font-black mx-1">_</span>
                            </p>
                        </div>

                        <div className="my-2 p-6 md:p-10 border-t-2 border-b-2 border-double border-amber-700/40 bg-[#fbf6ea] relative">
                            <div className="text-center text-amber-700/70 text-xs tracking-[0.4em] mb-5 font-bold">❋ مِن أقوالِ أهلِ البيت ❋</div>
                            <p style={{fontFamily: "'Amiri', serif"}} className="text-xl md:text-2xl leading-loose text-center text-stone-800 mb-5">
                                «عوّد نفسك حسن النيّة وجميل المقصد تدرك في مباغيك النجاح.»
                            </p>
                            <p className="text-center text-sm md:text-base font-bold text-amber-800 mb-1">عن الإمام علي (عليه السلام)</p>
                            <p className="text-center text-xs md:text-sm text-stone-500 mb-5">(تصنيف غرر الحكم ودرر الكلم، ح١٦٠٢)</p>
                            <p className="text-xs text-amber-700 font-bold text-center mb-2">المعنى الظاهر:</p>
                            <p className="text-sm md:text-base text-stone-600 leading-relaxed border-t border-amber-700/20 pt-5 text-center">
                                يعني خل النية الزينة والقصد الحلو عادة ثابتة فيك، وإذا سويت جذي بتوصل للنجاح باللي تبيه، لأن النية الزينة تمهّد الطريق للنهاية الزينة.
                            </p>
                        </div>

                        <div className="mt-8 bg-cyan-50 border-r-4 border-cyan-500 p-5 md:p-6 rounded-2xl flex gap-4 items-center shadow-sm">
                            <i className="fa-solid fa-link text-cyan-500 text-3xl"></i>
                            <div>
                                <h5 className="font-black text-cyan-800 mb-1 text-lg">🔗 الربط مع المفهوم الياي:</h5>
                                <p className="text-slate-700 text-sm md:text-base font-medium leading-relaxed">صرنا محددين! بس مرات ننسى الوقت أو نلتهي بالتلفون وتطوفنا السالفة. في طريقة ذكية ثانية عشان تلزق العادة اليديدة بروتينك غصب بدون لا تنساها.. خل نشوف (نظام اللزقة)!</p>
                            </div>
                        </div>
                    </div>
                </div>
            );

            const renderModule3 = () => (
                <div className="animate-in space-y-6 md:space-y-8">
                    <div className="bg-amber-600 text-white p-6 md:p-8 rounded-3xl shadow-xl relative overflow-hidden border border-amber-700">
                        <div className="absolute top-0 right-0 w-64 h-64 bg-amber-400 rounded-full mix-blend-screen filter blur-[80px] opacity-30 pointer-events-none"></div>
                        <h2 className="text-2xl md:text-3xl font-black mb-4 flex items-center gap-3 relative z-10">
                            <i className="fa-solid fa-magnet text-amber-200"></i> نظام اللزقة (المغناطيس)
                        </h2>
                        <div className="bg-white/10 p-5 rounded-2xl border border-white/20 relative z-10 flex gap-4 items-start backdrop-blur-sm">
                            <i className="fa-solid fa-link text-amber-200 text-3xl mt-1"></i>
                            <p className="text-amber-50 text-base md:text-lg leading-relaxed font-medium">
                                ليش تتعب وتخلق وقت يديد من الصفر؟ استغل الشغلات اللي أنت أصلاً تسويها كل يوم (مثل شرب القهوة، أو أول ما تركب السيارة) و<strong className="text-white bg-amber-500/40 px-2 py-0.5 rounded">الزق</strong> فيها العادة اليديدة كأنهم مغناطيس، عشان تصير ردة فعل طبيعية!
                            </p>
                        </div>
                    </div>

                    <div className="bg-white p-6 md:p-8 rounded-3xl border border-slate-200 shadow-sm">
                        <h3 className="font-bold text-slate-800 text-lg md:text-xl mb-8"><i className="fa-solid fa-layer-group text-amber-500 mx-2"></i> ركب مغناطيس العادات مالتك:</h3>
                        
                        <div className="space-y-4 mb-8 relative flex flex-col items-center">
                            
                            {/* Block 1 */}
                            <div className="w-full bg-slate-50 p-6 rounded-3xl border-2 border-slate-200 shadow-sm hover:border-slate-300 transition-colors z-10 relative">
                                <label className="block text-sm font-bold text-slate-500 mb-2">1. شنو العادة الثابتة اللي مستحيل تنساها؟</label>
                                <input type="text" placeholder="مثال: أول ما أركب السيارة / أول ما أفرش أسناني" value={stacking.current} onChange={e => setStacking({...stacking, current: e.target.value})} className="w-full p-4 rounded-xl border border-slate-300 bg-white outline-none focus:border-amber-500 font-bold text-base md:text-lg text-slate-700 transition-colors"/>
                            </div>
                            
                            {/* Visual Connector (Magnet Link) */}
                            <div className="h-10 w-6 bg-gradient-to-b from-slate-200 to-amber-300 rounded-full flex items-center justify-center z-0 -my-3 pulse-border"></div>

                            {/* Block 2 */}
                            <div className="w-full bg-amber-50 p-6 rounded-3xl border-2 border-amber-300 shadow-sm hover:border-amber-400 transition-colors z-10 relative">
                                <label className="block text-sm font-bold text-amber-800 mb-2">2. شنو العادة اليديدة اللي بتلزقها فيها؟</label>
                                <input type="text" placeholder="مثال: راح أقرا زيارة عاشوراء / راح أصلي على محمد وآل محمد" value={stacking.newAction} onChange={e => setStacking({...stacking, newAction: e.target.value})} className="w-full p-4 rounded-xl border border-amber-200 bg-white outline-none focus:border-amber-500 font-bold text-base md:text-lg text-amber-900 transition-colors"/>
                            </div>
                        </div>

                        {(stacking.current || stacking.newAction) && (
                            <div className="bg-slate-900 border-2 border-amber-500/50 p-6 md:p-8 rounded-3xl text-center zoom-in-95 shadow-2xl relative overflow-hidden">
                                <i className="fa-solid fa-link absolute -right-4 -bottom-4 text-8xl text-amber-500 opacity-10 pointer-events-none"></i>
                                <h4 className="text-sm font-bold text-amber-400 mb-4 uppercase tracking-widest relative z-10">معادلة اللزقة تبرمجت:</h4>
                                <p className="text-lg md:text-2xl font-black text-white leading-loose relative z-10">
                                    "مباشرة بعد ما <strong className="text-amber-300 underline decoration-amber-500 decoration-2 underline-offset-8 mx-1">{stacking.current || '[عادتك القديمة]'}</strong>...<br className="hidden md:block"/><br className="hidden md:block"/> سيدة بدون تفكير راح <strong className="text-emerald-400 underline decoration-emerald-500 decoration-2 underline-offset-8 mx-1">{stacking.newAction || '[عادتك اليديدة]'}</strong>."
                                </p>
                            </div>
                        )}

                        <div className="mt-8"><DiderotCard /></div>

                        <div className="mt-8 bg-amber-50 border-r-4 border-amber-500 p-5 md:p-6 rounded-2xl flex gap-4 items-center shadow-sm">
                            <i className="fa-solid fa-link text-amber-500 text-3xl"></i>
                            <div>
                                <h5 className="font-black text-amber-800 mb-1 text-lg">🔗 الربط مع المفهوم الياي:</h5>
                                <p className="text-slate-700 text-sm md:text-base font-medium leading-relaxed">برمجنا المخ وضبطنا التوقيت، بس تدري شنو أقوى من إرادتك ووعيك كله؟ المكان اللي قاعد فيه! شلون دارك ممكن تخرب عليك أو تصنع منك بطل؟ خل نشوف السحر بالصفحة الياية.</p>
                            </div>
                        </div>
                    </div>
                </div>
            );

            const renderModule4 = () => (
                <div className="animate-in space-y-6 md:space-y-8">
                    <div className="bg-emerald-900 text-white p-6 md:p-8 rounded-3xl shadow-xl relative overflow-hidden border border-emerald-800">
                        <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500 rounded-full mix-blend-screen filter blur-[80px] opacity-20 pointer-events-none"></div>
                        <h2 className="text-2xl md:text-3xl font-black mb-4 flex items-center gap-3 relative z-10">
                            <i className="fa-solid fa-couch text-emerald-400"></i> هندسة الدار (البيئة تغلب الإرادة!)
                        </h2>
                        <div className="bg-white/10 p-5 rounded-2xl border border-white/20 relative z-10 flex gap-4 items-start backdrop-blur-sm">
                            <i className="fa-solid fa-compass-drafting text-emerald-300 text-3xl mt-1"></i>
                            <p className="text-emerald-50 text-base md:text-lg leading-relaxed font-medium">
                                فكرة الكاتب: <strong className="text-white">"البيئة أقوى من الإرادة"</strong>. لا تسوي روحك بطل وتقول بلتزم والكاكاو بويهك أو التلفون يمك! 
                                تبي تقرأ؟ خل الكتاب عالمخدة. تبي تروح النادي؟ جهز جنطتك عند الباب. <strong className="text-white bg-emerald-500/40 px-2 py-0.5 rounded">القانون يقول: خل إشارة العادة الزينة بارزة، والشينة مخفية!</strong>
                            </p>
                        </div>
                    </div>

                    <div className="grid md:grid-cols-2 gap-6">
                        {/* Good Habit Env */}
                        <div className="bg-white p-6 md:p-8 rounded-3xl border border-slate-200 shadow-sm flex flex-col hover:border-emerald-300 transition-all hover:-translate-y-1">
                            <div className="bg-emerald-100 text-emerald-600 w-16 h-16 rounded-2xl flex items-center justify-center text-3xl mb-5 shadow-sm">
                                <i className="fa-solid fa-eye"></i>
                            </div>
                            <h3 className="font-black text-slate-800 text-xl md:text-2xl mb-2">خلها واضحة وبارزة!</h3>
                            <p className="text-sm text-slate-500 mb-6 font-medium">شلون بتخلي العادة الزينة تصرخ بويهك؟</p>
                            
                            <div className="space-y-4 mt-auto">
                                <div>
                                    <label className="block text-sm font-bold text-slate-600 mb-2">الشي الزين (مثال: بروح النادي / بصلي صلاة الليل):</label>
                                    <input type="text" placeholder="شنو الشي اللي تبي تسويه؟" value={env.goodCue} onChange={e => setEnv({...env, goodCue: e.target.value})} className="w-full p-4 rounded-xl border border-slate-200 outline-none focus:border-emerald-500 focus:bg-white bg-slate-50 transition-colors font-bold text-base"/>
                                </div>
                                <div className="bg-emerald-50 p-5 rounded-xl border border-emerald-200 shadow-sm">
                                    <span className="text-emerald-800 font-bold block mb-2 text-sm"><i className="fa-solid fa-magic-wand-sparkles"></i> هندسة دارك:</span>
                                    <p className="text-slate-700 font-medium text-sm md:text-base leading-relaxed">عشان أسويها، راح أخلي إشارتها <strong className="text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded">واضحة جدام عيني</strong>، مثلاً أجهز جنطة النادي وملابسي وأحطهم بنص الدار.</p>
                                </div>
                            </div>
                        </div>

                        {/* Bad Habit Env */}
                        <div className="bg-white p-6 md:p-8 rounded-3xl border border-slate-200 shadow-sm flex flex-col hover:border-rose-300 transition-all hover:-translate-y-1">
                            <div className="bg-rose-100 text-rose-600 w-16 h-16 rounded-2xl flex items-center justify-center text-3xl mb-5 shadow-sm">
                                <i className="fa-solid fa-eye-slash"></i>
                            </div>
                            <h3 className="font-black text-slate-800 text-xl md:text-2xl mb-2">خلها مخفية وصعبة!</h3>
                            <p className="text-sm text-slate-500 mb-6 font-medium">شلون بتخفي مغريات العادة السيئة من بيئتك؟</p>
                            
                            <div className="space-y-4 mt-auto">
                                <div>
                                    <label className="block text-sm font-bold text-slate-600 mb-2">الشي الشين (مثال: بقلل أكل فاست فود):</label>
                                    <input type="text" placeholder="شنو العادة اللي تبي تقطعها؟" value={env.badCue} onChange={e => setEnv({...env, badCue: e.target.value})} className="w-full p-4 rounded-xl border border-slate-200 outline-none focus:border-rose-500 focus:bg-white bg-slate-50 transition-colors font-bold text-base"/>
                                </div>
                                <div className="bg-rose-50 p-5 rounded-xl border border-rose-200 shadow-sm">
                                    <span className="text-rose-800 font-bold block mb-2 text-sm"><i className="fa-solid fa-shield-halved"></i> هندسة دارك:</span>
                                    <p className="text-slate-700 font-medium text-sm md:text-base leading-relaxed">عشان أوقفها، راح <strong className="text-rose-700 bg-rose-100 px-2 py-0.5 rounded">أخش إشارتها بالكامل</strong>، مثلاً أمسح تطبيقات التوصيل، أو أخلي التلفون بدار ثانية وقت المذاكرة.</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="my-2 p-6 md:p-10 border-t-2 border-b-2 border-double border-amber-700/40 bg-[#fbf6ea] relative">
                        <div className="text-center text-amber-700/70 text-xs tracking-[0.4em] mb-5 font-bold">❋ مِن أقوالِ أهلِ البيت ❋</div>
                        <p style={{fontFamily: "'Amiri', serif"}} className="text-xl md:text-2xl leading-loose text-center text-stone-800 mb-5">
                            «للعادة على كل إنسان سلطان.»
                        </p>
                        <p className="text-center text-sm md:text-base font-bold text-amber-800 mb-1">عن الإمام علي (عليه السلام)</p>
                        <p className="text-center text-xs md:text-sm text-stone-500 mb-5">(تصنيف غرر الحكم ودرر الكلم، ح٧٤٨٤)</p>
                        <p className="text-xs text-amber-700 font-bold text-center mb-2">📖 من الشروح: آية الله السيد هادي المدرسي</p>
                        <p className="text-sm md:text-base text-stone-600 leading-relaxed border-t border-amber-700/20 pt-5 text-center">
                            في مقالته "تدرّب على التحكّم بعاداتك": "العادات لها سيطرة كبيرة علينا وان لم نشعر بها، يقول أمير المؤمنين، عليه السلام: 'للعادة على كل إنسان سلطان'."
                        </p>
                    </div>

                    <div className="mt-8 bg-emerald-50 border-r-4 border-emerald-500 p-5 md:p-6 rounded-2xl flex gap-4 items-center shadow-sm">
                        <i className="fa-solid fa-link text-emerald-500 text-3xl"></i>
                        <div>
                            <h5 className="font-black text-emerald-800 mb-1 text-lg">🔗 الربط مع المفهوم الياي:</h5>
                            <p className="text-slate-700 text-sm md:text-base font-medium leading-relaxed">كفو! الحين إنت صرت واعي بعاداتك، عطيت مخك أوامر برمجة، لزقتها بعادة قديمة، وهندست دارك صح. بس قبل لا نجمع الشغل بالوثيقة، تعال نقلب القانون عشان نكسر العادات الشينة!</p>
                        </div>
                    </div>
                </div>
            );

            const renderModule5 = () => (
                <div className="animate-in zoom-in-95 duration-500 space-y-6">
                    <div className="bg-gradient-to-br from-slate-900 via-indigo-900 to-purple-900 text-white p-8 md:p-12 rounded-3xl shadow-2xl relative overflow-hidden border border-indigo-500/50">
                        <div className="absolute top-0 right-0 w-full h-1 bg-gradient-to-r from-transparent via-white to-transparent opacity-30 pointer-events-none"></div>
                        <div className="absolute bottom-0 left-0 w-64 h-64 bg-cyan-500 rounded-full mix-blend-screen filter blur-[100px] opacity-30 pointer-events-none"></div>
                        
                        <div className="text-center relative z-10 mb-10">
                            <div className="inline-flex bg-white/10 p-5 rounded-full mb-5 shadow-xl backdrop-blur-sm border border-white/20">
                                <i className="fa-solid fa-file-signature text-6xl text-amber-400 drop-shadow-md"></i>
                            </div>
                            <h2 className="text-3xl md:text-4xl font-black mb-3 text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 to-emerald-300 py-2 leading-relaxed">وثيقة التغيير! 📜</h2>
                            <p className="text-indigo-200 text-base md:text-lg font-medium">أنت طبقت القانون الأول (خلها واضحة) باحترافية. هذي خطتك الجاهزة للتنفيذ:</p>
                        </div>

                        <div className="grid md:grid-cols-2 gap-6 relative z-10 max-w-4xl mx-auto">
                            <div className="bg-slate-900/60 backdrop-blur-md border border-cyan-500/30 p-6 md:p-8 rounded-2xl hover:bg-slate-800/80 transition-colors shadow-lg">
                                <h4 className="text-cyan-300 font-bold mb-4 flex items-center gap-2 text-xl"><i className="fa-solid fa-terminal"></i> أمر البرمجة:</h4>
                                <p className="text-white text-base md:text-lg leading-relaxed font-medium">راح <strong className="text-amber-300 bg-amber-500/20 px-2 py-0.5 rounded">"{intention.action || '[العادة]'}"</strong> الساعة <strong className="text-amber-300 bg-amber-500/20 px-2 py-0.5 rounded">"{intention.time || '[الوقت]'}"</strong> متواجد في <strong className="text-amber-300 bg-amber-500/20 px-2 py-0.5 rounded">"{intention.location || '[المكان]'}"</strong>.</p>
                            </div>
                            
                            <div className="bg-slate-900/60 backdrop-blur-md border border-amber-500/30 p-6 md:p-8 rounded-2xl hover:bg-slate-800/80 transition-colors shadow-lg">
                                <h4 className="text-amber-300 font-bold mb-4 flex items-center gap-2 text-xl"><i className="fa-solid fa-magnet"></i> نظام اللزقة:</h4>
                                <p className="text-white text-base md:text-lg leading-relaxed font-medium">بعد ما أخلص من <strong className="text-emerald-300 bg-emerald-500/20 px-2 py-0.5 rounded">"{stacking.current || '[عادتي القديمة]'}"</strong>، سيدة راح <strong className="text-emerald-300 bg-emerald-500/20 px-2 py-0.5 rounded">"{stacking.newAction || '[عادتي اليديدة]'}"</strong>.</p>
                            </div>

                            <div className="bg-slate-900/60 backdrop-blur-md border border-emerald-500/30 p-6 md:p-8 rounded-2xl md:col-span-2 hover:bg-slate-800/80 transition-colors shadow-lg">
                                <h4 className="text-emerald-300 font-black mb-5 flex items-center gap-2 text-xl"><i className="fa-solid fa-shield-halved"></i> قانون البيئة (الدرع):</h4>
                                <div className="grid md:grid-cols-2 gap-6">
                                    <div className="bg-slate-800/80 p-5 rounded-xl border-l-4 border-emerald-500">
                                        <p className="text-white leading-relaxed font-medium text-sm md:text-base"><i className="fa-solid fa-eye text-emerald-400 mr-2 text-xl"></i> عشان ألتزم بـ <strong className="text-amber-300">{env.goodCue || '[العادة الزينة]'}</strong>، راح أخلي إشارتها <span className="text-emerald-300 underline">واضحة وبارزة</span> جدام عيني.</p>
                                    </div>
                                    <div className="bg-slate-800/80 p-5 rounded-xl border-l-4 border-rose-500">
                                        <p className="text-white leading-relaxed font-medium text-sm md:text-base"><i className="fa-solid fa-eye-slash text-rose-400 mr-2 text-xl"></i> وعشان أفتك من <strong className="text-rose-300">{env.badCue || '[العادة الشينة]'}</strong>، راح أخشها و<span className="text-rose-300 underline">أصعبها على نفسي</span> حيل.</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="no-print mt-12 relative z-10">

                            <ShareCard theme="indigo" fileName="wathiqat-al-taghyeer" title="وثيقة التغيير 📜" subtitle="القانون الأول: خلها واضحة"
                                lines={[
                                    { label: 'أمر البرمجة', value: intention.action ? `راح ${intention.action}${intention.time ? ` الساعة ${intention.time}` : ''}${intention.location ? ` في ${intention.location}` : ''}` : '' },
                                    { label: 'نظام اللزقة', value: stacking.current && stacking.newAction ? `بعد ما ${stacking.current}، سيدة راح ${stacking.newAction}` : '' },
                                    { label: 'العادة الزينة (واضحة وبارزة)', value: env.goodCue },
                                    { label: 'العادة الشينة (مخفية وصعبة)', value: env.badCue },
                                    { label: 'خطة الكسر (خلها مخفية)', value: inv.habit && inv.hide ? `${inv.habit}: ${inv.hide}` : '' },
                                ]}
                                disabled={!intention.action && !stacking.newAction && !env.goodCue && !env.badCue}
                                disabledHint="عبّ الخانات بالخطوات اللي طافت عشان تطلع بطاقتك." />

                        </div>
                    </div>
                </div>
            );

            return <LessonShell page="first-law" badge="القانون الأول: خلها واضحة" modules={modules} render={(id) => [null, renderModule1, renderModule2, renderModule3, renderModule4, () => <Invert1 inv={inv} setInv={setInv} />, renderModule5][id]()} quiz={QUIZ} next={{ href: 'second-law.html', label: 'القانون الثاني' }} finishTitle="القانون الأول" />;
        };

createRoot(document.getElementById('root')).render(<App />);
