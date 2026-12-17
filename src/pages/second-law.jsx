import React, { useState, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { makePersist, LessonShell, ShareCard, Hadith, burst } from '../shared.jsx';
import { Invert2, DiderotCard, PaperClipCard } from '../invert.jsx';
import { QUIZ } from './quiz-second-law.js';

const useP = makePersist('second-law');

        

        const App = () => {
            

            // --- Module 1 State (Dopamine Tester) ---
            const [dopamine, setDopamine] = useP('dopamine', 0);
            const [activityName, setActivityName] = useP('activityName', '');
            const [dopamineMsg, setDopamineMsg] = useP('dopamineMsg', 'طق على أي نشاط عشان تفحص استجابة مخك!');

            const testDopamine = (level, name) => {
                setDopamine(level);
                setActivityName(name);
                
                if (level < 40) {
                    setDopamineMsg('النتيجة بعيدة (صحة، درجات، نجاح)، فالمخ يشوفها "تعب" ويتعايز يعطيك طاقة الحين!');
                } else if (level < 80) {
                    setDopamineMsg('يعطيك شوية طاقة، بس مو كافي يخليك تطمر من الفراش عشانه.');
                } else {
                    setDopamineMsg('بوم! الوناسة فورية! المخ يفرز دوبامين "فل" عشان يخليك تسوي هالشي الحين وبدون تفكير!');
                }
            };

            // --- Module 2 State (Temptation Bundling) ---
            const [bundle, setBundle] = useP('bundle', { current: '', need: '', want: '' });

            // --- Module 3 State (Social Circle & Vibe Meter) ---
            const [friends, setFriends] = useP('friends', [
                { id: 1, text: 'يروحون النادي ويهتمون بجسمهم', checked: false, value: 25 },
                { id: 2, text: 'كله سهر ولعب لي الفجر', checked: false, value: -25 },
                { id: 3, text: 'يطمحون ويتنافسون على درجات عالية', checked: false, value: 25 },
                { id: 4, text: 'سلبيين وكله يتحلطمون عالفاضي', checked: false, value: -25 },
                { id: 5, text: 'يحافظون على صلاتهم وأذكارهم رغم انشغالهم', checked: false, value: 25 },
            ]);
            
            const toggleFriend = (id) => {
                setFriends(friends.map(f => f.id === id ? { ...f, checked: !f.checked } : f));
            };

            // Calculate Vibe Score (-50 to +50) mapped to (0 to 100 for progress bar)
            const calculateVibe = () => {
                let score = 0;
                friends.forEach(f => { if (f.checked) score += f.value; });
                return score; // returns between -50 and +50
            };

            const vibeScore = calculateVibe();
            const gaugeValue = ((vibeScore + 50) / 100) * 100; // 0 to 100%

            // --- Module 4 State (Reframing) ---
            const [mindset, setMindset] = useP('mindset', { chore: '', benefit: '' });

            const [inv, setInv] = useP('invert', { habit: '', c1: '', c2: '', c3: '' });

            const modules = [
                { id: 1, title: 'لعبة الدوبامين', subtitle: 'ليش نتحمس؟', icon: 'fa-brain' },
                { id: 2, title: 'خلطة الإغراءات', subtitle: 'اربط الزين بالشين', icon: 'fa-blender' },
                { id: 3, title: 'الصاحب ساحب', subtitle: 'مقياس الشلة', icon: 'fa-users' },
                { id: 4, title: 'غسيل مخ!', subtitle: 'تغيير النظرة', icon: 'fa-arrows-rotate' },
                { id: 5, title: 'اقلب القانون', subtitle: 'خلها منفّرة', icon: 'fa-face-grimace' },
                { id: 6, title: 'ميثاق الجاذبية', subtitle: 'الخلاصة', icon: 'fa-star' },
            ];

            const renderModule1 = () => (
                <div className="animate-in space-y-6 md:space-y-8">
                    <div className="bg-pink-900 text-white p-6 md:p-8 rounded-3xl shadow-xl relative overflow-hidden border border-pink-800">
                        <div className="absolute top-0 right-0 w-64 h-64 bg-pink-500 rounded-full mix-blend-screen filter blur-[80px] opacity-20 pointer-events-none"></div>
                        <h2 className="text-2xl md:text-3xl font-black mb-4 flex items-center gap-3 relative z-10">
                            <i className="fa-solid fa-brain text-pink-400"></i> لعبة الدوبامين (ليش نتحمس؟)
                        </h2>
                        <div className="bg-white/10 p-5 rounded-2xl border border-white/20 relative z-10 flex gap-4 items-start backdrop-blur-sm">
                            <i className="fa-solid fa-flask text-pink-300 text-3xl mt-1"></i>
                            <p className="text-pink-50 text-base md:text-lg leading-relaxed font-medium">
                                تدري إن هرمون السعادة (الدوبامين) يفرزه مخك <strong className="text-white underline">قبل</strong> لا تسوي الشي الممتع؟ مو بس وقت ما تسويه! 
                                شعورك بالوناسة وأنت ناطر الطلعة، مرات يكون أحلى من الطلعة نفسها. <strong className="text-white bg-pink-500/40 px-2 py-0.5 rounded">الترقب اهو اللي يعطينا طاقة للتنفيذ!</strong>
                            </p>
                        </div>
                    </div>

                    <div className="bg-white p-6 md:p-8 rounded-3xl border border-slate-200 shadow-sm">
                        <h3 className="font-bold text-slate-800 text-lg md:text-xl mb-6 flex items-center gap-2">
                            <i className="fa-solid fa-chart-simple text-indigo-500"></i> مقياس الدوبامين: طق عالأنشطة وشوف مخك!
                        </h3>
                        
                        <div className="grid grid-cols-2 md:grid-cols-5 gap-3 md:gap-4 mb-8">
                            <button onClick={() => testDopamine(15, 'ترتيب الدار 🧹')} className="p-3 rounded-xl border-2 border-slate-200 hover:border-indigo-400 hover:bg-indigo-50 transition-all font-bold text-sm md:text-base text-slate-600 focus:ring-2 focus:ring-indigo-200">ترتيب الدار 🧹</button>
                            <button onClick={() => testDopamine(20, 'صلاة الليل 🌙')} className="p-3 rounded-xl border-2 border-slate-200 hover:border-indigo-400 hover:bg-indigo-50 transition-all font-bold text-sm md:text-base text-slate-600 focus:ring-2 focus:ring-indigo-200">صلاة الليل 🌙</button>
                            <button onClick={() => testDopamine(25, 'قراءة كتاب 📖')} className="p-3 rounded-xl border-2 border-slate-200 hover:border-indigo-400 hover:bg-indigo-50 transition-all font-bold text-sm md:text-base text-slate-600 focus:ring-2 focus:ring-indigo-200">قراءة كتاب 📖</button>
                            <button onClick={() => testDopamine(35, 'تمرين حديد 🏋️‍♂️')} className="p-3 rounded-xl border-2 border-slate-200 hover:border-indigo-400 hover:bg-indigo-50 transition-all font-bold text-sm md:text-base text-slate-600 focus:ring-2 focus:ring-indigo-200">تمرين حديد 🏋️‍♂️</button>
                            <button onClick={() => testDopamine(85, 'وجبة فاست فود 🍔')} className="p-3 rounded-xl border-2 border-slate-200 hover:border-rose-400 hover:bg-rose-50 transition-all font-bold text-sm md:text-base text-slate-600 focus:ring-2 focus:ring-rose-200">فاست فود 🍔</button>
                            <button onClick={() => testDopamine(100, 'ألعب سوني 🎮')} className="p-3 rounded-xl border-2 border-slate-200 hover:border-rose-400 hover:bg-rose-50 transition-all font-bold text-sm md:text-base text-slate-600 focus:ring-2 focus:ring-rose-200 col-span-2 md:col-span-1">ألعب سوني 🎮</button>
                        </div>

                        <div className={`bg-slate-900 p-6 md:p-8 rounded-2xl relative overflow-hidden shadow-inner text-center transition-all ${dopamine === 100 ? 'shake-animation border-2 border-rose-500 shadow-[0_0_30px_rgba(244,63,94,0.5)]' : 'border border-slate-800'}`}>
                            <h4 className="text-white font-bold mb-4 z-10 relative">مستوى تحفيز مخك حق: <span className="text-pink-400 text-xl mx-1 bg-slate-800 px-3 py-1 rounded-lg">{activityName || '...'}</span></h4>
                            
                            <div className="h-10 w-full bg-slate-800 rounded-full overflow-hidden border-2 border-slate-700 relative z-10 shadow-inner p-1">
                                <div 
                                    className={`h-full rounded-full transition-all duration-700 ease-out flex items-center justify-end px-4 text-white font-black
                                        ${dopamine < 40 ? 'bg-indigo-500' : dopamine < 80 ? 'bg-amber-500' : 'bg-gradient-to-l from-rose-500 to-pink-500'}
                                    `}
                                    style={{ width: `${Math.max(10, dopamine)}%` }}
                                >
                                    {dopamine}%
                                </div>
                            </div>
                            
                            <div className="mt-6 bg-slate-800/80 p-4 rounded-xl border border-slate-700 min-h-[5rem] flex items-center justify-center">
                                <p className={`font-bold md:text-lg transition-colors ${dopamine < 40 ? 'text-indigo-300' : dopamine < 80 ? 'text-amber-300' : 'text-rose-400'}`}>
                                    {dopamineMsg}
                                </p>
                            </div>
                        </div>

                        <div className="mt-8 bg-pink-50 border-r-4 border-pink-500 p-5 rounded-xl flex gap-4 items-center">
                            <i className="fa-solid fa-link text-pink-500 text-2xl"></i>
                            <div>
                                <h5 className="font-black text-pink-800 mb-1">🔗 الربط مع المفهوم الياي:</h5>
                                <p className="text-slate-700 text-sm md:text-base font-medium">عرفنا إن الدوبامين العالي يعطينا طاقة خيالية.. شلون نخدع مخنا ونخليه يفرز هالدوبامين العالي حق الشغلات المفيدة والمملة (مثل النادي والقراءة)؟ الحل باختراع اسمه (خلطة الإغراءات)!</p>
                            </div>
                        </div>
                    </div>
                </div>
            );

            const renderModule2 = () => (
                <div className="animate-in space-y-6 md:space-y-8">
                    <div className="bg-indigo-900 text-white p-6 md:p-8 rounded-3xl shadow-xl relative overflow-hidden border border-indigo-800">
                        <div className="absolute top-0 left-0 w-64 h-64 bg-indigo-500 rounded-full mix-blend-screen filter blur-[80px] opacity-20"></div>
                        <h2 className="text-2xl md:text-3xl font-black mb-4 flex items-center gap-3 relative z-10">
                            <i className="fa-solid fa-blender text-indigo-400"></i> خلطة الإغراءات (Temptation Bundling)
                        </h2>
                        <div className="bg-white/10 p-5 rounded-2xl border border-white/20 relative z-10 flex gap-4 items-start backdrop-blur-sm">
                            <i className="fa-solid fa-bolt text-indigo-300 text-3xl mt-1"></i>
                            <p className="text-indigo-50 text-base md:text-lg leading-relaxed font-medium">
                                السر هني إنك <strong className="text-white underline decoration-indigo-400">تربط</strong> فعل إنت (تحتاج) تسويه، بفعل إنت (ترغب) تسويه.
                                هني مخك راح يتحفز وينتظر اللحظة عشان يخلص الشي المزعج ويوصل للشي الممتع!
                            </p>
                        </div>
                    </div>

                    <div className="bg-white p-6 md:p-8 rounded-3xl border border-slate-200 shadow-sm">
                        <h3 className="font-bold text-slate-800 text-lg md:text-xl mb-6"><i className="fa-solid fa-wand-magic-sparkles text-amber-500 mx-2"></i> سو خلطتك السحرية الحين:</h3>
                        
                        <div className="space-y-5 mb-8 relative">
                            <div className="bg-slate-50 p-5 md:p-6 rounded-2xl border border-slate-200 relative z-10 hover:border-slate-300 transition-colors">
                                <label className="block text-sm font-bold text-slate-500 mb-2">1. شنو عادتك اللي تسويها كل يوم أساساً؟ (روتينك)</label>
                                <input type="text" placeholder="مثال: أول ما أرد البيت / أول ما أقوم من النوم" value={bundle.current} onChange={e => setBundle({...bundle, current: e.target.value})} className="w-full p-4 rounded-xl border border-slate-300 bg-white outline-none focus:border-indigo-500 font-medium text-base md:text-lg transition-all"/>
                            </div>
                            
                            <div className="flex justify-center -my-6 relative z-20">
                                <div className="bg-slate-800 text-white w-10 h-10 rounded-full flex items-center justify-center text-sm font-black border-4 border-white shadow-md">
                                    ثم
                                </div>
                            </div>

                            <div className="bg-rose-50 p-5 md:p-6 rounded-2xl border border-rose-200 relative z-10 hover:border-rose-300 transition-colors">
                                <label className="block text-sm font-bold text-rose-700 mb-2">2. شنو العادة اللي (لازم) تسويها وتتعايز منها؟</label>
                                <input type="text" placeholder="مثال: بروح النادي / بستغفر ١٠٠ مرة / بدرس رياضيات" value={bundle.need} onChange={e => setBundle({...bundle, need: e.target.value})} className="w-full p-4 rounded-xl border border-rose-300 bg-white outline-none focus:border-rose-500 font-medium text-base md:text-lg transition-all"/>
                            </div>

                            <div className="flex justify-center -my-6 relative z-20">
                                <div className="bg-slate-800 text-white w-10 h-10 rounded-full flex items-center justify-center text-sm font-black border-4 border-white shadow-md">
                                    ثم
                                </div>
                            </div>

                            <div className="bg-emerald-50 p-5 md:p-6 rounded-2xl border border-emerald-200 relative z-10 hover:border-emerald-300 transition-colors">
                                <label className="block text-sm font-bold text-emerald-700 mb-2">3. شنو المكافأة اللي (تبي) تسويها وميت عليها؟</label>
                                <input type="text" placeholder="مثال: بشرب قهوتي المفضلة / بطالع مسلسل / بلعب سوني" value={bundle.want} onChange={e => setBundle({...bundle, want: e.target.value})} className="w-full p-4 rounded-xl border border-emerald-300 bg-white outline-none focus:border-emerald-500 font-medium text-base md:text-lg transition-all"/>
                            </div>
                        </div>

                        {(bundle.need || bundle.want) && (
                            <div className="bg-slate-900 border-2 border-indigo-500/50 p-6 md:p-8 rounded-2xl text-center zoom-in-95 shadow-xl">
                                <h4 className="text-sm font-bold text-indigo-400 mb-4 uppercase tracking-widest">معادلة الدوبامين اليديدة تبرمجت:</h4>
                                <p className="text-lg md:text-2xl font-black text-white leading-loose">
                                    بعد ما <strong className="text-slate-300 mx-1">{bundle.current || '[الروتين]'}</strong>، راح أغصب نفسي و<strong className="text-rose-400 underline decoration-rose-500 decoration-2 underline-offset-8 mx-1">{bundle.need || '[الشي اللي لازم أسويه]'}</strong>... <br className="hidden md:block"/><br className="hidden md:block"/>
                                    وبس أخلص سيدة، راح أكافئ نفسي و<strong className="text-emerald-400 underline decoration-emerald-500 decoration-2 underline-offset-8 mx-1">{bundle.want || '[الشي اللي أبيه]'}</strong>! 🤩
                                </p>
                            </div>
                        )}

                        <div className="mt-8 bg-indigo-50 border-r-4 border-indigo-500 p-5 rounded-xl flex gap-4 items-center">
                            <i className="fa-solid fa-link text-indigo-500 text-2xl"></i>
                            <div>
                                <h5 className="font-black text-indigo-800 mb-1">🔗 الربط مع المفهوم الياي:</h5>
                                <p className="text-slate-700 text-sm md:text-base font-medium">عجيب! ربطنا التعب بالوناسة. بس تدري إن في شي ثاني يخلي العادة "جذابة" وتسويها غصبن عليك بدون أي مكافآت؟ ألا وهو تأثير "الربع والشلة"! خل نشوف مقياس خطر الشلة بالصفحة الياية.</p>
                            </div>
                        </div>
                    </div>
                </div>
            );

            const renderModule3 = () => (
                <div className="animate-in space-y-6 md:space-y-8">
                    <div className="bg-amber-600 text-white p-6 md:p-8 rounded-3xl shadow-xl relative overflow-hidden border border-amber-700">
                        <div className="absolute top-0 right-0 w-64 h-64 bg-amber-400 rounded-full mix-blend-screen filter blur-[80px] opacity-30"></div>
                        <h2 className="text-2xl md:text-3xl font-black mb-4 flex items-center gap-3 relative z-10">
                            <i className="fa-solid fa-users text-amber-200"></i> الصاحب ساحب (تأثير الشلة)
                        </h2>
                        <div className="bg-black/10 p-5 md:p-6 rounded-2xl border border-white/20 relative z-10 mt-4 backdrop-blur-sm">
                            <p className="text-lg md:text-xl font-black leading-relaxed text-white">
                                "إحنا نقلد عادات اللي نقعد معاهم. أسهل طريقة عشان تلتزم بعادة قوية (مثل النادي أو الدراسة)، إنك تقعد مع ناس تشوف هالعادة هي الشي <strong className="text-amber-200">الطبيعي والمألوف!</strong>"
                            </p>
                        </div>
                    </div>

                    <div className="bg-white p-6 md:p-8 rounded-3xl border border-slate-200 shadow-sm flex flex-col md:flex-row gap-8">
                        
                        <div className="w-full md:w-1/2 space-y-4">
                            <h4 className="font-bold text-slate-800 text-lg mb-2">منو الناس اللي تقعد معاهم وايد؟</h4>
                            <p className="text-xs text-slate-500 mb-4 font-bold">طق صح على صفات ربعك، وشوف المقياس:</p>
                            
                            {friends.map((f) => (
                                <div 
                                    key={f.id} 
                                    onClick={() => toggleFriend(f.id)}
                                    className={`p-4 rounded-xl border-2 cursor-pointer transition-all flex items-center justify-between
                                        ${f.checked ? (f.value > 0 ? 'border-emerald-500 bg-emerald-50' : 'border-rose-500 bg-rose-50') : 'border-slate-200 bg-slate-50 hover:border-amber-300'}
                                    `}
                                >
                                    <span className={`font-bold text-sm md:text-base ${f.checked ? (f.value > 0 ? 'text-emerald-800' : 'text-rose-800') : 'text-slate-600'}`}>{f.text}</span>
                                    <div className={`w-6 h-6 md:w-8 md:h-8 rounded-lg flex items-center justify-center transition-colors ${f.checked ? (f.value > 0 ? 'bg-emerald-500 text-white' : 'bg-rose-500 text-white') : 'bg-slate-200 text-transparent'}`}>
                                        <i className="fa-solid fa-check text-sm md:text-base"></i>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className="w-full md:w-1/2 bg-slate-900 rounded-2xl p-6 md:p-8 text-center flex flex-col justify-center relative overflow-hidden shadow-inner">
                            <h3 className="text-slate-300 font-bold mb-6 relative z-10"><i className="fa-solid fa-gauge-high text-amber-400 mr-2"></i> مقياس تأثير الشلة (Vibe Meter):</h3>
                            
                            <div className="w-full bg-slate-800 h-8 rounded-full border border-slate-700 overflow-hidden relative z-10 p-1 mb-6">
                                <div 
                                    className={`h-full rounded-full transition-all duration-700
                                        ${vibeScore > 0 ? 'bg-emerald-500' : vibeScore < 0 ? 'bg-rose-500' : 'bg-amber-500'}
                                    `}
                                    style={{ width: `${gaugeValue}%` }}
                                ></div>
                            </div>
                            
                            <div className="relative z-10 min-h-[5rem] flex items-center justify-center">
                                {vibeScore > 0 ? (
                                    <div>
                                        <div className="text-5xl mb-2">🏆</div>
                                        <p className="text-emerald-400 font-black text-lg md:text-xl">بيئة تصنع أبطال!</p>
                                        <p className="text-emerald-100/70 text-sm mt-2 font-medium">هالربع راح يرفعونك فوق ويسهلون عليك العادات الزينة.</p>
                                    </div>
                                ) : vibeScore < 0 ? (
                                    <div className="animate-in zoom-in">
                                        <div className="text-5xl mb-2 shake-animation">🚨</div>
                                        <p className="text-rose-400 font-black text-lg md:text-xl">وضعك في خطر!</p>
                                        <p className="text-rose-100/70 text-sm mt-2 font-medium">البيئة هذي راح تسحبك للقاع، مهما كانت إرادتك قوية!</p>
                                    </div>
                                ) : (
                                    <div>
                                        <div className="text-5xl mb-2">⚖️</div>
                                        <p className="text-amber-400 font-black text-lg md:text-xl">مستوى محايد</p>
                                        <p className="text-amber-100/70 text-sm mt-2 font-medium">اختار لك صاحب يدفك لي جدام مو يخليك مكانك.</p>
                                    </div>
                                )}
                            </div>
                        </div>

                    </div>
                    
                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
                        <div className="my-2 mb-6 p-6 md:p-10 border-t-2 border-b-2 border-double border-amber-700/40 bg-[#fbf6ea] relative">
                            <div className="text-center text-amber-700/70 text-xs tracking-[0.4em] mb-5 font-bold">❋ مِن أقوالِ أهلِ البيت ❋</div>
                            <p style={{fontFamily: "'Amiri', serif"}} className="text-xl md:text-2xl leading-loose text-center text-stone-800 mb-5">
                                «عادة الكرام الجود، وقال: عادة الكرام حسن الصنيعة، وقال: سنّة الكرام الوفاء بالعهود.»
                            </p>
                            <p className="text-center text-sm md:text-base font-bold text-amber-800 mb-1">عن الإمام علي (عليه السلام)</p>
                            <p className="text-center text-xs md:text-sm text-stone-500 mb-5">(تصنيف غرر الحكم ودرر الكلم، ح٨٤٩٧ وح٨٧٥١ وح٥٢٨٣)</p>
                            <p className="text-xs text-amber-700 font-bold text-center mb-2">المعنى الظاهر:</p>
                            <p className="text-sm md:text-base text-stone-600 leading-relaxed border-t border-amber-700/20 pt-5 text-center">
                                يعني الكرماء ينعرفون بعاداتهم: الجود عادتهم، والمعاملة الزينة والفعل الحلو عادتهم، والوفاء بالوعد طبع ثابت فيهم. فالكرم مو موقف واحد، الكرم عادات يومية.
                            </p>
                        </div>

                        <div className="bg-amber-50 border-r-4 border-amber-500 p-5 rounded-xl flex gap-4 items-center">
                            <i className="fa-solid fa-link text-amber-500 text-2xl"></i>
                            <div>
                                <h5 className="font-black text-amber-800 mb-1">🔗 الربط مع المفهوم الياي:</h5>
                                <p className="text-slate-700 text-sm md:text-base font-medium">البيئة والربع يسهلون المهمة وايد، بس مرات تضطر تسوي شغلات غثيثة بروحك! شلون نخدع مخنا ونخليه يتقبل الشغلات الغثيثة بصدر رحب؟ الحل بـ (غسيل المخ) بالصفحة الياية.</p>
                            </div>
                        </div>
                    </div>
                </div>
            );

            const renderModule4 = () => (
                <div className="animate-in space-y-6 md:space-y-8">
                    <div className="bg-emerald-900 text-white p-6 md:p-8 rounded-3xl shadow-xl relative overflow-hidden border border-emerald-800">
                        <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500 rounded-full mix-blend-screen filter blur-[80px] opacity-20"></div>
                        <h2 className="text-2xl md:text-3xl font-black mb-4 flex items-center gap-3 relative z-10">
                            <i className="fa-solid fa-arrows-rotate text-emerald-300"></i> غسيل مخ! (غير نظرتك)
                        </h2>
                        <div className="bg-white/10 p-5 rounded-2xl border border-white/20 relative z-10 flex gap-4 items-start backdrop-blur-sm">
                            <i className="fa-solid fa-quote-left text-emerald-300 text-2xl mt-1"></i>
                            <p className="text-emerald-50 text-base md:text-lg italic leading-relaxed font-serif">
                                "تغيير كلمة وحدة بس يقدر يغير نفسيتك كلها! بدال لا تقول (أنا مجبور) أسوي هالشي، قول (عندي فرصة) أسوي هالشي. أنت قاعد تبرمج مخك إنه يشوف الفايدة بدال لا يشوف التعب!"
                            </p>
                        </div>
                    </div>

                    <div className="bg-white p-6 md:p-8 rounded-3xl border border-slate-200 shadow-sm flex flex-col items-center overflow-hidden">
                        
                        <h3 className="font-bold text-slate-800 text-xl md:text-2xl mb-8 w-full text-right border-b pb-4"><i className="fa-solid fa-microchip text-emerald-500 ml-2"></i> ماكينة تغيير الأفكار السلبية:</h3>
                        
                        <div className="w-full space-y-4 mb-8">
                            <div className="bg-rose-50 p-6 rounded-2xl border-2 border-rose-200 shadow-sm transition-all hover:shadow-md">
                                <label className="block text-sm font-bold text-rose-700 mb-3"><i className="fa-regular fa-face-frown mr-1"></i> شنو الشي الغثيث اللي (لازم) تسويه وتحس إنه همّ وعبء؟</label>
                                <input type="text" placeholder="مثال: لازم أروح النادي وأتعب / لازم أوفر فلوسي ومأصرف" value={mindset.chore} onChange={e => setMindset({...mindset, chore: e.target.value})} className="w-full p-4 rounded-xl border border-rose-300 bg-white outline-none focus:border-rose-500 font-bold text-base md:text-lg transition-colors"/>
                            </div>

                            <div className="flex justify-center relative z-10 py-2">
                                <div className="bg-emerald-500 text-white w-14 h-14 rounded-full flex items-center justify-center text-2xl shadow-lg animate-bounce border-4 border-white">
                                    <i className="fa-solid fa-arrow-down"></i>
                                </div>
                            </div>

                            <div className="bg-emerald-50 p-6 rounded-2xl border-2 border-emerald-200 shadow-sm transition-all hover:shadow-md">
                                <label className="block text-sm font-bold text-emerald-700 mb-3"><i className="fa-regular fa-face-smile mr-1"></i> شنو الفايدة الكبيرة (الفرصة) من ورا هالشي؟</label>
                                <input type="text" placeholder="مثال: عندي فرصة أبني جسم صحي وحلو / عندي فرصة أصير غني" value={mindset.benefit} onChange={e => setMindset({...mindset, benefit: e.target.value})} className="w-full p-4 rounded-xl border border-emerald-300 bg-white outline-none focus:border-emerald-500 font-bold text-base md:text-lg transition-colors"/>
                            </div>
                        </div>

                        {(mindset.chore || mindset.benefit) && (
                            <div className="bg-slate-900 text-white w-full p-6 md:p-10 rounded-3xl shadow-xl text-center zoom-in-95 relative overflow-hidden border border-emerald-500/30">
                                <i className="fa-solid fa-wand-magic-sparkles text-5xl mb-6 text-emerald-400 relative z-10 drop-shadow-md"></i>
                                <h4 className="text-lg md:text-xl font-bold mb-6 text-slate-400 relative z-10 tracking-wider">طريقة تفكيرك اليديدة:</h4>
                                
                                <p className="text-xl md:text-3xl font-black leading-relaxed md:leading-loose relative z-10">
                                    أنا مو <strong className="text-rose-400 line-through decoration-rose-500 decoration-2 mx-1 opacity-70">"مجبور"</strong> إني <span className="text-slate-300 mx-1">{mindset.chore || '[الشي الغثيث]'}</span>... 
                                    <br className="hidden md:block"/>
                                    أنا <strong className="text-emerald-400 border-b-4 border-emerald-500 pb-1 mx-1">"عندي فرصة"</strong> عشان <span className="text-white mx-1">{mindset.benefit || '[الفايدة الكبيرة]'}</span>!
                                </p>
                            </div>
                        )}

                        <div className="w-full mt-8 bg-emerald-50 border-r-4 border-emerald-500 p-5 rounded-xl flex gap-4 items-center text-right">
                            <i className="fa-solid fa-link text-emerald-500 text-2xl"></i>
                            <div>
                                <h5 className="font-black text-emerald-800 mb-1">🔗 الربط مع المفهوم الياي:</h5>
                                <p className="text-slate-700 text-sm md:text-base font-medium">يا سلام! الحين خلينا الشغلات المزعجة مغرية (بالمكافأة)، واخترنا ربع صح، وغيرنا عقليتنا السلبية. باقي نقلب القانون عشان نخلي العادات الشينة منفّرة، وبعدها نوقع (الميثاق) ونثبت هالقانون الجبار بحياتنا.</p>
                            </div>
                        </div>
                    </div>
                </div>
            );

            const renderModule5 = () => (
                <div className="animate-in zoom-in-95 duration-500 space-y-6">
                    <div className="bg-gradient-to-br from-slate-900 via-indigo-900 to-purple-900 text-white p-8 md:p-12 rounded-3xl shadow-2xl relative overflow-hidden border border-indigo-500/30">
                        <div className="absolute top-0 right-0 w-full h-1 bg-gradient-to-r from-transparent via-white to-transparent opacity-30"></div>
                        <div className="absolute bottom-0 left-0 w-64 h-64 bg-pink-500 rounded-full mix-blend-screen filter blur-[100px] opacity-30"></div>
                        
                        <div className="text-center relative z-10 mb-10">
                            <div className="inline-flex bg-white/10 p-4 rounded-full mb-5 shadow-lg backdrop-blur-sm border border-white/20">
                                <i className="fa-solid fa-star text-5xl text-amber-400 drop-shadow-md animate-pulse"></i>
                            </div>
                            <h2 className="text-3xl md:text-4xl font-black mb-3">ميثاق الجاذبية! 📜</h2>
                            <p className="text-indigo-200 text-lg font-medium">كفو عليك! طبقت القانون الثاني (خلها جذابة). هذي خلاصة خطتك للنجاح:</p>
                        </div>

                        <div className="grid md:grid-cols-2 gap-6 relative z-10 max-w-4xl mx-auto">
                            <div className="bg-white/10 backdrop-blur-md border border-white/20 p-6 md:p-8 rounded-2xl hover:bg-white/15 transition-colors shadow-lg">
                                <h4 className="text-pink-300 font-black mb-4 flex items-center gap-2 text-xl"><i className="fa-solid fa-blender"></i> خلطة الدوبامين:</h4>
                                <p className="text-white text-lg leading-relaxed font-medium">راح أغصب نفسي وأخلص <strong className="text-white bg-white/20 px-2 py-0.5 rounded">"{bundle.need || '[الشي اللي لازم أسويه]'}"</strong> عشان أقدر أكافئ نفسي بـ <strong className="text-amber-300">"{bundle.want || '[المكافأة]'}"</strong>.</p>
                            </div>
                            
                            <div className="bg-white/10 backdrop-blur-md border border-white/20 p-6 md:p-8 rounded-2xl hover:bg-white/15 transition-colors shadow-lg">
                                <h4 className="text-amber-300 font-black mb-4 flex items-center gap-2 text-xl"><i className="fa-solid fa-users"></i> درع الشلة:</h4>
                                <p className="text-white text-lg leading-relaxed font-medium">راح أحاول أقعد أكثر مع الناس الإيجابيين اللي يخلون العادات الزينة جنها <strong className="text-emerald-300 bg-emerald-500/20 px-2 py-0.5 rounded">شي طبيعي وعادي مو عبء</strong>.</p>
                            </div>

                            <div className="bg-white/10 backdrop-blur-md border border-white/20 p-6 md:p-8 rounded-2xl md:col-span-2 hover:bg-white/15 transition-colors shadow-lg">
                                <h4 className="text-emerald-300 font-black mb-5 flex items-center gap-2 text-xl"><i className="fa-solid fa-brain"></i> غسيل المخ الإيجابي:</h4>
                                <div className="bg-slate-900/50 p-5 rounded-xl border border-slate-700">
                                    <p className="text-white text-lg md:text-2xl leading-relaxed text-center font-bold">
                                        "أنا مو مجبور أسوي <span className="text-rose-300 line-through opacity-70">{mindset.chore || '[الشغل الغثيث]'}</span>، أنا عندي <strong className="text-amber-400">فرصة ذهبية</strong> عشان أحقق <span className="text-emerald-300 underline decoration-emerald-500 decoration-2 underline-offset-4">{mindset.benefit || '[الفايدة الكبيرة]'}</span>!"
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="no-print mt-12 relative z-10">

                            <ShareCard theme="pink" fileName="methaq-al-jathbiya" title="ميثاق الجاذبية 📜" subtitle="القانون الثاني: خلها جذابة"
                                lines={[
                                    { label: 'خلطة الدوبامين', value: bundle.need ? `راح أخلص ${bundle.need}${bundle.want ? ` وبعدها أكافئ نفسي بـ ${bundle.want}` : ''}` : '' },
                                    { label: 'درع الشلة', value: 'بقعد أكثر مع الناس اللي يخلون العادات الزينة شي طبيعي' },
                                    { label: 'خطة الكسر (خلها منفّرة)', value: inv.habit && inv.c1 ? `${inv.habit} تخسرني: ${[inv.c1, inv.c2, inv.c3].filter(Boolean).join('، ')}` : '' },
                                    { label: 'غسيل المخ الإيجابي', value: mindset.chore && mindset.benefit ? `أنا مو مجبور ${mindset.chore}، أنا عندي فرصة ${mindset.benefit}` : '' },
                                ]}
                                disabled={!bundle.need && !mindset.chore}
                                disabledHint="عبّ خلطتك وماكينة الأفكار عشان تطلع بطاقتك." />

                        </div>
                    </div>
                </div>
            );

            return <LessonShell page="second-law" badge="القانون الثاني: خلها جذابة" modules={modules} render={(id) => [null, renderModule1, renderModule2, renderModule3, renderModule4, () => <Invert2 inv={inv} setInv={setInv} />, renderModule5][id]()} quiz={QUIZ} next={{ href: 'third-law.html', label: 'القانون الثالث' }} finishTitle="القانون الثاني" />;
        };

createRoot(document.getElementById('root')).render(<App />);
