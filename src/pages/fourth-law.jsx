import React, { useState, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { makePersist, LessonShell, ShareCard, Hadith, burst } from '../shared.jsx';
import { Invert4, DiderotCard, PaperClipCard } from '../invert.jsx';
import { QUIZ } from './quiz-fourth-law.js';

const useP = makePersist('fourth-law');

        

        const App = () => {
            

            // --- Module 1 State (Instant vs Delayed Gratification) ---
            const [timeChoice, setTimeChoice] = useP('timeChoice', null);

            // --- Module 2 State (Advanced Habit Tracker) ---
            const [trackerName, setTrackerName] = useP('trackerName', '');
            const [days, setDays] = useP('days', Array.from({length: 30}, (_, i) => ({ id: i + 1, checked: false })));
            const [burstDay, setBurstDay] = useState(null); // For animation effect
            
            const handleDayClick = (id) => {
                const isChecking = !days.find(d => d.id === id).checked;
                setDays(days.map(d => d.id === id ? { ...d, checked: !d.checked } : d));
                
                if (isChecking) {
                    setBurstDay(id);
                    setTimeout(() => setBurstDay(null), 600); // clear animation
                }
            };

            const streakCount = days.filter(d => d.checked).length;
            const progressPercent = (streakCount / 30) * 100;
            const bestStreak = days.reduce((acc, d) => { const run = d.checked ? acc.run + 1 : 0; return { run, best: Math.max(acc.best, run) }; }, { run: 0, best: 0 }).best;

            // --- Module 3 State (Never Miss Twice) ---
            const [recovery, setRecovery] = useP('recovery', null);
            const [flashEffect, setFlashEffect] = useState(''); // For module 3 animation

            const handleRecoveryChoice = (choice) => {
                setRecovery(choice);
                setFlashEffect(choice);
                setTimeout(() => setFlashEffect(''), 800);
            };

            // --- Module 4 State (Accountability Contract) ---
            const [contract, setContract] = useP('contract', { habit: '', partner: '', amount: 5 });
            const [isSigned, setIsSigned] = useP('isSigned', false);

            const signContract = () => {
                if(contract.habit && contract.partner) {
                    setIsSigned(true);
                }
            };

            const [inv, setInv] = useP('invert', { habit: '', kd: '', mins: '', times: '' });

            const modules = [
                { id: 1, title: 'مخك يحب الكاش', subtitle: 'صراع الوقت', icon: 'fa-money-bill-wave' },
                { id: 2, title: 'تحدي الـ 30 يوم', subtitle: 'متعقب متطور', icon: 'fa-fire-flame-curved' },
                { id: 3, title: 'طيحة الشاطر', subtitle: 'لا تغلط مرتين', icon: 'fa-person-falling-burst' },
                { id: 4, title: 'عقد التوريط', subtitle: 'الخسارة تعور', icon: 'fa-handshake-angle' },
                { id: 5, title: 'اقلب القانون', subtitle: 'خلها مو مشبعة', icon: 'fa-receipt' },
                { id: 6, title: 'وثيقة الختام', subtitle: 'نهاية الرحلة', icon: 'fa-trophy' },
            ];

            const renderModule1 = () => (
                <div className="animate-in space-y-6 md:space-y-8">
                    <div className="bg-rose-900 text-white p-6 md:p-8 rounded-3xl shadow-xl relative overflow-hidden border border-rose-800">
                        <div className="absolute top-0 right-0 w-64 h-64 bg-rose-500 rounded-full mix-blend-screen filter blur-[80px] opacity-20 pointer-events-none"></div>
                        <h2 className="text-2xl md:text-3xl font-black mb-4 flex items-center gap-3 relative z-10">
                            <i className="fa-solid fa-money-bill-wave text-rose-400"></i> مخك يحب الكاش! (صراع الوقت)
                        </h2>
                        <div className="bg-white/10 p-5 rounded-2xl border border-white/20 relative z-10 flex gap-4 items-start backdrop-blur-sm">
                            <i className="fa-solid fa-brain text-rose-300 text-3xl mt-1"></i>
                            <p className="text-rose-50 text-base md:text-lg leading-relaxed font-medium">
                                القاعدة الذهبية: <strong className="text-white bg-rose-500/40 px-2 py-0.5 rounded">"اللي مكافأته فورية يتكرر، واللي عقابه فوري ينترك"</strong>. 
                                مخنا مبرمج إنه يبي الوناسة (الحين)، ويتعايز يشتغل حق وناسة بتصير بعدين. عشان جذي العادات السيئة سهلة، والعادات الزينة صعبة وتغث!
                            </p>
                        </div>
                    </div>

                    <div className="bg-white p-6 md:p-8 rounded-3xl border border-slate-200 shadow-sm flex flex-col items-center">
                        <h3 className="font-bold text-slate-800 text-xl md:text-2xl mb-8 w-full text-right border-b pb-4"><i className="fa-solid fa-scale-balanced text-rose-500 mx-2"></i> شوف مخك شلون يقص عليك:</h3>
                        
                        <div className="grid md:grid-cols-2 gap-6 w-full mb-8 relative">
                            {/* VS Icon */}
                            <div className="hidden md:flex absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 bg-slate-900 text-white w-12 h-12 rounded-full items-center justify-center font-black z-10 border-4 border-white shadow-lg">VS</div>

                            {/* Bad Habit (Instant Reward) */}
                            <div 
                                onClick={() => setTimeChoice('bad')}
                                className={`cursor-pointer p-6 rounded-3xl border-4 transition-all duration-300 flex flex-col items-center text-center
                                    ${timeChoice === 'bad' ? 'border-rose-500 bg-rose-50 scale-105 shadow-xl' : 'border-slate-100 bg-slate-50 hover:border-rose-300 hover:bg-rose-50/50'}
                                `}
                            >
                                <div className="text-6xl mb-3">🍔📱🚬💸</div>
                                <h4 className="font-black text-rose-700 text-xl mb-2">العادات السيئة</h4>
                                <p className="text-sm text-slate-500 font-bold mb-4">(سهر، فاست فود، تيك توك، تبذير)</p>
                                <p className="font-bold text-slate-800 mb-3 bg-white px-4 py-2 rounded-xl shadow-sm w-full">الوناسة والراحة: <span className="text-rose-600">فورية (الحين كاش) 😍</span></p>
                                <p className="font-bold text-slate-800 bg-slate-200 px-4 py-2 rounded-xl w-full">الضرر والندم: <span className="text-slate-600">بعدين (أقساط) 📉</span></p>
                            </div>

                            {/* Good Habit (Delayed Reward) */}
                            <div 
                                onClick={() => setTimeChoice('good')}
                                className={`cursor-pointer p-6 rounded-3xl border-4 transition-all duration-300 flex flex-col items-center text-center
                                    ${timeChoice === 'good' ? 'border-emerald-500 bg-emerald-50 scale-105 shadow-xl' : 'border-slate-100 bg-slate-50 hover:border-emerald-300 hover:bg-emerald-50/50'}
                                `}
                            >
                                <div className="text-6xl mb-3">🏋️‍♂️📚💰🤲</div>
                                <h4 className="font-black text-emerald-700 text-xl mb-2">العادات الزينة</h4>
                                <p className="text-sm text-slate-500 font-bold mb-4">(نادي، قراءة، توفير فلوس، صلاة، استغفار)</p>
                                <p className="font-bold text-slate-800 mb-3 bg-white px-4 py-2 rounded-xl shadow-sm w-full">التعب والجهد: <span className="text-rose-600">فوري (الحين كاش) 🥵</span></p>
                                <p className="font-bold text-slate-800 bg-slate-200 px-4 py-2 rounded-xl w-full">الوناسة والنجاح: <span className="text-emerald-600">بعدين (أقساط) 🚀</span></p>
                            </div>
                        </div>

                        {timeChoice === 'bad' && (
                            <div className="w-full bg-rose-900 text-white p-6 rounded-2xl animate-in zoom-in shadow-lg text-center">
                                <i className="fa-solid fa-triangle-exclamation text-4xl text-rose-400 mb-3"></i>
                                <h4 className="text-xl font-black mb-2">مخك اختار الفخ!</h4>
                                <p className="text-rose-200 font-medium leading-relaxed">لأن الوناسة "كاش" وموجودة الحين، مخك يتجاهل الضرر اللي بيصير بعدين! كلنا نطيح بهالفخ، وهذا اللي يخلينا نقط فلوسنا ونصرفها أو نلعب بدال لا ندرس.</p>
                            </div>
                        )}

                        {timeChoice === 'good' && (
                            <div className="w-full bg-emerald-900 text-white p-6 md:p-8 rounded-3xl animate-in zoom-in shadow-xl mt-2 border border-emerald-700">
                                <div className="text-center mb-6">
                                    <i className="fa-solid fa-trophy text-5xl text-emerald-400 mb-3 drop-shadow-md"></i>
                                    <h4 className="text-2xl font-black mb-2">أنت بطل، بس مخك يبي كاش!</h4>
                                    <p className="text-emerald-200 font-medium leading-relaxed text-lg">
                                        لأن التعب "كاش" والوناسة مطولة، مخك يبي يهون وما يسويها. السر هو إنك <strong className="text-amber-300 bg-amber-500/20 px-2 py-0.5 rounded">تربطها بمكافأة فورية</strong> بعد العادة الزينة مباشرة!
                                    </p>
                                </div>

                                <div className="bg-emerald-800/80 p-5 md:p-6 rounded-2xl border border-emerald-500/50 shadow-inner">
                                    <h5 className="font-black text-amber-400 mb-4 text-lg border-b border-emerald-600/50 pb-2"><i className="fa-solid fa-lightbulb"></i> أمثلة شلون تكافئ نفسك (كاش):</h5>
                                    <ul className="space-y-4 text-emerald-50 font-medium text-base md:text-lg">
                                        <li className="flex items-start gap-3">
                                            <i className="fa-solid fa-dumbbell text-emerald-400 mt-1"></i> 
                                            <span><strong>الرياضة أو النادي:</strong> بعد ما تخلص تمرين وتتسبح، حط 1 د.ك بحصالة تجميع حق (سفرة أو سوني يديد) عشان تحس بقيمة التعب الحين.</span>
                                        </li>
                                        <li className="flex items-start gap-3">
                                            <i className="fa-solid fa-book-open text-emerald-400 mt-1"></i> 
                                            <span><strong>الدراسة:</strong> إذا خلصت الشابتر أو حليت الواجب، لك الحق تلعب جيم فيفا واحد أو تطالع حلقة أنمي.</span>
                                        </li>
                                        <li className="flex items-start gap-3">
                                            <i className="fa-solid fa-apple-whole text-emerald-400 mt-1"></i> 
                                            <span><strong>الدايت:</strong> إذا التزمت بنظامك طول الأسبوع، لك وجبة فري (Cheat Meal) تاكل اللي بخاطرك وتكافئ روحك.</span>
                                        </li>
                                    </ul>
                                </div>
                            </div>
                        )}

                        <div className="w-full my-2 p-6 md:p-10 border-t-2 border-b-2 border-double border-amber-700/40 bg-[#fbf6ea] relative">
                            <div className="text-center text-amber-700/70 text-xs tracking-[0.4em] mb-5 font-bold">❋ مِن أقوالِ أهلِ البيت ❋</div>
                            <p style={{fontFamily: "'Amiri', serif"}} className="text-xl md:text-2xl leading-loose text-center text-stone-800 mb-5">
                                «وعوّد نفسك التصبّر على المكروه، ونِعمَ الخُلُق التصبّر في الحق.»
                            </p>
                            <p className="text-center text-sm md:text-base font-bold text-amber-800 mb-1">من وصايا أمير المؤمنين الإمام علي (عليه السلام) لابنه الحسن (عليه السلام)</p>
                            <p className="text-center text-xs md:text-sm text-stone-500 mb-5">(نهج البلاغة، الكتاب ٣١)</p>
                            <p className="text-xs text-amber-700 font-bold text-center mb-2">المعنى الظاهر:</p>
                            <p className="text-sm md:text-base text-stone-600 leading-relaxed border-t border-amber-700/20 pt-5 text-center">
                                يعني عوّد نفسك تصبر على الشي اللي ما تحبه وتتعب فيه، لأن الصبر بطريق الحق من أحلى الأخلاق. والتصبّر هنا إنك تمسك نفسك وما تنهار ولا تتحلطم لما يصير شي ما يعجبك.
                            </p>
                        </div>

                        <div className="w-full bg-rose-50 border-r-4 border-rose-500 p-5 rounded-2xl flex gap-4 items-center mt-8 shadow-sm">
                            <i className="fa-solid fa-link text-rose-500 text-3xl"></i>
                            <div>
                                <h5 className="font-black text-rose-900 mb-1 text-lg">🔗 الربط مع المفهوم الياي:</h5>
                                <p className="text-slate-700 text-sm md:text-base font-medium leading-relaxed">وأحسن مكافأة فورية ببلاش تعطيك دوبامين وتخليك تستانس هي إنك "تشوف إنجازك يتقدم بعينك يومياً"! شلون؟ تعال نتحدى بعض بـ (تحدي الـ 30 يوم) بالصفحة الياية.</p>
                            </div>
                        </div>
                    </div>
                </div>
            );

            const renderModule2 = () => (
                <div className="animate-in space-y-6 md:space-y-8">
                    <div className="bg-amber-600 text-white p-6 md:p-8 rounded-3xl shadow-xl relative overflow-hidden border border-amber-500">
                        <div className="absolute top-0 left-0 w-64 h-64 bg-amber-400 rounded-full mix-blend-screen filter blur-[80px] opacity-30 pointer-events-none"></div>
                        <h2 className="text-2xl md:text-3xl font-black mb-4 flex items-center gap-3 relative z-10">
                            <i className="fa-solid fa-fire-flame-curved text-amber-200"></i> تحدي الـ 30 يوم 🔥 (المتعقب المتطور)
                        </h2>
                        <div className="bg-black/10 p-5 rounded-2xl border border-white/20 relative z-10 flex gap-4 items-start backdrop-blur-sm">
                            <i className="fa-solid fa-calendar-check text-amber-200 text-3xl mt-1"></i>
                            <p className="text-amber-50 text-base md:text-lg leading-relaxed font-medium">
                                أحلى شعور مرضي حق المخ هو لما يشوف نفسه "يتقدم". الكاتب يقول: <strong className="text-white bg-amber-800/40 px-2 py-0.5 rounded">استخدم متعقب عادات ولا تكسر السلسلة (Streak)!</strong> 
                                مجرد ما تحط علامة (صح) أو تشوف النار تشب، مخك يفرز دوبامين يخليك تكمل غصبن عليك باجر.
                            </p>
                        </div>
                    </div>

                    <div className="bg-white p-6 md:p-8 rounded-3xl border border-slate-200 shadow-sm text-center">
                        <div className="max-w-md mx-auto mb-8">
                            <label className="block text-sm font-bold text-slate-500 mb-2 text-right">شنو العادة اللي بتتعقبها وتتحدى نفسك فيها؟</label>
                            <input type="text" placeholder="مثال: أقرأ كتاب، أصلي صلاة الليل، ما أطلب مطعم..." value={trackerName} onChange={e => setTrackerName(e.target.value)} className="w-full p-4 rounded-xl border-2 border-amber-200 outline-none focus:border-amber-500 bg-amber-50 font-bold text-lg text-amber-900 transition-colors shadow-inner"/>
                        </div>

                        <h3 className="font-bold text-slate-800 text-xl mb-4"><i className="fa-solid fa-fire text-amber-500 mx-2"></i> ابنِ الستريك مالك (Streak):</h3>
                        <p className="text-sm text-slate-500 mb-8 font-medium">طق على الدوائر كل ما تنجز يوم، وشوف الإفكتات والجوائز اللي تطلع لك!</p>
                        
                        <div className="grid grid-cols-5 sm:grid-cols-6 md:grid-cols-10 gap-2 md:gap-3 mb-10 max-w-3xl mx-auto">
                            {days.map((day) => (
                                <div 
                                    key={day.id}
                                    onClick={() => handleDayClick(day.id)}
                                    className={`cursor-pointer aspect-square rounded-xl md:rounded-2xl flex flex-col items-center justify-center transition-all duration-300 border-2 select-none relative
                                        ${day.checked ? 'bg-amber-500 border-amber-600 text-white scale-[1.08] glow-fire z-10' : 'bg-slate-50 border-slate-200 text-slate-300 hover:bg-slate-100'}
                                        ${burstDay === day.id ? 'pop-click ring-burst' : ''}
                                    `}
                                >
                                    <span className="text-[10px] md:text-sm font-bold mb-0.5 md:mb-1 opacity-80">يوم {day.id}</span>
                                    <div className="text-lg md:text-3xl">
                                        {day.checked ? <i className="fa-solid fa-fire"></i> : <i className="fa-solid fa-check opacity-30"></i>}
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className="bg-slate-900 rounded-3xl p-6 md:p-10 shadow-xl relative overflow-hidden border border-slate-800 max-w-2xl mx-auto">
                            {/* Progress bar background inside terminal */}
                            <div className="absolute bottom-0 left-0 h-3 bg-slate-800 w-full">
                                <div className="h-full bg-gradient-to-r from-amber-600 via-rose-500 to-pink-500 transition-all duration-700 shadow-[0_0_10px_rgba(244,63,94,0.8)]" style={{width: `${progressPercent}%`}}></div>
                            </div>
                            
                            <div className="relative z-10 flex flex-col items-center justify-center pb-2">
                                <div className="text-5xl md:text-7xl mb-4 transition-all duration-300 drop-shadow-lg">
                                    {streakCount === 0 ? '🧊' : streakCount < 3 ? '🔥' : streakCount < 7 ? '🥉' : streakCount < 14 ? '🥈' : streakCount < 21 ? '🥇' : streakCount < 30 ? '🏆' : '💎'}
                                </div>
                                <h4 className="text-2xl md:text-4xl font-black text-white mb-3 tracking-wide">
                                    أيامك: <span className="text-amber-500">{streakCount}</span> / 30
                                </h4>
                                
                                <p className={`text-lg md:text-xl font-bold mt-2 transition-colors px-4 py-2 rounded-xl bg-white/5 ${streakCount === 30 ? 'text-emerald-400 animate-pulse border border-emerald-500/50' : 'text-slate-300'}`}>
                                    {streakCount === 0 ? 'ناطرك تبدأ التحدي! دوس ولا توقف.' :
                                     streakCount < 3 ? 'حلوة البداية، كمل لا تكسر السلسلة!' :
                                     streakCount < 7 ? 'بداية نارية! 🥉 الدوبامين قاعد يرتفع.' :
                                     streakCount < 14 ? 'أسبوع بطل! 🥈 كمل على هالنفس.' :
                                     streakCount < 21 ? 'أسبوعين! 🥇 العادة قاعدة تثبت فيك.' :
                                     streakCount < 30 ? 'وحش! 🏆 هانت، ما بقى إلا شوي.' :
                                     'ختمت الـ 30 يوم! 💎 أنت أسطورة وأثبت إنك تقدر!'}
                                </p>
                                <p className="text-slate-400 text-sm md:text-base font-bold mt-4">أطول سلسلة ورا بعض: <span className="text-amber-400">{bestStreak}</span> يوم 🔗</p>
                                {streakCount > 0 && <button type="button" onClick={() => setDays(days.map(d => ({ ...d, checked: false })))} className="mt-4 text-slate-400 hover:text-white text-xs font-bold bg-white/5 px-4 py-2 rounded-lg"><i className="fa-solid fa-rotate-right ml-1"></i> صفّر التحدي</button>}
                            </div>
                        </div>

                        <PaperClipCard />

                        <div className="mt-8 bg-amber-50 border-r-4 border-amber-500 p-5 rounded-xl flex gap-4 items-center text-right">
                            <i className="fa-solid fa-link text-amber-500 text-3xl"></i>
                            <div>
                                <h5 className="font-black text-amber-800 mb-1 text-lg">🔗 الربط مع المفهوم الياي:</h5>
                                <p className="text-slate-700 text-sm md:text-base font-medium leading-relaxed">حلو، بنينا سلسلة نار قوية! بس إحنا بشر، ومرات نمرض، أو نطلع شاليه، أو ننشغل وتطوفنا العادة ونكسر السلسلة غصبن علينا. هل نهق ونستسلم؟ لا! في قاعدة ذهبية اسمها (قاعدة الإنعاش) بتنقذك بالصفحة الياية.</p>
                            </div>
                        </div>
                    </div>
                </div>
            );

            const renderModule3 = () => (
                <div className="animate-in space-y-6 md:space-y-8">
                    <div className="bg-teal-800 text-white p-6 md:p-8 rounded-3xl shadow-xl relative overflow-hidden border border-teal-700">
                        <div className="absolute top-0 right-0 w-64 h-64 bg-teal-500 rounded-full mix-blend-screen filter blur-[80px] opacity-30 pointer-events-none"></div>
                        <h2 className="text-2xl md:text-3xl font-black mb-4 flex items-center gap-3 relative z-10">
                            <i className="fa-solid fa-person-falling-burst text-teal-300"></i> طيحة الشاطر (لا تغلط مرتين)
                        </h2>
                        <div className="bg-white/10 p-5 rounded-2xl border border-white/20 relative z-10 flex gap-4 items-start backdrop-blur-sm">
                            <i className="fa-solid fa-life-ring text-teal-300 text-3xl mt-1"></i>
                            <p className="text-teal-50 text-base md:text-lg leading-relaxed font-medium">
                                الكمال كذبة! كل الناجحين يغلطون وتطوفهم عاداتهم (سواء دايت، صلاة، دراسة، أو توفير). 
                                السر مو في إنك ما تغلط، السر إنك ترجع بسرعة. 
                                الكاتب حط قانون صارم: <strong className="text-white bg-teal-900/60 px-2 py-0.5 rounded shadow-sm">"عادي تغلط مرة، بس إياك تفوت مرتين ورا بعض!"</strong> لأن الغلطة الثانية هي بداية عادة سيئة يديدة.
                            </p>
                        </div>
                    </div>

                    <div className="bg-white p-6 md:p-8 rounded-3xl border border-slate-200 shadow-sm flex flex-col items-center">
                        <h3 className="font-bold text-slate-800 text-xl md:text-2xl mb-8 w-full text-right border-b pb-4"><i className="fa-solid fa-car-burst text-rose-500 mx-2"></i> اختبار الانعاش السريع:</h3>
                        
                        <div className={`w-full max-w-3xl rounded-3xl p-6 md:p-8 shadow-xl relative overflow-hidden text-center border transition-all duration-300 mb-8
                            ${flashEffect === 'bad' ? 'bg-rose-50 border-rose-500 shake-animation' : flashEffect === 'good' ? 'bg-emerald-50 border-emerald-500 scale-[1.02] shadow-[0_0_30px_rgba(16,185,129,0.3)]' : 'bg-slate-900 border-slate-800'}
                        `}>
                            <div className={`p-5 rounded-2xl border mb-8 shadow-inner transition-colors duration-300
                                ${flashEffect === 'bad' ? 'bg-rose-100 border-rose-300 text-rose-900' : flashEffect === 'good' ? 'bg-emerald-100 border-emerald-300 text-emerald-900' : 'bg-rose-500/20 border-rose-500/30 text-rose-200'}
                            `}>
                                <i className={`fa-solid fa-triangle-exclamation text-5xl mb-4 drop-shadow-md transition-colors duration-300
                                    ${flashEffect === 'bad' ? 'text-rose-600' : flashEffect === 'good' ? 'text-emerald-600' : 'text-rose-400'}
                                `}></i>
                                <h4 className="font-black text-xl md:text-2xl mb-2">الموقف (طافك روتينك!):</h4>
                                <p className="text-base md:text-lg font-medium mt-2 leading-relaxed">
                                    كنت ملتزم، بس اليوم طاح حظك! (سواء طلعت وخربت الدايت، أو نمت وما درست، أو صرفت فلوس التوفير عالقهوة).. باجر قمت من النوم، شنو تقول حق نفسك؟
                                </p>
                            </div>

                            <div className="flex flex-col md:flex-row gap-4 w-full relative z-10">
                                <button 
                                    onClick={() => handleRecoveryChoice('bad')}
                                    className={`flex-1 p-5 rounded-2xl font-bold text-lg transition-all border-4 flex flex-col items-center justify-center gap-3
                                        ${recovery === 'bad' ? 'bg-rose-600 border-rose-400 text-white shadow-[0_0_20px_rgba(225,29,72,0.5)]' : 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700'}
                                    `}
                                >
                                    <i className="fa-solid fa-face-frown text-4xl mb-1"></i>
                                    "خربانة خربانة.. دامني خربت اليوم، خل أكمل خراب وأبدي من الأحد الياي!"
                                </button>
                                
                                <button 
                                    onClick={() => handleRecoveryChoice('good')}
                                    className={`flex-1 p-5 rounded-2xl font-bold text-lg transition-all border-4 flex flex-col items-center justify-center gap-3
                                        ${recovery === 'good' ? 'bg-emerald-600 border-emerald-400 text-white shadow-[0_0_20px_rgba(5,150,105,0.5)]' : 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700'}
                                    `}
                                >
                                    <i className="fa-solid fa-person-running text-4xl mb-1"></i>
                                    "غلطة وحدة ما تدمر تعب الأيام اللي طافت، باجر برجع أقوى والتزم 100%!"
                                </button>
                            </div>
                        </div>

                        {recovery === 'bad' && (
                            <div className="w-full bg-rose-50 border-2 border-rose-400 p-6 rounded-2xl animate-in zoom-in text-center shadow-md">
                                <h4 className="text-rose-700 font-black text-xl mb-2"><i className="fa-solid fa-skull-crossbones mr-2"></i> جذي أنت صنعت عادة سيئة!</h4>
                                <p className="text-rose-900 font-medium text-lg leading-relaxed">الكاتب يقول: الغلطة الأولى مجرد حادث، الغلطة الثانية هي اللي تكسر هويتك وتبرمج مخك على الكسل. لا تعطي مخك عذر!</p>
                            </div>
                        )}

                        {recovery === 'good' && (
                            <div className="w-full bg-emerald-50 border-2 border-emerald-500 p-6 rounded-2xl animate-in zoom-in text-center shadow-lg">
                                <h4 className="text-emerald-700 font-black text-2xl mb-2"><i className="fa-solid fa-crown mr-2"></i> عقلية الأبطال!</h4>
                                <p className="text-emerald-900 font-medium text-lg leading-relaxed">عادي تطيح، المهم إنك (ترتد) بسرعة! ولا يوم بيرفكت أحسن من يوم خربان بالكامل. كمل ولا توقف.</p>
                            </div>
                        )}

                        <div className="w-full my-2 p-6 md:p-10 border-t-2 border-b-2 border-double border-amber-700/40 bg-[#fbf6ea] relative">
                            <div className="text-center text-amber-700/70 text-xs tracking-[0.4em] mb-5 font-bold">❋ مِن أقوالِ أهلِ البيت ❋</div>
                            <p style={{fontFamily: "'Amiri', serif"}} className="text-xl md:text-2xl leading-loose text-center text-stone-800 mb-5">
                                «عوّد نفسك السماح وتجنّب الإلحاح يلزمك الصلاح.»
                            </p>
                            <p className="text-center text-sm md:text-base font-bold text-amber-800 mb-1">عن الإمام علي (عليه السلام)</p>
                            <p className="text-center text-xs md:text-sm text-stone-500 mb-5">(تصنيف غرر الحكم ودرر الكلم، ح١٠١٨٤)</p>
                            <p className="text-xs text-amber-700 font-bold text-center mb-2">المعنى الظاهر:</p>
                            <p className="text-sm md:text-base text-stone-600 leading-relaxed border-t border-amber-700/20 pt-5 text-center">
                                يعني عوّد نفسك تكون سهل ومتسامح وتعدّي، وابتعد عن اللحّة والإصرار على الطلب، وإذا سويت جذي الصلاح بيلزمك ويصير جزء منك.
                            </p>
                        </div>

                        <div className="w-full bg-teal-50 border-r-4 border-teal-500 p-5 md:p-6 rounded-2xl flex gap-4 items-center mt-8 text-right shadow-sm">
                            <i className="fa-solid fa-link text-teal-500 text-3xl"></i>
                            <div>
                                <h5 className="font-black text-teal-800 mb-1 text-lg">🔗 الربط مع المفهوم الياي:</h5>
                                <p className="text-slate-700 text-sm md:text-base font-medium leading-relaxed">ممتاز! تدري شنو اللي يمنعك صج إنك تخربها مرتين وما تسحب؟ إذا كان في عقاب أو (خسارة فلوس) تحرق قلبك! خل نتعلم شلون نوقع عقد توريط مع الربع بالصفحة الياية.</p>
                            </div>
                        </div>
                    </div>
                </div>
            );

            const renderModule4 = () => (
                <div className="animate-in space-y-6 md:space-y-8">
                    <div className="bg-violet-900 text-white p-6 md:p-8 rounded-3xl shadow-xl relative overflow-hidden border border-violet-800">
                        <div className="absolute top-0 right-0 w-64 h-64 bg-violet-500 rounded-full mix-blend-screen filter blur-[80px] opacity-20 pointer-events-none"></div>
                        <h2 className="text-2xl md:text-3xl font-black mb-4 flex items-center gap-3 relative z-10">
                            <i className="fa-solid fa-handshake-angle text-violet-400"></i> عقد التوريط! (الخسارة تعور)
                        </h2>
                        <div className="bg-white/10 p-5 rounded-2xl border border-white/20 relative z-10 flex gap-4 items-start backdrop-blur-sm">
                            <i className="fa-solid fa-file-contract text-violet-300 text-3xl mt-1"></i>
                            <p className="text-violet-50 text-base md:text-lg leading-relaxed font-medium">
                                مخنا يخاف من الخسارة أكثر من حبه للربح! إذا تبي تلتزم غصب، خل عواقب عدم التزامك (مؤلمة وفورية). 
                                شلون؟ وقع <strong className="text-white bg-violet-500/50 px-2 py-0.5 rounded">عقد عادات</strong> مع واحد من ربعك أو أهلك، وادفع من جيبك صج إذا خربت النظام!
                            </p>
                        </div>
                    </div>

                    <div className="bg-white p-6 md:p-8 rounded-3xl border border-slate-200 shadow-sm flex flex-col items-center">
                        <h3 className="font-bold text-slate-800 text-xl md:text-2xl mb-8 w-full text-right border-b pb-4"><i className="fa-solid fa-pen-nib text-violet-500 mx-2"></i> اكتب العقد الحين:</h3>
                        
                        <div className="w-full space-y-5 mb-8 bg-slate-50 p-6 md:p-8 rounded-3xl border-2 border-slate-200 relative">
                            {isSigned && <div className="absolute inset-0 bg-white/60 backdrop-blur-[3px] rounded-3xl z-20 flex items-center justify-center">
                                <div className="stamp-anim border-8 border-emerald-500 text-emerald-600 font-black text-4xl md:text-6xl p-4 md:p-6 rounded-2xl rotate-[-15deg] shadow-lg bg-white/90 shadow-[0_0_50px_rgba(16,185,129,0.3)]">تم التوقيع! 📝</div>
                            </div>}

                            <div>
                                <label className="block text-sm font-bold text-slate-500 mb-2">1. شنو العادة اللي بتلتزم فيها غصب؟</label>
                                <input type="text" placeholder="مثال: أروح النادي / أستغفر ١٠٠ مرة / ما أطلب مطاعم" value={contract.habit} onChange={e => setContract({...contract, habit: e.target.value})} disabled={isSigned} className="w-full p-4 rounded-xl border border-slate-300 outline-none focus:border-violet-500 font-bold text-base md:text-lg bg-white disabled:opacity-50 transition-colors"/>
                            </div>
                            
                            <div>
                                <label className="block text-sm font-bold text-slate-500 mb-2">2. منو اللي بيحاسبك؟ (أخوك، رفيجك، أمك)</label>
                                <input type="text" placeholder="اكتب اسم الشخص..." value={contract.partner} onChange={e => setContract({...contract, partner: e.target.value})} disabled={isSigned} className="w-full p-4 rounded-xl border border-slate-300 outline-none focus:border-violet-500 font-bold text-base md:text-lg bg-white disabled:opacity-50 transition-colors"/>
                            </div>

                            <div className="bg-rose-50 p-6 rounded-2xl border-2 border-rose-200 mt-6">
                                <label className="block text-sm font-bold text-rose-800 mb-4 text-center">3. شكثر بتدفع له إذا ما التزمت؟ (يومياً)</label>
                                <div className="flex items-center gap-6">
                                    <span className="text-xl font-black text-rose-500 shrink-0">1 د.ك</span>
                                    <input type="range" min="1" max="50" value={contract.amount} onChange={e => setContract({...contract, amount: Number(e.target.value)})} disabled={isSigned} className="w-full" />
                                    <span className="text-xl font-black text-rose-500 shrink-0">50 د.ك</span>
                                </div>
                                <div className="text-center mt-6">
                                    <span className="bg-rose-600 text-white font-black text-3xl md:text-5xl px-8 py-3 rounded-2xl shadow-lg border-4 border-rose-200 block md:inline-block w-full md:w-auto">
                                        {contract.amount} د.ك 💸
                                    </span>
                                </div>
                            </div>
                        </div>

                        {isSigned && (
                            <div className="flex justify-center relative z-30 w-full -mt-2">
                                <button type="button" onClick={() => setIsSigned(false)} className="text-violet-700 bg-violet-50 border border-violet-200 hover:bg-violet-100 px-5 py-2 rounded-full font-bold text-sm"><i className="fa-solid fa-pen ml-1"></i> عدّل العقد</button>
                            </div>
                        )}

                        {!isSigned && (
                            <div className="flex justify-center relative z-10 w-full">
                                <button 
                                    onClick={signContract}
                                    disabled={!contract.habit || !contract.partner}
                                    className="bg-violet-600 text-white px-10 py-5 rounded-full font-black text-xl shadow-[0_0_20px_rgba(124,58,237,0.4)] hover:bg-violet-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all hover:scale-105 active:scale-95 flex items-center justify-center gap-3 w-full md:w-auto border-4 border-white"
                                >
                                    <i className="fa-solid fa-fingerprint text-2xl"></i> أوثق العقد وأبصم!
                                </button>
                            </div>
                        )}

                        <div className="w-full mt-8 bg-violet-50 border-r-4 border-violet-500 p-5 md:p-6 rounded-2xl flex gap-4 items-center text-right shadow-sm">
                            <i className="fa-solid fa-link text-violet-500 text-3xl"></i>
                            <div>
                                <h5 className="font-black text-violet-800 mb-1 text-lg">🔗 الربط مع المفهوم الياي:</h5>
                                <p className="text-slate-700 text-sm md:text-base font-medium leading-relaxed">بطل! الحين إنت عرفت اللعبة، تتبعت إنجازك بالستريك، وتورطت بعقد مالي عشان ما تنحاش وتتعايز. باقي خطوة وحدة: نقلب القانون ونخلي العادة الشينة مو مشبعة، وبعدها نصدر (الوثيقة الختامية) اللي تختصر الكتاب كله.</p>
                            </div>
                        </div>
                    </div>
                </div>
            );

            const renderModule5 = () => (
                <div className="animate-in zoom-in-95 duration-500 space-y-6">
                    <div className="bg-gradient-to-br from-slate-900 via-rose-900 to-amber-900 text-white p-8 md:p-12 rounded-3xl shadow-2xl relative overflow-hidden border border-amber-500/50">
                        <div className="absolute top-0 right-0 w-full h-1 bg-gradient-to-r from-transparent via-white to-transparent opacity-30 pointer-events-none"></div>
                        <div className="absolute bottom-0 left-0 w-64 h-64 bg-rose-500 rounded-full mix-blend-screen filter blur-[100px] opacity-30 pointer-events-none"></div>
                        
                        <div className="text-center relative z-10 mb-10">
                            <div className="inline-flex bg-white/10 p-5 rounded-full mb-5 shadow-xl backdrop-blur-sm border border-white/20">
                                <i className="fa-solid fa-trophy text-6xl text-amber-400 drop-shadow-md"></i>
                            </div>
                            <h2 className="text-3xl md:text-4xl font-black mb-3 text-transparent bg-clip-text bg-gradient-to-r from-rose-300 to-amber-300 py-2 leading-relaxed">وثيقة الختام الذهبية! 🏆</h2>
                            <p className="text-rose-100 text-base md:text-lg font-medium">ألف مبروك! طبقت القانون الرابع (خلها مشبعة) وبجذي قفلت قوانين العادات الأربعة. هذي خطتك الجاهزة:</p>
                        </div>

                        <div className="grid md:grid-cols-2 gap-6 relative z-10 max-w-4xl mx-auto">
                            <div className="bg-slate-900/60 backdrop-blur-md border border-rose-500/30 p-6 md:p-8 rounded-2xl hover:bg-slate-800/80 transition-colors shadow-lg">
                                <h4 className="text-rose-400 font-bold mb-4 flex items-center gap-2 text-xl"><i className="fa-solid fa-gift"></i> قانون الإشباع:</h4>
                                <p className="text-white text-base md:text-lg leading-relaxed font-medium">لأن التعب فوري والنتيجة متأخرة، راح أعطي نفسي <strong className="text-amber-300 bg-amber-500/20 px-2 py-0.5 rounded">مكافأة فورية صغيرة</strong> بعد كل عادة زينة أسويها عشان أبرمج مخي يحبها وتصير مشبعة.</p>
                            </div>
                            
                            <div className="bg-slate-900/60 backdrop-blur-md border border-amber-500/30 p-6 md:p-8 rounded-2xl hover:bg-slate-800/80 transition-colors shadow-lg">
                                <h4 className="text-amber-400 font-bold mb-4 flex items-center gap-2 text-xl"><i className="fa-solid fa-fire-flame-curved"></i> سلسلة الإنجاز:</h4>
                                <p className="text-white text-base md:text-lg leading-relaxed font-medium">راح أتعقب عادتي ({trackerName || 'اللي اخترتها'}) لـ 30 يوم. القاعدة تقول: <strong className="text-rose-300 bg-rose-500/20 px-2 py-0.5 rounded">عادي أطيح مرة، بس مستحيل أخربها مرتين</strong> ورا بعض!</p>
                            </div>

                            <div className="bg-slate-900/60 backdrop-blur-md border border-violet-500/30 p-6 md:p-8 rounded-2xl md:col-span-2 hover:bg-slate-800/80 transition-colors shadow-lg text-center">
                                <h4 className="text-violet-300 font-black mb-5 flex items-center justify-center gap-2 text-xl"><i className="fa-solid fa-handshake-angle"></i> عقد التوريط الرسمي:</h4>
                                <div className="bg-black/40 p-6 rounded-xl border-2 border-dashed border-violet-500/50 inline-block w-full max-w-2xl text-right">
                                    <p className="text-white leading-loose font-medium text-lg md:text-xl">
                                        "أنا أتعهد إني ألتزم بـ <strong className="text-emerald-400">{contract.habit || '[الخطوات]'}</strong>. <br/>وإذا ما التزمت، راح أدفع <strong className="text-rose-400 bg-rose-500/20 px-2 rounded font-black">{contract.amount} د.ك</strong> كاش حق <strong className="text-amber-300">{contract.partner || '[الشريك]'}</strong> بدون أي أعذار!"
                                    </p>
                                    <div className="mt-8 flex justify-end">
                                        <div className="text-center">
                                            {isSigned ? <i className="fa-solid fa-fingerprint text-emerald-500 text-5xl opacity-80 mb-2"></i> : <div className="w-16 h-1 border-b-2 border-white/50 mb-2 mx-auto"></div>}
                                            <span className="text-slate-400 font-bold text-sm">البصمة / التوقيع</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="my-10 max-w-3xl mx-auto relative z-10 p-6 md:p-10 border-t-2 border-b-2 border-double border-amber-400/60 bg-[#fbf6ea] shadow-2xl">
                            <div className="text-center text-amber-700/70 text-xs tracking-[0.4em] mb-5 font-bold">❋ مِن أقوالِ أهلِ البيت ❋</div>
                            <p style={{fontFamily: "'Amiri', serif"}} className="text-xl md:text-2xl leading-loose text-center text-stone-800 mb-5">
                                «أصعب السياسات نقل العادات.»
                            </p>
                            <p className="text-center text-sm md:text-base font-bold text-amber-800 mb-1">عن الإمام علي (عليه السلام)</p>
                            <p className="text-center text-xs md:text-sm text-stone-500 mb-5">(تصنيف غرر الحكم ودرر الكلم، ح٧٤٧٩)</p>
                            <p className="text-xs text-amber-700 font-bold text-center mb-2">المعنى الظاهر:</p>
                            <p className="text-sm md:text-base text-stone-600 leading-relaxed border-t border-amber-700/20 pt-5 text-center">
                                يعني أصعب شي تديره هو إنك تنقل عادة أو تغيّرها، لأن العادة إذا ثبتت صارت مثل الطبع. عشان جذي تغييرها يبيله صبر وجهاد وتدرّج، واللي ينجح فيه سوّى أصعب شي.
                            </p>
                        </div>

                        <div className="no-print mt-12 relative z-10">

                            <ShareCard theme="rose" fileName="wathiqat-al-khitam" title="وثيقة الختام الذهبية 🏆" subtitle="القانون الرابع: خلها مشبعة"
                                lines={[
                                    { label: 'تحدي الـ 30 يوم', value: trackerName ? `${trackerName} — أنجزت ${streakCount} من 30 يوم` : '' },
                                    { label: 'قاعدتي', value: 'عادي أطيح مرة، بس مستحيل أخربها مرتين ورا بعض' },
                                    { label: 'خطة الكسر (خلها مو مشبعة)', value: inv.habit && Number(inv.times) > 0 ? `${inv.habit} تكلفني ${Math.round((Number(inv.kd) || 0) * Number(inv.times) * 52)} د.ك بالسنة` : '' },
                                    { label: 'عقد التوريط', value: contract.habit && contract.partner ? `ألتزم بـ ${contract.habit}، وإذا ما التزمت أدفع ${contract.amount} د.ك حق ${contract.partner}` : '' },
                                ]}
                                disabled={!trackerName && !contract.habit}
                                disabledHint="عبّ التحدي والعقد عشان تطلع بطاقتك." />

                        </div>
                    </div>
                </div>
            );

            return <LessonShell page="fourth-law" badge="القانون الرابع: خلها مشبعة" modules={modules} render={(id) => [null, renderModule1, renderModule2, renderModule3, renderModule4, () => <Invert4 inv={inv} setInv={setInv} />, renderModule5][id]()} quiz={QUIZ} next={{ href: 'advanced-tactics.html', label: 'التكتيكات المتقدمة' }} finishTitle="القانون الرابع" />;
        };

createRoot(document.getElementById('root')).render(<App />);
