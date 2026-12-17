import React, { useState, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { makePersist, LessonShell, ShareCard, Hadith, burst } from '../shared.jsx';
import { QUIZ } from './quiz-advanced-tactics.js';

const useP = makePersist('advanced-tactics');

const ConfettiOnce = () => { useEffect(() => { burst(['#fbbf24', '#f59e0b', '#d97706']); }, []); return null; };

        

        const App = () => {
            

            // --- Module 1 State (Genetics & Personality Match) ---
            const [vibe, setVibe] = useP('vibe', null);

            // --- Module 2 State (Goldilocks Rule - Flow State Simulator) ---
            const [difficulty, setDifficulty] = useP('difficulty', 50);

            const getFlowState = () => {
                if (difficulty < 20) return { status: 'dead', text: 'تافه جداً 😴', color: 'text-slate-500', bg: 'bg-slate-800/80', glow: 'rgba(100,116,139,1)', border: 'border-slate-500', desc: 'نفس اللي يلعب فيفا ضد ياهل عمره 4 سنين! مستحيل تكمل لأن مخك طفا من الملل.' };
                if (difficulty < 45) return { status: 'boredom', text: 'بداية الملل 🥱', color: 'text-sky-400', bg: 'bg-sky-900/40', glow: 'rgba(56,189,248,1)', border: 'border-sky-500', desc: 'الروتين صار مكرر وماكو شي يديد يحفزك وتبي تخلص بسرعة.' };
                if (difficulty > 85) return { status: 'impossible', text: 'مستحيل ومحبط 💀', color: 'text-rose-600', bg: 'bg-rose-900/60', glow: 'rgba(225,29,72,1)', border: 'border-rose-500', desc: 'نفس اللي يلعب فيفا ضد بطل العالم! راح تكسر اليدة وتهد اللعبة من القهر.' };
                if (difficulty > 65) return { status: 'anxiety', text: 'ضغط وتوتر 🥵', color: 'text-orange-500', bg: 'bg-orange-900/50', glow: 'rgba(249,115,22,1)', border: 'border-orange-500', desc: 'صعب حيل، قاعد تحرق أعصابك وتستنزف إرادتك وراح تنهّق قريب.' };
                return { status: 'flow', text: 'منطقة التدفق (الوحش) 👑🔥', color: 'text-amber-400', bg: 'bg-amber-900/60', glow: 'rgba(250,204,21,1)', border: 'border-amber-400', desc: 'هني الإدمان الإيجابي! التحدي أعلى من مستواك بشعرة (نفس لما تلعب ضد رفيجك اللي مستواه مقارب لك)، مخك يفرز دوبامين ومندمج 100%!' };
            };
            const flow = getFlowState();

            useEffect(() => {
                document.documentElement.style.setProperty('--thumb-color', flow.glow);
            }, [difficulty, flow.glow]);

            // --- Module 3 State (The Habit Trap & Glass Ceiling) ---
            const [reps, setReps] = useP('reps', 0);
            const [isFocused, setIsFocused] = useP('isFocused', false);
            const [isShattered, setIsShattered] = useP('isShattered', false);
            const [floatingPluses, setFloatingPluses] = useState([]);

            const doHabit = (e) => {
                if (reps < 12) setReps(r => r + 1);
                
                // Floating +1% Effect
                const rect = e.currentTarget.getBoundingClientRect();
                const x = Math.random() * (rect.width - 40) + 10; // keep within button
                const id = Date.now();
                setFloatingPluses(prev => [...prev, { id, x }]);
                setTimeout(() => setFloatingPluses(prev => prev.filter(p => p.id !== id)), 1000);
            };
            
            const activateFocus = () => {
                setIsShattered(true);
                setTimeout(() => setIsFocused(true), 500);
            };

            const resetHabit = () => { setReps(0); setIsFocused(false); setIsShattered(false); };

            let skillLevel = 0;
            if (!isFocused) {
                skillLevel = Math.min(60, reps * 15); // Caps at 60%
            } else {
                skillLevel = Math.min(100, 60 + ((reps - 4) * 10)); // Climbs to 100%
            }

            // --- Module 4 State (Terminal Purge) ---
            const [review, setReview] = useP('review', { keep: '', drop: '', learn: '' });
            const [isPurging, setIsPurging] = useState(false);
            const [purgeDone, setPurgeDone] = useP('purgeDone', false);
            const [matrixText, setMatrixText] = useP('matrixText', '');

            const runPurge = () => {
                setIsPurging(true);
                setMatrixText('');
                let count = 0;
                const lines = [
                    "> Analyzing behavioral patterns...",
                    "> Deleting obsolete habits...",
                    "> Removing comfort-zone dependencies...",
                    "> Compiling lessons learned...",
                    "> Optimizing dopamine pathways...",
                    "> Rebooting system... SUCCESS!"
                ];
                
                const interval = setInterval(() => {
                    setMatrixText(prev => prev + '\n' + lines[count]);
                    count++;
                    if(count >= lines.length) {
                        clearInterval(interval);
                        setTimeout(() => {
                            setIsPurging(false);
                            setPurgeDone(true);
                        }, 1000);
                    }
                }, 600);
            };

            // --- Module 5 (Dynamic Date) ---
            const today = new Date().toLocaleDateString('ar-KW', { year: 'numeric', month: 'long', day: 'numeric' });
            const [certName, setCertName] = useP('certName', '');

            const modules = [
                { id: 1, title: 'رادار الجينات', subtitle: 'العب بملعبك', icon: 'fa-dna' },
                { id: 2, title: 'وزنية الحماس', subtitle: 'جولديلوكس', icon: 'fa-scale-unbalanced' },
                { id: 3, title: 'فخ العادات', subtitle: 'حاجز الاحتراف', icon: 'fa-chart-line' },
                { id: 4, title: 'تنظيف النظام', subtitle: 'ترمينال المراجعة', icon: 'fa-terminal' },
                { id: 5, title: 'شهادة الماستر', subtitle: 'ختام الأساطير', icon: 'fa-crown' },
            ];

            const renderModule1 = () => (
                <div className="animate-in space-y-6 md:space-y-8">
                    <div className="bg-slate-800 text-white p-6 md:p-8 rounded-3xl shadow-xl relative overflow-hidden border border-slate-700">
                        <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500 rounded-full mix-blend-screen filter blur-[90px] opacity-20 pointer-events-none"></div>
                        <h2 className="text-2xl md:text-3xl font-black mb-4 flex items-center gap-3 relative z-10 text-indigo-400">
                            <i className="fa-solid fa-dna"></i> رادار الجينات (العب بملعبك)
                        </h2>
                        <div className="bg-slate-900/80 p-5 rounded-2xl border border-slate-600 relative z-10 flex gap-4 items-start backdrop-blur-md shadow-inner">
                            <i className="fa-solid fa-fingerprint text-indigo-300 text-3xl mt-1 drop-shadow-md"></i>
                            <p className="text-slate-300 text-base md:text-lg leading-relaxed font-medium">
                                الكاتب يقول: <strong className="text-white bg-indigo-500/30 px-2 py-0.5 rounded">"الجينات لا تحدد مصيرك، لكنها تحدد فرصك!"</strong>. 
                                أكبر غلطة إنك تقلد عادة أو بزنس رفيجك بس لأنها نفعت معاه. اختار العادات اللي تتناسب مع (طبيعتك وشخصيتك)، عشان تصير اللعبة سهلة لك وأنت مستمتع، وصعبة لغيرك!
                            </p>
                        </div>
                    </div>

                    <div className="bg-slate-800 p-6 md:p-8 rounded-3xl border border-slate-700 shadow-2xl flex flex-col items-center">
                        <h3 className="font-bold text-slate-100 text-xl md:text-2xl mb-8 w-full text-right border-b border-slate-700 pb-4"><i className="fa-solid fa-satellite-dish text-indigo-500 mx-2 animate-pulse"></i> اكتشف مسارك السري:</h3>
                        
                        <p className="text-slate-400 mb-6 font-bold text-lg">شنو جوك أكثر؟ اختار طبيعتك عشان نعطيك الخلطة الصح:</p>

                        <div className="grid md:grid-cols-3 gap-5 w-full mb-8 relative z-10">
                            <button 
                                onClick={() => setVibe('active')}
                                className={`p-6 rounded-2xl border-2 transition-all duration-300 flex flex-col items-center justify-center gap-4 font-bold text-lg
                                    ${vibe === 'active' ? 'bg-indigo-600 border-indigo-400 text-white scale-105 shadow-[0_0_30px_rgba(99,102,241,0.5)]' : 'bg-slate-900 border-slate-700 text-slate-400 hover:bg-slate-800 hover:border-indigo-500/50 hover:text-indigo-200'}
                                `}
                            >
                                <div className="text-5xl drop-shadow-md">🏃‍♂️🔥</div>
                                حركي وما أحب القعدة
                            </button>
                            <button 
                                onClick={() => setVibe('calm')}
                                className={`p-6 rounded-2xl border-2 transition-all duration-300 flex flex-col items-center justify-center gap-4 font-bold text-lg
                                    ${vibe === 'calm' ? 'bg-emerald-600 border-emerald-400 text-white scale-105 shadow-[0_0_30px_rgba(16,185,129,0.5)]' : 'bg-slate-900 border-slate-700 text-slate-400 hover:bg-slate-800 hover:border-emerald-500/50 hover:text-emerald-200'}
                                `}
                            >
                                <div className="text-5xl drop-shadow-md">🧘‍♂️🎧</div>
                                هادي وأحب الرواق
                            </button>
                            <button 
                                onClick={() => setVibe('social')}
                                className={`p-6 rounded-2xl border-2 transition-all duration-300 flex flex-col items-center justify-center gap-4 font-bold text-lg
                                    ${vibe === 'social' ? 'bg-amber-600 border-amber-400 text-white scale-105 shadow-[0_0_30px_rgba(245,158,11,0.5)]' : 'bg-slate-900 border-slate-700 text-slate-400 hover:bg-slate-800 hover:border-amber-500/50 hover:text-amber-200'}
                                `}
                            >
                                <div className="text-5xl drop-shadow-md">🗣️🌍</div>
                                اجتماعي وأحب السوالف
                            </button>
                        </div>

                        {vibe === 'active' && (
                            <div className="w-full bg-slate-900 border border-indigo-500/50 p-6 md:p-8 rounded-2xl animate-in zoom-in shadow-xl text-right">
                                <div className="grid md:grid-cols-2 gap-4">
                                    <div className="bg-rose-900/20 p-5 rounded-xl border border-rose-500/30">
                                        <p className="text-rose-400 font-black mb-3 text-lg"><i className="fa-solid fa-xmark text-xl"></i> العادة الغلط (بتعاني):</p>
                                        <p className="text-slate-300 font-medium leading-relaxed">بزنس يعتمد عالتصميم المكتبي ساعات طويلة، برمجة، تقرأ كتب مطولة بالغرفة، أو تلعب يوجا وتتأمل.</p>
                                    </div>
                                    <div className="bg-emerald-900/20 p-5 rounded-xl border border-emerald-500/30">
                                        <p className="text-emerald-400 font-black mb-3 text-lg"><i className="fa-solid fa-check text-xl"></i> العادة الصح (بتكسر الدنيا):</p>
                                        <p className="text-slate-300 font-medium leading-relaxed">بزنس ميداني (عقارات/تصوير)، كروسفت، تسمع بودكاست وأنت تمشي برا، أو تشتغل وأنت واقف (Standing Desk).</p>
                                    </div>
                                </div>
                                <div className="mt-6 text-center font-black bg-indigo-900/40 p-4 rounded-xl border border-indigo-500/40 text-indigo-200 text-lg shadow-inner">
                                    💡 الزبدة: استغل طاقتك العالية بأشياء حركية، ولا تجبر نفسك عالهدوء المبالغ فيه اللي بيخليك تكتئب!
                                </div>
                            </div>
                        )}

                        {vibe === 'calm' && (
                            <div className="w-full bg-slate-900 border border-emerald-500/50 p-6 md:p-8 rounded-2xl animate-in zoom-in shadow-xl text-right">
                                <div className="grid md:grid-cols-2 gap-4">
                                    <div className="bg-rose-900/20 p-5 rounded-xl border border-rose-500/30">
                                        <p className="text-rose-400 font-black mb-3 text-lg"><i className="fa-solid fa-xmark text-xl"></i> العادة الغلط (بتعاني):</p>
                                        <p className="text-slate-300 font-medium leading-relaxed">بزنس يعتمد عالمبيعات المباشرة وإقناع الناس، رياضات جماعية مزعجة، أو دورات فيها تفاعل وجمهور وايد.</p>
                                    </div>
                                    <div className="bg-emerald-900/20 p-5 rounded-xl border border-emerald-500/30">
                                        <p className="text-emerald-400 font-black mb-3 text-lg"><i className="fa-solid fa-check text-xl"></i> العادة الصح (بتكسر الدنيا):</p>
                                        <p className="text-slate-300 font-medium leading-relaxed">برمجة، تداول أسهم، كتابة، تصميم جرافيك، قراءة كتب دسمة، تمرين حديد بروحك وأنت حاط سماعتك وتسمع قرآن.</p>
                                    </div>
                                </div>
                                <div className="mt-6 text-center font-black bg-emerald-900/40 p-4 rounded-xl border border-emerald-500/40 text-emerald-200 text-lg shadow-inner">
                                    💡 الزبدة: هدوئك يعني "قوة تركيز وعمق" مو طبيعية، استغله بالمهارات والـ (Deep Work) اللي غيرك يمل منها!
                                </div>
                            </div>
                        )}

                        {vibe === 'social' && (
                            <div className="w-full bg-slate-900 border border-amber-500/50 p-6 md:p-8 rounded-2xl animate-in zoom-in shadow-xl text-right">
                                <div className="grid md:grid-cols-2 gap-4">
                                    <div className="bg-rose-900/20 p-5 rounded-xl border border-rose-500/30">
                                        <p className="text-rose-400 font-black mb-3 text-lg"><i className="fa-solid fa-xmark text-xl"></i> العادة الغلط (بتعاني):</p>
                                        <p className="text-slate-300 font-medium leading-relaxed">مشاريع تعزلك عن العالم (مثل البرمجة بروحك)، دراسة بروحك لساعات طويلة راح تخليك تنام!</p>
                                    </div>
                                    <div className="bg-emerald-900/20 p-5 rounded-xl border border-emerald-500/30">
                                        <p className="text-emerald-400 font-black mb-3 text-lg"><i className="fa-solid fa-check text-xl"></i> العادة الصح (بتكسر الدنيا):</p>
                                        <p className="text-slate-300 font-medium leading-relaxed">بزنس مبيعات أو تسويق، قروبات دراسة (Study Groups)، تعلم لغات بالممارسة، أندية رياضية (بادل/كرة).</p>
                                    </div>
                                </div>
                                <div className="mt-6 text-center font-black bg-amber-900/40 p-4 rounded-xl border border-amber-500/40 text-amber-200 text-lg shadow-inner">
                                    💡 الزبدة: كاريزماتك ومهاراتك الاجتماعية كنز، أي عادة تبيها أو بزنس تبيه.. اربطه بالناس عشان تبدع!
                                </div>
                            </div>
                        )}

                        <div className="no-print w-full bg-slate-900 border-r-4 border-indigo-500 p-5 rounded-2xl flex gap-4 items-center mt-8 shadow-sm text-right">
                            <i className="fa-solid fa-forward-step text-indigo-500 text-3xl"></i>
                            <div>
                                <h5 className="font-black text-indigo-300 mb-1 text-lg">الخطوة الياية:</h5>
                                <p className="text-slate-400 text-sm md:text-base font-medium leading-relaxed">عرفنا العادة اللي تناسبك. بس شلون تظل متحمس ومولع طول الشهر بدون لا يطفى شغفك؟ الجواب باختراع اسمه (قاعدة جولديلوكس) بالصفحة الياية.</p>
                            </div>
                        </div>
                    </div>
                </div>
            );

            const renderModule2 = () => (
                <div className="animate-in space-y-6 md:space-y-8">
                    <div className="bg-slate-800 text-white p-6 md:p-8 rounded-3xl shadow-xl relative overflow-hidden border border-slate-700">
                        <div className="absolute top-0 right-0 w-64 h-64 bg-amber-500 rounded-full mix-blend-screen filter blur-[80px] opacity-10 pointer-events-none"></div>
                        <h2 className="text-2xl md:text-3xl font-black mb-4 flex items-center gap-3 relative z-10 text-amber-400">
                            <i className="fa-solid fa-scale-unbalanced"></i> وزنية الحماس (قاعدة جولديلوكس)
                        </h2>
                        <div className="bg-slate-900/80 p-5 rounded-2xl border border-slate-600 relative z-10 flex gap-4 items-start backdrop-blur-md shadow-inner">
                            <i className="fa-solid fa-temperature-half text-amber-300 text-3xl mt-1 drop-shadow-md"></i>
                            <p className="text-slate-300 text-base md:text-lg leading-relaxed font-medium">
                                مخنا يموت بشي اسمه "تحدي"، بس بشروط دقيقة جداً! 
                                إذا العادة سهلة راح <strong className="text-sky-300">تمل</strong>. وإذا العادة مستحيلة راح <strong className="text-rose-400">تحبط وتنسحب</strong>. 
                                السر الخفي للمحترفين إنهم يلقون <strong className="text-amber-400 bg-amber-900/40 px-2 py-0.5 rounded">"وزنية الحماس"</strong> (تحدي أعلى من مستواك بشعرة وحدة بس!).
                            </p>
                        </div>
                    </div>

                    <div className="bg-slate-800 p-6 md:p-8 rounded-3xl border border-slate-700 shadow-2xl text-center">
                        <h3 className="font-bold text-slate-100 text-xl md:text-2xl mb-6 border-b border-slate-700 pb-4"><i className="fa-solid fa-gamepad text-amber-500 mx-2"></i> مختبر التدفق الذهني:</h3>
                        
                        <p className="text-slate-300 mb-6 font-black text-lg bg-slate-900 p-3 rounded-xl border border-slate-700 inline-block px-6">مستواك ومهارتك الحالية بالنص (50). حرك مؤشر "صعوبة التحدي" وشوف مخك شصير فيه:</p>
                        
                        <div className="w-full bg-slate-900 p-6 md:p-10 rounded-3xl shadow-[inset_0_4px_20px_rgba(0,0,0,0.5)] border-2 border-slate-700 relative overflow-hidden transition-all duration-500 mt-4">
                            
                            {/* Dynamic background glow based on slider */}
                            <div className={`absolute inset-0 opacity-30 transition-colors duration-500 ${flow.bg}`}></div>
                            
                            <div className="relative z-20 mb-10">
                                {/* Digital Number Display */}
                                <div className="flex justify-center mb-6">
                                    <div className={`px-6 py-2 rounded-2xl font-black text-3xl md:text-4xl border-2 shadow-lg transition-all duration-300 ${flow.color} ${flow.bg} ${flow.border} bg-opacity-80 backdrop-blur-sm`}>
                                        الصعوبة: {difficulty}%
                                    </div>
                                </div>

                                <input 
                                    type="range" 
                                    min="0" max="100" 
                                    value={difficulty} 
                                    onChange={(e) => setDifficulty(Number(e.target.value))} 
                                    className={`w-full ${flow.status === 'anxiety' || flow.status === 'impossible' ? 'shake-light' : ''}`}
                                />
                                <div className="flex justify-between text-xs md:text-sm font-black text-slate-400 mt-6 px-2">
                                    <span className="text-slate-500">سهل جداً (0)</span>
                                    <span className="text-amber-500 bg-amber-900/30 px-3 py-1 rounded-full border border-amber-500/30">مستواك الحالي (50)</span>
                                    <span className="text-rose-500">مستحيل (100)</span>
                                </div>
                            </div>

                            <div className={`relative z-10 min-h-[12rem] flex flex-col items-center justify-center p-6 md:p-8 rounded-3xl bg-slate-900/90 border-2 backdrop-blur-xl transition-all duration-500 shadow-2xl
                                ${flow.status === 'flow' ? 'border-amber-500/80 shadow-[0_0_40px_rgba(250,204,21,0.2)]' : 'border-slate-700'}
                            `}>
                                <div className={`text-6xl md:text-7xl mb-4 transition-all duration-500 drop-shadow-xl
                                    ${flow.status === 'flow' ? 'glow-gold float-anim rounded-full' : ''} 
                                    ${flow.status === 'anxiety' ? 'shake-light' : ''}
                                    ${flow.status === 'impossible' ? 'shake-heavy' : ''}
                                `}>
                                    {flow.status === 'dead' ? '😴' : flow.status === 'boredom' ? '🥱' : flow.status === 'anxiety' ? '🥵' : flow.status === 'impossible' ? '💀' : '👑🔥'}
                                </div>
                                <h4 className={`text-2xl md:text-3xl font-black mb-3 transition-colors duration-500 ${flow.color} drop-shadow-md`}>
                                    {flow.text}
                                </h4>
                                <p className="text-slate-300 font-bold text-base md:text-lg leading-relaxed max-w-2xl bg-slate-800/80 p-4 rounded-xl border border-slate-700/50 mt-2">
                                    {flow.desc}
                                </p>
                            </div>
                        </div>

                        <div className="no-print w-full bg-slate-900 border-r-4 border-amber-500 p-5 rounded-2xl flex gap-4 items-center mt-8 shadow-sm text-right">
                            <i className="fa-solid fa-forward-step text-amber-500 text-3xl"></i>
                            <div>
                                <h5 className="font-black text-amber-300 mb-1 text-lg">الخطوة الياية:</h5>
                                <p className="text-slate-400 text-sm md:text-base font-medium leading-relaxed">حلو، صرت تلعب بالوزنية صح وما تمل من الروتين! بس في صدمة خفية.. العادة إذا تكررت وايد وصارت "روتين أعمى" مستواك راح يوقف! شلون تكسر السقف الزجاجي وتصير "محترف"؟ السر بالصفحة الياية.</p>
                            </div>
                        </div>
                    </div>
                </div>
            );

            const renderModule3 = () => (
                <div className="animate-in space-y-6 md:space-y-8">
                    <div className="bg-slate-800 text-white p-6 md:p-8 rounded-3xl shadow-xl relative overflow-hidden border border-slate-700">
                        <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500 rounded-full mix-blend-screen filter blur-[90px] opacity-10 pointer-events-none"></div>
                        <h2 className="text-2xl md:text-3xl font-black mb-4 flex items-center gap-3 relative z-10 text-emerald-400">
                            <i className="fa-solid fa-chart-line"></i> فخ العادات (كسر الحاجز)
                        </h2>
                        <div className="bg-slate-900/80 p-5 rounded-2xl border border-slate-600 relative z-10 flex gap-4 items-start backdrop-blur-md shadow-inner">
                            <i className="fa-solid fa-triangle-exclamation text-rose-400 text-3xl mt-1 drop-shadow-md"></i>
                            <p className="text-slate-300 text-base md:text-lg leading-relaxed font-medium">
                                الصدمة الأكبر: العادات سلاح ذو حدين! لما تسوي الشي كل يوم، يصير "أوتوماتيكي" (بدون تفكير)، وهني <strong className="text-rose-400 border-b-2 border-rose-500">يوقف تطورك!</strong> (نفس اللي يسوق سيارة له 10 سنين بس مهارته للحين عادية). 
                                <br/><br/>المعادلة السحرية للاحتراف: <strong className="text-emerald-400 bg-emerald-900/40 px-3 py-1 rounded-lg border border-emerald-500/50 shadow-sm mt-2 inline-block">العادات + الممارسة المتعمدة (التركيز على الغلط وتعديله) = الاحتراف 👑</strong>
                            </p>
                        </div>
                    </div>

                    <div className="bg-slate-800 p-6 md:p-8 rounded-3xl border border-slate-700 shadow-2xl flex flex-col items-center text-center">
                        <h3 className="font-bold text-slate-100 text-xl md:text-2xl mb-8 w-full text-right border-b border-slate-700 pb-4"><i className="fa-solid fa-hammer text-emerald-500 mx-2"></i> محاكي طريق الاحتراف:</h3>
                        
                        <p className="text-slate-300 mb-6 font-bold text-lg bg-slate-900 p-3 rounded-xl border border-slate-700 px-6 inline-block">طق زر "تكرار العادة" وشوف مستواك (مهارتك) وين يوقف:</p>

                        <div className="w-full max-w-2xl bg-slate-900 rounded-3xl p-6 md:p-10 shadow-[inset_0_4px_20px_rgba(0,0,0,0.5)] relative overflow-hidden border border-slate-700 mb-8">
                            
                            <h4 className="text-white font-black text-xl mb-6 text-right flex justify-between items-end">
                                <span>نسبة مهارتك (Skill Level):</span>
                                <span className={`text-sm ${isFocused ? 'text-emerald-400' : 'text-slate-500'}`}>{isFocused ? 'التركيز الذهني: مفعل ✅' : 'التركيز الذهني: معطل ❌'}</span>
                            </h4>
                            
                            {/* Progress Bar Container */}
                            <div className="w-full bg-slate-800 h-12 md:h-14 rounded-full border-2 border-slate-600 overflow-hidden relative z-10 mb-10 p-1 shadow-inner">
                                <div 
                                    className={`h-full rounded-full transition-all duration-700 ease-out flex items-center justify-end px-4 font-black text-lg md:text-xl
                                        ${skillLevel >= 100 ? 'bg-gradient-to-r from-amber-400 to-yellow-600 text-slate-900 glow-gold' : isFocused ? 'bg-emerald-500 text-white shadow-[0_0_15px_rgba(16,185,129,0.5)]' : 'bg-slate-500 text-white'}
                                    `}
                                    style={{ width: `${Math.max(10, skillLevel)}%` }}
                                >
                                    {skillLevel}%
                                </div>
                                
                                {/* The Glass ceiling mark */}
                                {!isShattered && (
                                    <div className={`absolute top-0 bottom-0 w-2 bg-white/50 backdrop-blur-md border-l border-white shadow-[0_0_10px_rgba(255,255,255,0.8)] z-20 transition-all ${reps >= 4 ? 'bg-rose-500/80 border-rose-400 shadow-[0_0_15px_rgba(244,63,94,0.8)]' : ''}`} style={{left: '60%'}}></div>
                                )}
                                
                                {/* Shatter Animation Element */}
                                {isShattered && (
                                    <div className="absolute top-0 bottom-0 w-2 z-20 glass-shatter bg-white" style={{left: '60%'}}></div>
                                )}
                            </div>

                            {/* Buttons Area */}
                            <div className="flex flex-col gap-5 w-full relative">
                                <button 
                                    onClick={doHabit}
                                    disabled={reps >= 12 || (reps >= 4 && !isFocused)}
                                    className={`relative overflow-hidden px-8 py-5 rounded-2xl font-black text-xl shadow-lg transition-all active:scale-95 flex justify-center items-center gap-3 border-b-4
                                        ${(reps >= 4 && !isFocused) ? 'bg-slate-800 text-slate-500 border-slate-700 cursor-not-allowed' : 'bg-indigo-600 hover:bg-indigo-500 text-white border-indigo-800 hover:shadow-[0_0_20px_rgba(99,102,241,0.5)]'}
                                    `}
                                >
                                    <i className="fa-solid fa-repeat"></i> {reps === 0 ? 'ابتدئ الممارسة' : `تكرار العادة (رقم ${reps})`}
                                    
                                    {/* Floating +1% effect container inside button relative area */}
                                    {floatingPluses.map(p => (
                                        <span key={p.id} className="float-up text-2xl" style={{ left: `${p.x}px`, bottom: '20px' }}>+1%</span>
                                    ))}
                                </button>
                                
                                {reps >= 4 && !isFocused && !isShattered && (
                                    <div className="animate-in pop-in bg-rose-900/40 border-2 border-rose-500/50 p-6 rounded-2xl mt-2 text-rose-200 shadow-lg">
                                        <i className="fa-solid fa-ban text-rose-400 mb-3 text-4xl drop-shadow-md"></i>
                                        <h4 className="font-black text-xl mb-2 text-white">السقف الزجاجي! (الطيار الآلي)</h4>
                                        <p className="font-bold mb-5 leading-relaxed text-rose-100">وقفت! دخلت مرحلة الروتين الأعمى، صرت تسويها بدون تركيز فمستحيل تتطور وتتعدى 60%.</p>
                                        <button 
                                            onClick={activateFocus}
                                            className="bg-emerald-500 hover:bg-emerald-400 text-slate-900 px-6 py-4 rounded-xl font-black text-lg w-full shadow-[0_0_20px_rgba(16,185,129,0.5)] transition-all hover:scale-105"
                                        >
                                            <i className="fa-solid fa-hammer mr-2"></i> فعل التركيز واكسر الحاجز!
                                        </button>
                                    </div>
                                )}

                                {isFocused && skillLevel < 100 && (
                                    <div className="animate-in zoom-in text-emerald-300 font-bold bg-emerald-900/30 p-4 rounded-xl border border-emerald-500/30 shadow-inner text-lg">
                                        <i className="fa-solid fa-check-circle mr-2 text-emerald-400"></i> ممتاز! أنت الحين تقيّم أغلاطك وتركز.. كمل ممارسة!
                                    </div>
                                )}

                                {skillLevel >= 100 && (
                                    <div className="animate-in pop-in text-slate-900 font-black text-3xl bg-gradient-to-r from-yellow-400 to-amber-500 p-6 rounded-2xl border-4 border-amber-200 glow-gold shadow-2xl mt-4">
                                        <i className="fa-solid fa-crown text-4xl mb-2 block"></i> وصلت مرحلة الاحتراف (Mastery)!
                                    </div>
                                )}
                            </div>
                            
                            {(reps > 0) && (
                                <button onClick={resetHabit} className="mt-8 text-slate-500 hover:text-white text-sm font-bold bg-slate-800 px-4 py-2 rounded-lg transition-colors"><i className="fa-solid fa-rotate-right mr-1"></i> صفر المحاكي وجرب ثاني</button>
                            )}
                        </div>

                        <div className="w-full space-y-6 mb-6">
                            <div className="my-2 p-6 md:p-10 border-t-2 border-b-2 border-double border-amber-500/40 bg-stone-900/60 relative">
                                <div className="text-center text-amber-500/70 text-xs tracking-[0.4em] mb-5 font-bold">❋ مِن أقوالِ أهلِ البيت ❋</div>
                                <p style={{fontFamily: "'Amiri', serif"}} className="text-xl md:text-2xl leading-loose text-center text-amber-100 mb-5">
                                    «الفضيلة غلبة العادة، وقال: أفضل العبادة غلبة العادة.»
                                </p>
                                <p className="text-center text-sm md:text-base font-bold text-amber-400 mb-1">عن الإمام علي (عليه السلام)</p>
                                <p className="text-center text-xs md:text-sm text-slate-400 mb-5">(تصنيف غرر الحكم ودرر الكلم، ح٧٤٧٦ وح٣٩٤٧)</p>
                                <p className="text-xs text-amber-500 font-bold text-center mb-2">📖 من الشروح: آية الله السيد هادي المدرسي</p>
                                <p className="text-sm md:text-base text-slate-300 leading-relaxed border-t border-amber-500/20 pt-5 text-center">
                                    في مقالته "تدرّب على التحكّم بعاداتك" (بخصوص الشطر الأول من الحكمة فقط): "من الطبيعي أن نترك ما تعودنا عليه من سوء، غير أن الأمر بحاجة إلى تدريب، يقول أمير المؤمنين عليه السلام: 'الفضيلة غلبة العادة'."
                                </p>
                            </div>
                        </div>

                        <div className="no-print w-full bg-slate-900 border-r-4 border-emerald-500 p-5 rounded-2xl flex gap-4 items-center mt-4 text-right shadow-sm">
                            <i className="fa-solid fa-forward-step text-emerald-500 text-3xl"></i>
                            <div>
                                <h5 className="font-black text-emerald-400 mb-1 text-lg">الخطوة الياية:</h5>
                                <p className="text-slate-400 text-sm md:text-base font-medium leading-relaxed">عرفنا إننا لازم "نراجع أخطاءنا" ونركز عشان نصير محترفين ونكسر الروتين. عشان جذي الناجحين يسوون فحص شامل حق أنظمتهم وعاداتهم كل سنة. تعال نسوي هالفحص بـ (ترمينال المراجعة).</p>
                            </div>
                        </div>
                    </div>
                </div>
            );

            const renderModule4 = () => (
                <div className="animate-in space-y-6 md:space-y-8">
                    <div className="bg-slate-800 text-white p-6 md:p-8 rounded-3xl shadow-xl relative overflow-hidden border border-slate-700">
                        <div className="absolute top-0 left-0 w-64 h-64 bg-cyan-500 rounded-full mix-blend-screen filter blur-[90px] opacity-10 pointer-events-none"></div>
                        <h2 className="text-2xl md:text-3xl font-black mb-4 flex items-center gap-3 relative z-10 text-cyan-400">
                            <i className="fa-solid fa-terminal"></i> ترمينال المراجعة (نظف نظامك)
                        </h2>
                        <div className="bg-slate-900/80 p-5 rounded-2xl border border-slate-600 relative z-10 flex gap-4 items-start backdrop-blur-md shadow-inner">
                            <i className="fa-solid fa-magnifying-glass-chart text-cyan-300 text-3xl mt-1 drop-shadow-md"></i>
                            <p className="text-slate-300 text-base md:text-lg leading-relaxed font-medium">
                                الشركات الناجحة تسوي جرد أرباح وخساير كل سنة، وأنت كإنسان تبي التميز لازم تسوي <strong className="text-white bg-cyan-900/50 px-2 py-0.5 rounded">"مراجعة سنوية لعاداتك"</strong>. 
                                الهدف منها: تشوف شنو العادات اللي خدمت قيمك وشخصيتك وتطورها، وشنو العادات اللي صارت عيب عليك ولازم تحذفها وتنظف نظامك منها.
                            </p>
                        </div>
                    </div>

                    <div className="bg-slate-800 p-6 md:p-8 rounded-3xl border border-slate-700 shadow-2xl flex flex-col items-center">
                        
                        <div className="w-full terminal-bg p-6 md:p-10 rounded-3xl shadow-[0_0_30px_rgba(0,0,0,0.5)] border-4 border-slate-700 relative overflow-hidden mb-8 max-w-4xl mx-auto">
                            
                            {/* Window controls styling */}
                            <div className="flex gap-2 mb-8 border-b border-slate-700/50 pb-4">
                                <div className="w-3 h-3 md:w-4 md:h-4 rounded-full bg-rose-500 shadow-[0_0_5px_rgba(244,63,94,0.5)]"></div>
                                <div className="w-3 h-3 md:w-4 md:h-4 rounded-full bg-amber-500 shadow-[0_0_5px_rgba(245,158,11,0.5)]"></div>
                                <div className="w-3 h-3 md:w-4 md:h-4 rounded-full bg-emerald-500 shadow-[0_0_5px_rgba(16,185,129,0.5)]"></div>
                            </div>
                            
                            {!isPurging && !purgeDone ? (
                                <div className="space-y-8 relative z-10 animate-in">
                                    <p className="matrix-text text-sm md:text-base mb-6 font-bold">&gt; SYSTEM_REVIEW_PROTOCOL_INITIATED... AWAITING USER INPUT.</p>
                                    
                                    <div>
                                        <label className="block text-emerald-400 matrix-text font-bold mb-3 text-base md:text-lg">&gt; 1. شنو الشغلات الزينة (العادات) اللي صارت هالسنة وودك تحافظ عليها؟</label>
                                        <input type="text" placeholder="_اكتب هني..." value={review.keep} onChange={e => setReview({...review, keep: e.target.value})} className="w-full p-4 rounded-xl border border-emerald-500/40 bg-slate-900/90 outline-none focus:border-emerald-400 focus:shadow-[0_0_15px_rgba(16,185,129,0.3)] font-bold text-base md:text-lg text-emerald-100 transition-all"/>
                                    </div>
                                    
                                    <div>
                                        <label className="block text-rose-400 matrix-text font-bold mb-3 text-base md:text-lg">&gt; 2. شنو العادات اللي ضيعت وقتك وهويتك وتبي (تحذفها)؟</label>
                                        <input type="text" placeholder="_اكتب هني..." value={review.drop} onChange={e => setReview({...review, drop: e.target.value})} className="w-full p-4 rounded-xl border border-rose-500/40 bg-slate-900/90 outline-none focus:border-rose-400 focus:shadow-[0_0_15px_rgba(244,63,94,0.3)] font-bold text-base md:text-lg text-rose-100 transition-all"/>
                                    </div>

                                    <div>
                                        <label className="block text-amber-400 matrix-text font-bold mb-3 text-base md:text-lg">&gt; 3. شنو الدرس الأساسي اللي تعلمته عن نفسك هالسنة؟</label>
                                        <input type="text" placeholder="_اكتب هني..." value={review.learn} onChange={e => setReview({...review, learn: e.target.value})} className="w-full p-4 rounded-xl border border-amber-500/40 bg-slate-900/90 outline-none focus:border-amber-400 focus:shadow-[0_0_15px_rgba(245,158,11,0.3)] font-bold text-base md:text-lg text-amber-100 transition-all"/>
                                    </div>

                                    {(review.keep || review.drop || review.learn) && (
                                        <button 
                                            onClick={runPurge}
                                            className="mt-8 bg-emerald-600 hover:bg-emerald-500 text-slate-900 px-8 py-4 rounded-xl font-black text-xl shadow-[0_0_20px_rgba(16,185,129,0.4)] transition-all hover:scale-105 active:scale-95 w-full border-2 border-emerald-400 flex items-center justify-center gap-3"
                                        >
                                            <i className="fa-solid fa-microchip"></i> System Purge (تنظيف وتحديث النظام)
                                        </button>
                                    )}
                                </div>
                            ) : (
                                <div className="min-h-[300px] flex flex-col justify-center">
                                    <pre className="matrix-text text-sm md:text-lg leading-loose whitespace-pre-wrap font-bold">{matrixText}</pre>
                                    {purgeDone && (
                                        <div className="animate-in pop-in mt-8 bg-emerald-900/40 border-2 border-emerald-500/50 p-6 rounded-2xl text-center shadow-[0_0_30px_rgba(16,185,129,0.2)]">
                                            <h4 className="text-emerald-400 font-black text-3xl mb-2"><i className="fa-solid fa-check-double mr-2"></i> SYSTEM OPTIMIZED!</h4>
                                            <p className="text-emerald-200 font-bold text-lg">تم تنظيف العادات السيئة، تحديث العقلية، ورفع مستوى النظام بنجاح.</p>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>

                        {purgeDone && (
                            <div className="w-full my-2 mb-6 p-6 md:p-10 border-t-2 border-b-2 border-double border-amber-500/40 bg-stone-900/60 relative animate-in zoom-in">
                                <div className="text-center text-amber-500/70 text-xs tracking-[0.4em] mb-5 font-bold">❋ مِن أقوالِ أهلِ البيت ❋</div>
                                <p style={{fontFamily: "'Amiri', serif"}} className="text-xl md:text-2xl leading-loose text-center text-amber-100 mb-5">
                                    «غَالِبُوا أَنْفُسَكُمْ عَلَى تَرْكِ الْعَادَاتِ تَغْلِبُوهَا، وَجَاهِدُوا أَهْوَاءَكُمْ تَمْلِكُوهَا.»
                                </p>
                                <p className="text-center text-sm md:text-base font-bold text-amber-400 mb-1">قال أمير المؤمنين الإمام علي (عليه السلام)</p>
                                <p className="text-center text-xs md:text-sm text-slate-400 mb-5">(تصنيف غرر الحكم ودرر الكلم، ح٤٩٣٤)</p>
                                <p className="text-xs text-amber-500 font-bold text-center mb-2">📖 من الشروح: آية الله السيد هادي المدرسي</p>
                                <p className="text-sm md:text-base text-slate-300 leading-relaxed border-t border-amber-500/20 pt-5 text-center">
                                    في مقالته "تدرّب على التحكّم بعاداتك" (al-hodaonline.com)، يقول: "غالبوا أنفسكم على ترك العادات تغلبوها، وجاهدوا أهواءكم تملكوها."
                                </p>
                            </div>
                        )}

                        {purgeDone && (
                            <div className="no-print w-full bg-slate-900 border-r-4 border-cyan-500 p-6 rounded-2xl flex gap-4 items-center text-right shadow-lg animate-in zoom-in">
                                <i className="fa-solid fa-forward-step text-cyan-500 text-4xl"></i>
                                <div>
                                    <h5 className="font-black text-cyan-400 mb-1 text-xl">الخطوة الياية (الأخيرة):</h5>
                                    <p className="text-slate-300 text-base md:text-lg font-medium leading-relaxed">بطل! الحين إنت مو بس عرفت تبني عادات، إنت عرفت شلون تختار العادة الصح لجيناتك، وشلون توازن الحماس، وشلون تطورها لي مرحلة الاحتراف، وشلون تنظف نظامك. أنت جاهز تستلم (شهادة الماستر) من أكاديمية العادات وتختم الرحلة!</p>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            );

            const renderModule5 = () => (
                <div className="animate-in zoom-in-95 duration-700 space-y-6 print-container">
                    <ConfettiOnce />
                    <div className="bg-gradient-to-br from-slate-900 via-yellow-900 to-amber-900 text-white p-8 md:p-12 rounded-3xl shadow-[0_0_50px_rgba(245,158,11,0.2)] relative overflow-hidden border-2 border-amber-500/50 print-border">
                        <div className="absolute top-0 right-0 w-full h-1 bg-gradient-to-r from-transparent via-white to-transparent opacity-30 pointer-events-none"></div>
                        <div className="absolute inset-0 opacity-0 pointer-events-none"></div>
                        
                        {/* Super Glow effects */}
                        <div className="absolute top-[-20%] right-[-10%] w-96 h-96 bg-amber-500 rounded-full mix-blend-screen filter blur-[120px] opacity-40 pointer-events-none"></div>
                        <div className="absolute bottom-[-20%] left-[-10%] w-96 h-96 bg-yellow-300 rounded-full mix-blend-screen filter blur-[120px] opacity-20 pointer-events-none float-anim"></div>
                        
                        <div className="text-center relative z-10 mb-14">
                            <div className="inline-flex bg-slate-900/50 p-6 md:p-8 rounded-full mb-6 shadow-[0_0_50px_rgba(250,204,21,0.4)] backdrop-blur-md border-2 border-amber-400 glow-gold">
                                <i className="fa-solid fa-graduation-cap text-7xl md:text-8xl text-amber-400 drop-shadow-lg"></i>
                            </div>
                            <h2 className="text-4xl md:text-6xl font-black mb-6 text-transparent bg-clip-text bg-gradient-to-b from-yellow-100 to-amber-500 py-2 leading-relaxed drop-shadow-lg tracking-wider">شهادة الماستر! 🎓</h2>
                            <p className="text-amber-100/90 text-lg md:text-2xl font-bold max-w-3xl mx-auto leading-loose bg-black/30 p-4 rounded-2xl border border-white/10 backdrop-blur-sm">
                                رسمياً، أنت ختمت "مرحلة الوحش" وتخرجت من أكاديمية العادات (العادات الذرية). أنت الحين جاهز تنضم لأفضل 1% من الناس اللي يتحكمون بحياتهم!
                            </p>
                        </div>

                        <div className="bg-slate-900/70 backdrop-blur-2xl border-2 border-amber-500/40 p-8 md:p-12 rounded-[2.5rem] shadow-2xl relative z-10 max-w-4xl mx-auto overflow-hidden">
                            {/* Certificate Corners */}
                            <div className="absolute right-0 top-0 w-32 h-32 border-t-8 border-r-8 border-amber-500/40 rounded-tr-[2.5rem]"></div>
                            <div className="absolute left-0 bottom-0 w-32 h-32 border-b-8 border-l-8 border-amber-500/40 rounded-bl-[2.5rem]"></div>
                            
                            <div className="text-center mb-10">
                                <label htmlFor="certName" className="block text-amber-300 font-bold mb-3">اكتب اسمك عشان ينطبع على الشهادة:</label>
                                <input id="certName" type="text" maxLength={40} placeholder="اسمك هني..." value={certName} onChange={e => setCertName(e.target.value)} className="w-full max-w-md mx-auto block p-4 rounded-xl border-2 border-amber-500/40 bg-slate-950/60 text-center text-white font-black text-xl outline-none focus:border-amber-400" />
                                {certName && <p className="mt-4 text-3xl md:text-4xl font-black text-transparent bg-clip-text bg-gradient-to-b from-yellow-100 to-amber-400">{certName}</p>}
                            </div>
                            <div className="text-center mb-12">
                                <h3 className="font-black text-3xl md:text-4xl text-white mb-4 tracking-wide drop-shadow-md">الخلاصة الذهبية للماستر:</h3>
                                <div className="w-32 h-2 bg-gradient-to-r from-transparent via-amber-500 to-transparent mx-auto rounded-full"></div>
                            </div>

                            <div className="grid md:grid-cols-2 gap-8 md:gap-10 relative z-10">
                                <div className="flex gap-5 items-start p-4 bg-slate-800/50 rounded-2xl border border-slate-700/50 hover:bg-slate-800 transition-colors">
                                    <div className="w-14 h-14 bg-indigo-900/80 text-indigo-400 rounded-2xl flex items-center justify-center shrink-0 border border-indigo-500/50 text-2xl shadow-inner"><i className="fa-solid fa-dna"></i></div>
                                    <div>
                                        <h4 className="text-indigo-300 font-black text-xl mb-2">العب بملعبك</h4>
                                        <p className="text-slate-300 text-base leading-relaxed font-medium">ما راح أقلد غيري، بختار العادات اللي تناسب جيناتي وطبيعتي عشان أسبق الكل بسهولة.</p>
                                    </div>
                                </div>
                                <div className="flex gap-5 items-start p-4 bg-slate-800/50 rounded-2xl border border-slate-700/50 hover:bg-slate-800 transition-colors">
                                    <div className="w-14 h-14 bg-amber-900/80 text-amber-400 rounded-2xl flex items-center justify-center shrink-0 border border-amber-500/50 text-2xl shadow-inner"><i className="fa-solid fa-scale-unbalanced"></i></div>
                                    <div>
                                        <h4 className="text-amber-300 font-black text-xl mb-2">وزنية جولديلوكس</h4>
                                        <p className="text-slate-300 text-base leading-relaxed font-medium">دايماً بخلي تحدياتي على (حافة قدراتي)، لا صعبة حيل تحبطني ولا سهلة تمللني.</p>
                                    </div>
                                </div>
                                <div className="flex gap-5 items-start p-4 bg-slate-800/50 rounded-2xl border border-slate-700/50 hover:bg-slate-800 transition-colors">
                                    <div className="w-14 h-14 bg-emerald-900/80 text-emerald-400 rounded-2xl flex items-center justify-center shrink-0 border border-emerald-500/50 text-2xl shadow-inner"><i className="fa-solid fa-chart-line"></i></div>
                                    <div>
                                        <h4 className="text-emerald-300 font-black text-xl mb-2">الممارسة المتعمدة</h4>
                                        <p className="text-slate-300 text-base leading-relaxed font-medium">العادات بروحها تخليني بالطيار الآلي. عشان أحترف، براجع أخطائي وأعدلها بتركيز ذهني.</p>
                                    </div>
                                </div>
                                <div className="flex gap-5 items-start p-4 bg-slate-800/50 rounded-2xl border border-slate-700/50 hover:bg-slate-800 transition-colors">
                                    <div className="w-14 h-14 bg-cyan-900/80 text-cyan-400 rounded-2xl flex items-center justify-center shrink-0 border border-cyan-500/50 text-2xl shadow-inner"><i className="fa-solid fa-folder-tree"></i></div>
                                    <div>
                                        <h4 className="text-cyan-300 font-black text-xl mb-2">نظف نظامك</h4>
                                        <p className="text-slate-300 text-base leading-relaxed font-medium">كل فترة بسوي جرد حق عاداتي، اللي يفيد هويتي أطوره، واللي يضر أحذفه فوراً.</p>
                                    </div>
                                </div>
                            </div>
                            
                            <div className="mt-14 flex flex-col md:flex-row items-center justify-between border-t-2 border-slate-700/50 pt-10">
                                <div className="text-center md:text-right mb-8 md:mb-0 relative">
                                    <div className="absolute -inset-4 bg-amber-500/10 blur-xl rounded-full"></div>
                                    <p className="text-amber-500 font-black text-3xl tracking-widest stamp-anim drop-shadow-md relative z-10">عـتيــــــق</p>
                                    <p className="text-slate-400 text-sm mt-2 font-bold uppercase tracking-widest relative z-10">Master Certified • {today}</p>
                                </div>
                                <div className="text-slate-300 text-lg font-black bg-slate-900 px-8 py-5 rounded-2xl border border-slate-600 shadow-inner max-w-sm text-center italic">
                                    "النجاح مو وجهة توصلها، النجاح نظام تعيش فيه طول عمرك."
                                </div>
                            </div>
                        </div>

                        <div className="no-print mt-12 relative z-10">

                            <ShareCard theme="amber" fileName="shahadat-al-master" title={certName ? `شهادة الماستر 🎓 — ${certName}` : 'شهادة الماستر 🎓'} subtitle={`تخرج من أكاديمية العادات • ${today}`}
                                label="صوّر شهادتك وشاركها 🎓"
                                lines={[
                                    { label: 'العب بملعبك', value: 'بختار العادات اللي تناسب طبيعتي' },
                                    { label: 'وزنية جولديلوكس', value: 'تحدياتي دايماً على حافة قدراتي' },
                                    { label: 'الممارسة المتعمدة', value: 'براجع أخطائي وأعدلها بتركيز' },
                                    { label: 'نظف نظامك', value: review.drop ? `بحذف: ${review.drop}` : 'كل فترة بسوي جرد حق عاداتي' },
                                ]} />

                        </div>
                    </div>
                </div>
            );

            return <LessonShell page="advanced-tactics" badge="مرحلة الوحش (التكتيكات المتقدمة)" modules={modules} render={(id) => [null, renderModule1, renderModule2, renderModule3, renderModule4, renderModule5][id]()} quiz={QUIZ} next={{ href: 'summary.html', label: 'الملخص ومختبر العادات' }} finishTitle="التكتيكات المتقدمة" brandIcon="fa-crown" dark />;
        };

createRoot(document.getElementById('root')).render(<App />);
