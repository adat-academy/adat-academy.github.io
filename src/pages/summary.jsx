import React, { useState, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { makePersist, ShareCard, burst } from '../shared.jsx';

const useP = makePersist('summary');
const confetti = (opts) => burst(opts && opts.colors);

        

        const App = () => {
            // نخلي أول شاشة تفتح هي "جواهر الكتاب"
            const [activeTab, setActiveTab] = useP('activeTab', 'quotes');
            const [copyMsg, setCopyMsg] = useState('');
            
            // بيانات بناء العادة الإيجابية
            const [good, setGood] = useP('good', { identity: '', target: '', time: '', location: '', env: '', anchor: '', reward: '', twoMin: '' });
            const goodCount = Object.values(good).filter(v => String(v || '').trim() !== '').length;
            const goodReady = goodCount === 8;
            const goodPercent = Math.round((goodCount / 8) * 100);

            // بيانات تدمير العادة السلبية
            const [bad, setBad] = useP('bad', { target: '', hide: '', mindset: '', hard: '', partner: '', penalty: '' });
            const badCount = Object.values(bad).filter(v => String(v || '').trim() !== '').length;
            const badReady = badCount === 6;
            const badPercent = Math.round((badCount / 6) * 100);

            // مصفوفة الاقتباسات (جواهر الكتاب)
            const quotes = [
                { text: "لا ترتقي لمستوى أهدافك، بل تسقط لمستوى أنظمتك.", desc: "الهدف يعطيك اتجاه، بس النظام اهو اللي يمشيك. الخاسر والفائز ثنينهم عندهم نفس الهدف، الفرق بالروتين اليومي!", icon: 'fa-bullseye', color: 'from-amber-400 to-orange-600', shadow: 'shadow-amber-500/20' },
                { text: "النجاح نتاج عادات يومية، لا تحوّلات تحدث مرة واحدة في العمر.", desc: "لا تنطر اللحظة المثالية. النجاح الحقيقي عبارة عن أفعال مكررة ومملة تسويها كل يوم بتركيز.", icon: 'fa-gem', color: 'from-blue-400 to-indigo-600', shadow: 'shadow-indigo-500/20' },
                { text: "كل فعل تقوم به هو تصويت للشخص الذي ترغب في أن تصبحه.", desc: "تغيير الهوية هو السر. لا تقول (أنا بحاول أقرأ)، قول (أنا قارئ). كل ما تبطل كتاب، أنت تثبت هويتك.", icon: 'fa-fingerprint', color: 'from-emerald-400 to-teal-600', shadow: 'shadow-emerald-500/20' },
                { text: "البيئة هي اليد الخفية التي تشكل السلوك البشري.", desc: "الإرادة تخلص وتتعب. هندس دارك: خل الزين بارز وبويْهك، وخش الشين بالدرج أو امسحه من تلفونك.", icon: 'fa-couch', color: 'from-rose-400 to-red-600', shadow: 'shadow-rose-500/20' },
                { text: "العادات هي الفائدة المركبة لتطوير الذات.", desc: "تطور 1% كل يوم يخليك أحسن بـ 37 ضعف بعد سنة! التغيير الصغير يتراكم وينفجر فجأة بدون لا تحس.", icon: 'fa-arrow-trend-up', color: 'from-cyan-400 to-blue-600', shadow: 'shadow-cyan-500/20' },
                { text: "المحترفون يلتزمون بالجدول، والهواة يسمحون للحياة باعتراض طريقهم.", desc: "المزاج يوم فوق ويوم تحت. المحترف يسوي اللي عليه حتى لو ماله خلق، ولو ينجز دقيقتين بس!", icon: 'fa-calendar-check', color: 'from-violet-400 to-purple-600', shadow: 'shadow-violet-500/20' },
                { text: "يجب أن تهتم بمسارك الحالي أكثر من اهتمامك بنتيجتك الحالية.", desc: "مو مهم وين أنت الحين، المهم اتجاه حياتك لوين رايح. عادة صغيرة زينة اليوم، بعد سنين تصير نتيجة ضخمة، حتى لو الحين ما تحس بفرق.", icon: 'fa-route', color: 'from-sky-400 to-blue-600', shadow: 'shadow-sky-500/20' },
                { text: "أنجح طريقة لتغيير عاداتك هي أن تركّز على من تريد أن تصبح، لا على ما تريد أن تحققه.", desc: "بدل تركز على الهدف بروحه، اسأل نفسك: أي شخص يسوي هالعادة؟ وحاول تصير هالشخص. هذا أقوى من أي هدف.", icon: 'fa-user-pen', color: 'from-violet-400 to-fuchsia-600', shadow: 'shadow-fuchsia-500/20' },
                { text: "الوقت يُكبّر الفارق بين النجاح والفشل، ويضاعف كل ما تغذّيه به.", desc: "العادة الزينة والعادة الشينة ثنينهم يكبرون مع الوقت. الوقت مو صديقك أو عدوك بروحه، هو مكبّر لأي شي تعوّده.", icon: 'fa-hourglass-half', color: 'from-orange-400 to-red-600', shadow: 'shadow-orange-500/20' },
                { text: "الأهداف جيدة لتحديد الاتجاه، لكن الأنظمة هي الأفضل لتحقيق التقدم.", desc: "الهدف يقولك وين تبي توصل، بس النظام هو اللي يمشيك يوم بيوم. بدون نظام، الهدف يبقى بس حلم بالهوا.", icon: 'fa-compass', color: 'from-teal-400 to-emerald-600', shadow: 'shadow-teal-500/20' }
            ];

            const triggerConfetti = () => {
                if (typeof confetti === 'function') {
                    confetti({ particleCount: 150, spread: 80, origin: { y: 0.6 }, colors: ['#10b981', '#f59e0b', '#3b82f6'] });
                }
            };

            const handleTab = (tab) => {
                setActiveTab(tab);
                if(tab === 'print') setTimeout(() => triggerConfetti(), 300);
                window.scrollTo({ top: 0, behavior: 'smooth' });
            };

            const copyToClipboard = (text, type) => {
                const done = () => { setCopyMsg(type); setTimeout(() => setCopyMsg(''), 2000); };
                const fallback = () => {
                    const ta = document.createElement('textarea');
                    ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
                    document.body.appendChild(ta); ta.select();
                    try { document.execCommand('copy'); done(); } catch (e) { /* ignore */ }
                    ta.remove();
                };
                if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(done).catch(fallback);
                else fallback();
            };

            // واجهة جواهر الكتاب (الجديدة كلياً)
            const renderQuotes = () => (
                <div className="slide-up print-area space-y-10 pb-10">
                    <div className="text-center relative py-6">
                        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-48 h-48 bg-amber-500/10 rounded-full blur-3xl pointer-events-none"></div>
                        <h2 className="text-4xl md:text-6xl font-black text-transparent bg-clip-text bg-gradient-to-b from-amber-200 to-amber-500 mb-4 drop-shadow-xl relative z-10">جواهر الكتاب 💎</h2>
                        <p className="text-slate-300 font-bold text-lg md:text-xl relative z-10 max-w-2xl mx-auto leading-relaxed">أقوى مقولات جيمس كلير اللي تنسف طريقة تفكيرك القديمة وتبرمج عقلك للنجاح.</p>
                    </div>

                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
                        {quotes.map((q, idx) => (
                            <div key={idx} className={`glass-card animate-in stagger-${(idx % 6) + 1} p-8 rounded-[2rem] hover:${q.shadow} group flex flex-col h-full glass-reflect ${idx === quotes.length - 1 && quotes.length % 3 === 1 ? 'lg:col-start-2' : ''}`}>
                                <div className={`absolute -right-10 -top-10 w-32 h-32 rounded-full bg-gradient-to-br ${q.color} opacity-10 group-hover:opacity-20 transition-opacity duration-500 blur-2xl pointer-events-none`}></div>
                                
                                <i className={`fa-solid ${q.icon} text-4xl mb-6 text-transparent bg-clip-text bg-gradient-to-br ${q.color}`}></i>
                                
                                <h3 className="text-xl md:text-2xl font-black text-white mb-6 leading-relaxed relative z-10 tracking-wide">"{q.text}"</h3>
                                
                                <div className="mt-auto relative z-10">
                                    <div className="h-px w-full bg-slate-700/50 mb-4"></div>
                                    <p className="text-slate-300 font-medium text-sm md:text-base leading-relaxed bg-slate-900/50 p-4 rounded-xl border border-slate-700/50 shadow-inner">
                                        <span className={`font-black text-transparent bg-clip-text bg-gradient-to-r ${q.color} block mb-1`}>الزبدة:</span> 
                                        {q.desc}
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            );

            // واجهة جواهر أهل البيت (روايات من التراث مرتبطة بمفاهيم الكتاب)
            const hadithGems = [
                { text: "تخيّر لنفسك من كل خلق أحسنه فإن الخير عادة، وتجنّب من كل خلق أسوأه وجاهد نفسك على تجنّبه فإن الشرّ لَجاجة.", speaker: "عن الإمام علي (عليه السلام)", source: "تصنيف غرر الحكم ودرر الكلم، ح٥٣٥٢ وح٤٩١٢", meaning: "يعني اختار لنفسك أحلى الأخلاق، لأن الخير إذا تكرر صار عادة سهلة عليك. وجاهد نفسك عشان تبتعد عن أشين الأخلاق، لأن الشر لَجاجة: يعني عناد وإصرار، كل ما مشيت معاه تمادى فيك أكثر." },
                { text: "عوّد نفسك فعل المكارم، وتحمّل أعباء المغارم تشرف نفسك وتعمر آخرتك، ويكثر حامدوك.", speaker: "عن الإمام علي (عليه السلام)", source: "تصنيف غرر الحكم ودرر الكلم، ح٤٦١٨", meaning: "يعني عوّد نفسك على الأفعال الكريمة وتحمّل تكاليفها وتعبها، لأن هذا يرفع قدرك، ويعمّر آخرتك، ويكثّر اللي يمدحونك." },
                { text: "خير الحلم التحلّم.", speaker: "عن الإمام علي (عليه السلام)", source: "تصنيف غرر الحكم ودرر الكلم، ح٦٤٣٤", meaning: "يعني أحسن الحلم (طولة البال) هو اللي تغصّب نفسك عليه وتتدرب عليه لين يصير عادة وطبع فيك؛ فالحلم ينكسب بالتعوّد، مو بس شي ينولد مع الإنسان." },
                { text: "عوّد لسانك لين الكلام، وبذل السلام، يكثر محبّوك ويقلّ مبغضوك.", speaker: "عن الإمام علي (عليه السلام)", source: "تصنيف غرر الحكم ودرر الكلم، ح٩٩٤٦", meaning: "يعني عوّد لسانك على الكلام الطيب وإنك تسلّم على اللي تشوفه، والنتيجة إن اللي يحبونك يكثرون واللي يكرهونك يقلّون، لأن الكلمة الحلوة تجيب القلوب والشينة تنفّرها." },
                { text: "عوّد أذنك حسن الاستماع، ولا تُصغِ إلى ما لا يزيد في صلاحك استماعه، فإن ذلك يُصدئ القلوب ويوجب المذام.", speaker: "عن الإمام علي (عليه السلام)", source: "تصنيف غرر الحكم ودرر الكلم، ح٤٢١١", meaning: "يعني عوّد أذنك تسمع زين وتنصت للي يكلمك، ولا تشغل سمعك باللي ما ينفعك، لأن سماع اللي ما يصلحك يصدّي القلب ويجيب لك الذم." },
                { text: "عوّد لسانك حسن الكلام تأمن الملام.", speaker: "عن الإمام علي (عليه السلام)", source: "تصنيف غرر الحكم ودرر الكلم، ح٤٠٥٥", meaning: "يعني عوّد لسانك على الكلام الزين، واللي يتعوّد على جذي يأمن إن أحد يلومه على كلامه، لأن الكلام الحلو ما يجيب وراه إلا الرضا." },
                { text: "بغلبة العادات الوصول إلى أشرف المقامات.", speaker: "عن الإمام علي (عليه السلام)", source: "تصنيف غرر الحكم ودرر الكلم، ح٧٤٨١", sharhBy: "الشيخ حبيب الكاظمي", sharh: "في محاضرة \"العادة الطيبة والعادة المحرمة\": \"أمیرالمؤمنین صلوات الله علیه یمدح العادة الطیبة، بغلبة العادات الوصول إلى أشرف المقامات\"، ومثّل لذلك بقيام الليل الذي يصير طبيعياً بالتعوّد عليه، فينتقل جهد المتعبّد من مجاهدة الاستيقاظ إلى تحقيق الحضور الروحي." },
                { text: "غيّروا العادات تسهل عليكم الطاعات.", speaker: "عن الإمام علي (عليه السلام)", source: "تصنيف غرر الحكم ودرر الكلم، ح٧٤٨٢", meaning: "يعني بدّل عاداتك الشينة بعادات زينة، لأن هالتغيير يسهّل عليك الطاعات؛ العادة الزينة تساعدك على الطاعة بدال ما توقف بطريقها." }
            ];

            const renderHadithGems = () => (
                <div className="slide-up print-area space-y-10 pb-10">
                    <div className="text-center relative py-6">
                        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-48 h-48 bg-amber-500/10 rounded-full blur-3xl pointer-events-none"></div>
                        <h2 className="text-4xl md:text-6xl font-black text-transparent bg-clip-text bg-gradient-to-b from-amber-200 to-amber-500 mb-4 drop-shadow-xl relative z-10">جواهر أهل البيت (ع) ❋</h2>
                        <p className="text-slate-300 font-bold text-lg md:text-xl relative z-10 max-w-2xl mx-auto leading-relaxed">روايات من أقوال أهل البيت (عليهم السلام) عن العادة.. تشوف فيها إن الحكمة اللي بنى عليها الكتاب مو شي يديد على تراثنا.</p>
                    </div>

                    <div className="grid md:grid-cols-2 gap-6 md:gap-8">
                        {hadithGems.map((h, idx) => (
                            <div key={idx} className="p-6 md:p-10 border-t-2 border-b-2 border-double border-amber-500/40 bg-stone-900/60">
                                <div className="text-center text-amber-500/70 text-xs tracking-[0.4em] mb-5 font-bold">❋ مِن أقوالِ أهلِ البيت ❋</div>
                                <p style={{fontFamily: "'Amiri', serif"}} className="text-lg md:text-xl leading-loose text-center text-amber-100 mb-5">«{h.text}»</p>
                                <p className="text-center text-sm font-bold text-amber-400 mb-1">{h.speaker}</p>
                                <p className="text-center text-xs text-slate-400">({h.source})</p>
                                {h.sharh && (
                                    <>
                                        <p className="text-xs text-amber-500 font-bold text-center mt-5 mb-2">📖 من الشروح: {h.sharhBy}</p>
                                        <p className="text-sm text-slate-300 leading-relaxed border-t border-amber-500/20 pt-4 text-center">{h.sharh}</p>
                                    </>
                                )}
                                {h.meaning && (
                                    <>
                                        <p className="text-xs text-amber-500 font-bold text-center mt-5 mb-2">المعنى الظاهر:</p>
                                        <p className="text-sm text-slate-300 leading-relaxed border-t border-amber-500/20 pt-4 text-center">{h.meaning}</p>
                                    </>
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            );

            // واجهة ورقة الغش
            const renderCheatSheet = () => (
                <div className="animate-in space-y-8 pb-10">
                    <div className="text-center mb-10">
                        <h2 className="text-4xl md:text-5xl font-black text-white mb-3">الخريطة الذرية 🗺️</h2>
                        <p className="text-slate-400 font-bold text-lg">كل قوانين بناء وتدمير العادات ملخصة بصفحة وحدة عشان يسهل عليك التطبيق.</p>
                    </div>

                    <div className="grid lg:grid-cols-2 gap-6">
                        {/* بناء العادة */}
                        <div className="bg-slate-800/80 p-8 rounded-3xl border-2 border-emerald-500/30 hover:border-emerald-500/60 transition-colors shadow-lg">
                            <h3 className="text-2xl font-black text-emerald-400 mb-6 flex items-center gap-3 border-b border-slate-700 pb-4">
                                <i className="fa-solid fa-hammer"></i> شلون تبني عادة زينة؟
                            </h3>
                            <div className="space-y-6">
                                <div>
                                    <h4 className="text-white font-bold text-lg"><span className="text-emerald-500 mr-2"><i className="fa-solid fa-eye"></i> 1. واضحة:</span> النية والبيئة</h4>
                                    <p className="text-slate-300 font-medium text-base mt-2 leading-relaxed">استخدم معادلة (الوقت + المكان). وهندس بيئتك عشان تكون إشارة العادة الزينة جدام عينك دايماً.</p>
                                </div>
                                <div>
                                    <h4 className="text-white font-bold text-lg"><span className="text-emerald-500 mr-2"><i className="fa-solid fa-magnet"></i> 2. جذابة:</span> خلطة الإغراءات</h4>
                                    <p className="text-slate-300 font-medium text-base mt-2 leading-relaxed">اربط العادة الغثيثة (دراسة) بشي ممتع تحبه (تطالع مسلسل). ورافق ناس يشوفون هالعادة طبيعية.</p>
                                </div>
                                <div>
                                    <h4 className="text-white font-bold text-lg"><span className="text-emerald-500 mr-2"><i className="fa-solid fa-stopwatch"></i> 3. سهلة:</span> قاعدة الدقيقتين</h4>
                                    <p className="text-slate-300 font-medium text-base mt-2 leading-relaxed">قلل خطوات البدء. صغر العادة اليديدة لنسخة تاخذ دقيقتين بس! (ألبس جوتي الرياضة وأوقف عند الباب).</p>
                                </div>
                                <div>
                                    <h4 className="text-white font-bold text-lg"><span className="text-emerald-500 mr-2"><i className="fa-solid fa-gift"></i> 4. مشبعة:</span> المكافأة الفورية</h4>
                                    <p className="text-slate-300 font-medium text-base mt-2 leading-relaxed">عط نفسك مكافأة صغيرة فوراً بعد الإنجاز لبرمجة مخك. وتتبع عادتك بالتقويم (ولا تكسر السلسلة).</p>
                                </div>
                            </div>
                        </div>

                        {/* تدمير العادة */}
                        <div className="bg-slate-800/80 p-8 rounded-3xl border-2 border-rose-500/30 hover:border-rose-500/60 transition-colors shadow-lg">
                            <h3 className="text-2xl font-black text-rose-400 mb-6 flex items-center gap-3 border-b border-slate-700 pb-4">
                                <i className="fa-solid fa-bomb"></i> شلون تدمر عادة شينة؟
                            </h3>
                            <div className="space-y-6">
                                <div>
                                    <h4 className="text-white font-bold text-lg"><span className="text-rose-500 mr-2"><i className="fa-solid fa-eye-slash"></i> عكس 1:</span> مخفية</h4>
                                    <p className="text-slate-300 font-medium text-base mt-2 leading-relaxed">نظف بيئتك، امسح التطبيقات، خش ألعابك، وابتعد عن المثيرات بالكامل (لا تعتمد على الإرادة).</p>
                                </div>
                                <div>
                                    <h4 className="text-white font-bold text-lg"><span className="text-rose-500 mr-2"><i className="fa-solid fa-face-frown"></i> عكس 2:</span> قبيحة</h4>
                                    <p className="text-slate-300 font-medium text-base mt-2 leading-relaxed">برمج مخك يكرهها. ركز على أضرارها المستقبلية وعلى الفوائد اللي بتكسبها لو تركتها.</p>
                                </div>
                                <div>
                                    <h4 className="text-white font-bold text-lg"><span className="text-rose-500 mr-2"><i className="fa-solid fa-shield-halved"></i> عكس 3:</span> صعبة</h4>
                                    <p className="text-slate-300 font-medium text-base mt-2 leading-relaxed">زيد الخطوات بينك وبينها. ألغِ حفظ بطاقاتك البنكية، واقفل البرامج بكلمات سر طويلة ومعقدة.</p>
                                </div>
                                <div>
                                    <h4 className="text-white font-bold text-lg"><span className="text-rose-500 mr-2"><i className="fa-solid fa-handshake-angle"></i> عكس 4:</span> غير مشبعة</h4>
                                    <p className="text-slate-300 font-medium text-base mt-2 leading-relaxed">وقع عقد توريط.. خل فشلك يصير مؤلم فوراً، ادفع فلوس حق شخص ثاني إذا خربتها وتعايزت!</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            );

            // محرك البناء الإيجابي
            const renderBuildHabit = () => {
                const contractText = `العهد الشخصي (بناء عادة):\nأنا أثبت هويتي كـ (${good.identity}).\nراح (${good.target}) الساعة (${good.time}) في (${good.location}).\nومجهز بيئتي بـ (${good.env}).\nعشان أسهلها، مباشرة بعد ما (${good.anchor}) راح أبدأ بنسخة الدقيقتين: (${good.twoMin}).\nوبس أخلص راح أكافئ نفسي بـ (${good.reward}).`;

                return (
                    <div className="animate-in space-y-6 pb-20">
                        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-6">
                            <div>
                                <h2 className="text-3xl md:text-4xl font-black text-white mb-3 flex items-center"><i className="fa-solid fa-hammer text-emerald-500 mr-3"></i> محرك البناء (الإيجابي)</h2>
                                <p className="text-slate-400 text-lg font-medium">عبي البيانات باختصار، ولا تفكر وايد.. برمج خطتك.</p>
                            </div>
                            <div className="w-full md:w-64 bg-slate-800 p-4 rounded-2xl border border-slate-700 shadow-inner">
                                <div className="flex justify-between items-center mb-2">
                                    <span className="text-sm font-bold text-slate-400">طاقة العادة (Power)</span>
                                    <span className={`font-black text-xl transition-colors duration-300 ${goodReady ? 'text-emerald-400 drop-shadow-[0_0_5px_#10b981]' : 'text-emerald-600'}`}>{goodPercent}%</span>
                                </div>
                                <div className="h-3 w-full bg-slate-900 rounded-full overflow-hidden border border-slate-700">
                                    <div className="h-full bg-gradient-to-l from-emerald-400 to-teal-600 transition-all duration-500 shadow-[0_0_10px_rgba(16,185,129,0.8)]" style={{width: `${goodPercent}%`}}></div>
                                </div>
                            </div>
                        </div>

                        <div className="grid lg:grid-cols-12 gap-8 items-start">
                            {/* الأسئلة */}
                            <div className="lg:col-span-7 space-y-6 custom-scroll pr-2 lg:max-h-[700px] lg:overflow-y-auto">
                                
                                <div className="bg-slate-800/80 p-6 md:p-8 rounded-3xl border-r-4 border-indigo-500 shadow-md transition-all hover:bg-slate-800">
                                    <label className="block text-lg font-black text-indigo-400 mb-3"><i className="fa-solid fa-fingerprint mr-2"></i> 1. الهوية (السر): منو تبي تصير؟</label>
                                    <p className="text-slate-400 text-sm mb-4 font-medium">النجاح يبدأ من قناعتك بنفسك (مثال: شخص رياضي، قارئ، إنسان صحي)</p>
                                    <input type="text" placeholder="اكتب هويتك الجديدة هني..." value={good.identity} onChange={e => setGood({...good, identity: e.target.value})} className="input-atomic focus-emerald"/>
                                </div>

                                <div className="bg-slate-800/80 p-6 md:p-8 rounded-3xl border-r-4 border-emerald-500 shadow-md transition-all hover:bg-slate-800">
                                    <h4 className="text-emerald-400 font-black mb-5 text-xl"><i className="fa-solid fa-eye mr-2"></i> 2. الوضوح والبيئة:</h4>
                                    <div className="space-y-5">
                                        <div>
                                            <label className="block text-slate-300 text-sm font-bold mb-2">شنو العادة؟ (الهدف المباشر)</label>
                                            <input type="text" placeholder="مثال: ألعب حديد / أصلي صلاة الليل / أدرس إنجليزي" value={good.target} onChange={e => setGood({...good, target: e.target.value})} className="input-atomic focus-emerald"/>
                                        </div>
                                        <div className="grid grid-cols-2 gap-4">
                                            <div>
                                                <label className="block text-slate-300 text-sm font-bold mb-2">متى؟</label>
                                                <input type="text" placeholder="مثال: 5 العصر" value={good.time} onChange={e => setGood({...good, time: e.target.value})} className="input-atomic focus-emerald"/>
                                            </div>
                                            <div>
                                                <label className="block text-slate-300 text-sm font-bold mb-2">وين؟</label>
                                                <input type="text" placeholder="مثال: النادي / غرفتي" value={good.location} onChange={e => setGood({...good, location: e.target.value})} className="input-atomic focus-emerald"/>
                                            </div>
                                        </div>
                                        <div>
                                            <label className="block text-slate-300 text-sm font-bold mb-2">شلون تجهز بيئتك عشان تذكرك؟</label>
                                            <textarea rows="2" placeholder="مثال: أجهز ملابس النادي من بالليل وأحطها عند باب الغرفة عشان أشوفها" value={good.env} onChange={e => setGood({...good, env: e.target.value})} className="input-atomic focus-emerald"></textarea>
                                        </div>
                                    </div>
                                </div>

                                <div className="bg-slate-800/80 p-6 md:p-8 rounded-3xl border-r-4 border-emerald-500 shadow-md transition-all hover:bg-slate-800">
                                    <h4 className="text-emerald-400 font-black mb-5 text-xl"><i className="fa-solid fa-magnet mr-2"></i> 3. اللزقة، السهولة، والمكافأة:</h4>
                                    <div className="space-y-5">
                                        <div>
                                            <label className="block text-slate-300 text-sm font-bold mb-2">عادتك القديمة اللي بتلزق اليديدة فيها؟</label>
                                            <input type="text" placeholder="مثال: أول ما أشرب قهوتي / بعد صلاة العصر" value={good.anchor} onChange={e => setGood({...good, anchor: e.target.value})} className="input-atomic focus-emerald"/>
                                        </div>
                                        <div>
                                            <label className="block text-slate-300 text-sm font-bold mb-2">نسخة الدقيقتين؟ (عشان إذا مالك خلق ما تسحب)</label>
                                            <textarea rows="2" placeholder="مثال: ألبس الجوتي بس وأوقف عند الباب / أقرأ صفحة وحدة وأصك الكتاب" value={good.twoMin} onChange={e => setGood({...good, twoMin: e.target.value})} className="input-atomic focus-emerald"></textarea>
                                        </div>
                                        <div>
                                            <label className="block text-slate-300 text-sm font-bold mb-2">مكافأتك الفورية؟ (عط مخك كاش)</label>
                                            <input type="text" placeholder="مثال: ألعب جيم فيفا / أحط دينار بحصالة السفر" value={good.reward} onChange={e => setGood({...good, reward: e.target.value})} className="input-atomic focus-emerald"/>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* النتيجة المباشرة */}
                            <div className="lg:col-span-5 relative">
                                <div className={`bg-slate-800/90 rounded-[2rem] p-8 border-2 transition-all duration-500 sticky top-6 lg:top-24 shadow-2xl backdrop-blur-md
                                    ${goodReady ? 'box-ready-emerald' : 'border-slate-700 shadow-lg'}
                                `}>
                                    <h3 className="font-black text-white text-2xl mb-6 border-b border-slate-700 pb-4 flex items-center justify-between">
                                        <span>المعادلة الآلية (النتيجة)</span>
                                        {goodReady && <i className="fa-solid fa-circle-check text-emerald-500 animate-pulse text-3xl drop-shadow-md"></i>}
                                    </h3>
                                    
                                    <div className="space-y-4 text-slate-300 leading-loose font-medium text-lg">
                                        <p>أنا أثبت هويتي كـ <strong className="text-indigo-400 font-black text-xl px-1">[{good.identity || '...'}]</strong>.</p>
                                        
                                        <p>راح <strong className="text-emerald-400 font-black text-xl px-1">[{good.target || '...'}]</strong> الساعة <strong className="text-white bg-slate-900 px-2 rounded">[{good.time || '...'}]</strong> في <strong className="text-white bg-slate-900 px-2 rounded">[{good.location || '...'}]</strong>. ومجهز بيئتي بـ <strong className="text-white">[{good.env || '...'}]</strong>.</p>
                                        
                                        <p>مباشرة بعد ما <strong className="text-white">[{good.anchor || '...'}]</strong>، راح أبدأ بنسخة الدقيقتين: <strong className="text-amber-400 font-black text-xl px-1">[{good.twoMin || '...'}]</strong>.</p>
                                        
                                        <p>وبس أخلص بكافئ نفسي فوراً بـ <strong className="text-pink-400 font-black text-xl px-1">[{good.reward || '...'}]</strong>.</p>
                                    </div>

                                    {goodReady && (
                                        <div className="mt-6"><ShareCard theme="emerald" fileName="ahd-al-binaa" title="عهدي لبناء عادة 💪" subtitle={`أنا ${good.identity}`}
                                            lines={[
                                                { label: 'العادة', value: `${good.target} — الساعة ${good.time} في ${good.location}` },
                                                { label: 'اللزقة', value: `بعد ما ${good.anchor}` },
                                                { label: 'نسخة الدقيقتين', value: good.twoMin },
                                                { label: 'البيئة', value: good.env },
                                                { label: 'المكافأة', value: good.reward },
                                            ]} /></div>
                                    )}
                                    {goodReady && (
                                        <button onClick={() => copyToClipboard(contractText, 'good')} className="mt-8 bg-emerald-600 hover:bg-emerald-500 text-white py-4 rounded-xl font-black text-xl transition-all hover:scale-105 active:scale-95 w-full flex items-center justify-center gap-3 shadow-[0_0_20px_rgba(16,185,129,0.4)]">
                                            {copyMsg === 'good' ? <><i className="fa-solid fa-check-double"></i> تم النسخ بنجاح!</> : <><i className="fa-solid fa-copy"></i> انسخ النص للواتساب</>}
                                        </button>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                );
            };

            const renderBreakHabit = () => {
                const contractText = `بروتوكول التدمير:\nأتعهد بتدمير عادة (${bad.target}).\nالإخفاء: (${bad.hide}).\nتغيير النظرة: تركي لها فرصة عشان (${bad.mindset}).\nالتصعيب: راح أصعبها وأعقدها بـ (${bad.hard}).\nعقد التوريط: إذا سويتها، أنا ملزم أدفع (${bad.penalty} د.ك) كاش فوراً حق (${bad.partner})!`;

                return (
                    <div className="animate-in space-y-6 pb-20">
                        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-6">
                            <div>
                                <h2 className="text-4xl font-black text-white mb-3 flex items-center"><i className="fa-solid fa-bomb text-rose-500 mr-3"></i> محرك التدمير الشامل</h2>
                                <p className="text-slate-400 font-medium text-lg">عبي البيانات عشان ننسف العادة السيئة من جذورها ونصعبها لأقصى حد.</p>
                            </div>
                            <div className="w-full md:w-64 bg-slate-800 p-4 rounded-2xl border border-slate-700 shadow-inner">
                                <div className="flex justify-between items-center mb-2">
                                    <span className="text-sm font-bold text-slate-400">قوة التدمير (Destruction)</span>
                                    <span className={`font-black text-xl transition-colors duration-300 ${badReady ? 'text-rose-400 drop-shadow-[0_0_5px_#f43f5e]' : 'text-rose-600'}`}>{badPercent}%</span>
                                </div>
                                <div className="h-3 w-full bg-slate-900 rounded-full overflow-hidden border border-slate-700">
                                    <div className="h-full bg-gradient-to-r from-orange-500 to-rose-600 transition-all duration-500 shadow-[0_0_10px_rgba(244,63,94,0.8)]" style={{width: `${badPercent}%`}}></div>
                                </div>
                            </div>
                        </div>

                        <div className="grid lg:grid-cols-12 gap-8 items-start">
                            {/* الأسئلة */}
                            <div className="lg:col-span-7 space-y-6 custom-scroll pr-2 lg:max-h-[650px] lg:overflow-y-auto">
                                
                                <div className="bg-slate-800/80 p-6 md:p-8 rounded-3xl border-r-4 border-rose-500 shadow-md transition-all hover:bg-slate-800">
                                    <label className="block text-lg font-black text-rose-400 mb-3"><i className="fa-solid fa-crosshairs mr-2"></i> 1. شنو العادة السيئة اللي بتنسفها؟</label>
                                    <p className="text-slate-400 text-sm mb-4 font-medium">اختار عادة وحدة بس وركز عليها (مثال: أكل المطاعم / السهر على التيك توك)</p>
                                    <input type="text" value={bad.target} onChange={e => setBad({...bad, target: e.target.value})} className="input-atomic focus-rose text-xl py-4"/>
                                </div>

                                <div className="bg-slate-800/80 p-6 md:p-8 rounded-3xl border-r-4 border-rose-500 shadow-md transition-all hover:bg-slate-800">
                                    <h4 className="text-rose-400 font-black mb-5 text-xl"><i className="fa-solid fa-eye-slash mr-2"></i> 2. الإخفاء، القبح، والتصعيب:</h4>
                                    <div className="space-y-5">
                                        <div>
                                            <label className="block text-slate-300 text-sm font-bold mb-2">عكس 1: شلون تخفي إشاراتها من حياتك؟</label>
                                            <textarea rows="2" placeholder="مثال: بمسح تطبيقات التوصيل وأحط التلفون بدار ثانية وقت النوم" value={bad.hide} onChange={e => setBad({...bad, hide: e.target.value})} className="input-atomic focus-rose"></textarea>
                                        </div>
                                        <div>
                                            <label className="block text-slate-300 text-sm font-bold mb-2">عكس 2: بتربح شنو لو تركتها؟ (تغيير العقلية)</label>
                                            <textarea rows="2" placeholder="مثال: تركي لها فرصة عشان أوفر فلوس حق سفرتي أو أصير صحي وأخف" value={bad.mindset} onChange={e => setBad({...bad, mindset: e.target.value})} className="input-atomic focus-rose"></textarea>
                                        </div>
                                        <div>
                                            <label className="block text-slate-300 text-sm font-bold mb-2">عكس 3: شلون تصعب الخطوات وتخلق حواجز؟</label>
                                            <input type="text" placeholder="مثال: ألغي حفظ بطاقة البنك / أقفل البرامج بكلمة سر طويلة" value={bad.hard} onChange={e => setBad({...bad, hard: e.target.value})} className="input-atomic focus-rose"/>
                                        </div>
                                    </div>
                                </div>

                                <div className="bg-slate-800/80 p-6 md:p-8 rounded-3xl border-r-4 border-rose-500 shadow-md transition-all hover:bg-slate-800">
                                    <h4 className="text-rose-400 font-black mb-5 text-xl"><i className="fa-solid fa-handshake-angle mr-2"></i> 3. عكس 4: عقد التوريط المالي</h4>
                                    <p className="text-slate-400 text-sm mb-4 font-medium">الخسارة تعور أكثر من الربح. اربط فشلك بدفع فلوس صجية.</p>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-slate-300 text-sm font-bold mb-2">اسم شريك العقاب؟</label>
                                            <input type="text" placeholder="مثال: أخوي / رفيجي" value={bad.partner} onChange={e => setBad({...bad, partner: e.target.value})} className="input-atomic focus-rose"/>
                                        </div>
                                        <div>
                                            <label className="block text-slate-300 text-sm font-bold mb-2">المبلغ (د.ك)؟</label>
                                            <input type="number" placeholder="5" value={bad.penalty} onChange={e => setBad({...bad, penalty: e.target.value})} className="input-atomic focus-rose text-center font-black text-2xl"/>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* النتيجة المباشرة */}
                            <div className="lg:col-span-5 relative">
                                <div className={`bg-slate-800/90 rounded-[2rem] p-8 border-2 transition-all duration-500 sticky top-6 lg:top-24 shadow-2xl backdrop-blur-md
                                    ${badReady ? 'box-ready-rose' : 'border-slate-700 shadow-lg'}
                                `}>
                                    <h3 className="font-black text-white text-2xl mb-6 border-b border-slate-700 pb-4 flex items-center justify-between">
                                        <span>بروتوكول التدمير (النتيجة)</span>
                                        {badReady && <i className="fa-solid fa-circle-check text-rose-500 animate-pulse text-3xl drop-shadow-md"></i>}
                                    </h3>
                                    
                                    <div className="space-y-4 text-slate-300 leading-loose font-medium text-lg">
                                        <p>أنا أتعهد بتدمير عادة <strong className="text-rose-400 font-black text-xl line-through px-1">[{bad.target || '...'}]</strong>.</p>
                                        
                                        <p>راح أخفيها بـ <strong className="text-white">[{bad.hide || '...'}]</strong>. وأنا مقتنع إن تركي لها فرصة ذهبية لـ <strong className="text-emerald-400 font-black text-xl px-1">[{bad.mindset || '...'}]</strong>.</p>
                                        
                                        <p>راح أصعبها وأعقد خطواتها بـ <strong className="text-amber-400">[{bad.hard || '...'}]</strong>.</p>
                                        
                                        <div className="bg-rose-900/40 p-4 rounded-xl border border-rose-500/30 shadow-inner mt-4">
                                            <p className="text-rose-100 font-bold">عقد التوريط: إذا سويتها، أنا ملزم أدفع <strong className="text-rose-400 font-black text-2xl px-1 bg-slate-900 rounded">[{bad.penalty || '0'} د.ك]</strong> فوراً حق <strong className="text-white">[{bad.partner || '...'}]</strong>!</p>
                                        </div>
                                    </div>

                                    {badReady && (
                                        <div className="mt-6"><ShareCard theme="rose" fileName="brotocol-al-tadmeer" title="بروتوكول التدمير 💣" subtitle={`بنسف عادة: ${bad.target}`}
                                            lines={[
                                                { label: 'بخفيها', value: bad.hide },
                                                { label: 'تركي لها فرصة عشان', value: bad.mindset },
                                                { label: 'بصعّبها', value: bad.hard },
                                                { label: 'عقد التوريط', value: `إذا سويتها أدفع ${bad.penalty} د.ك حق ${bad.partner}` },
                                            ]} /></div>
                                    )}
                                    {badReady && (
                                        <button onClick={() => copyToClipboard(contractText, 'bad')} className="mt-8 bg-rose-600 hover:bg-rose-500 text-white py-4 rounded-xl font-black text-xl transition-all hover:scale-105 active:scale-95 w-full flex items-center justify-center gap-3 shadow-[0_0_20px_rgba(225,29,72,0.4)]">
                                            {copyMsg === 'bad' ? <><i className="fa-solid fa-check-double"></i> تم النسخ بنجاح!</> : <><i className="fa-solid fa-copy"></i> انسخ النص للواتساب</>}
                                        </button>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                );
            };

            const renderMasterPlan = () => (
                <div className="animate-in pb-10 print-area">
                    <div className="bg-slate-900 print-card p-8 md:p-14 rounded-[3rem] border border-slate-700 shadow-2xl max-w-4xl mx-auto">
                        
                        <div className="text-center mb-12 print-heading no-print">
                            <h2 className="text-3xl md:text-4xl font-black text-white mb-2">الميثاق الذري الشخصي</h2>
                            <p className="text-slate-400">خطتك الرسمية جاهزة للطباعة والمشاركة.</p>
                        </div>
                        
                        <div className="hidden print:block text-center mb-10 print-heading">
                            <h2 className="text-4xl font-black">الميثاق الذري الشخصي</h2>
                            <p className="text-slate-500 mt-2 font-bold">خطة العمل لتطبيق العادات</p>
                        </div>

                        <div className="space-y-8">
                            {/* خطة البناء */}
                            {goodReady ? (
                                <div className="bg-slate-800 p-6 md:p-8 rounded-3xl print-card print-border">
                                    <h3 className="text-xl md:text-2xl font-black text-emerald-400 mb-6 print-text-dark flex items-center gap-3"><i className="fa-solid fa-hammer"></i> بناء: <span className="print-highlight text-white">{good.target}</span></h3>
                                    <ul className="space-y-5 text-slate-300 print-text-dark font-medium leading-relaxed text-lg">
                                        <li><strong>الهوية:</strong> راح أثبت هويتي كـ ({good.identity}).</li>
                                        <li><strong>النية:</strong> التنفيذ الساعة ({good.time}) في ({good.location}).</li>
                                        <li><strong>اللزقة والبيئة:</strong> بعد ({good.anchor}) راح أبدأ. ومجهز بيئتي بـ ({good.env}).</li>
                                        <li><strong>التسهيل والمكافأة:</strong> النسخة المصغرة هي ({good.twoMin}). والمكافأة ({good.reward}).</li>
                                    </ul>
                                </div>
                            ) : (
                                <div className="bg-slate-800 p-6 rounded-3xl text-center text-slate-500 print-hidden border border-dashed border-slate-700 font-bold">
                                    خطة (البناء) للحين ما كملت. ارجع لمحرك البناء وعبّ البيانات.
                                </div>
                            )}

                            {/* خطة التدمير */}
                            {badReady ? (
                                <div className="bg-slate-800 p-6 md:p-8 rounded-3xl print-card print-border print-page-break">
                                    <h3 className="text-xl md:text-2xl font-black text-rose-400 mb-6 print-text-dark flex items-center gap-3"><i className="fa-solid fa-bomb"></i> تدمير: <span className="print-highlight text-white line-through">{bad.target}</span></h3>
                                    <ul className="space-y-5 text-slate-300 print-text-dark font-medium leading-relaxed text-lg">
                                        <li><strong>الإخفاء والعقلية:</strong> راح أخفيها بـ ({bad.hide}). وتركي لها فرصة لـ ({bad.mindset}).</li>
                                        <li><strong>التصعيب:</strong> راح أصعب الخطوات بـ ({bad.hard}).</li>
                                        <li><strong>عقد التوريط:</strong> إذا فشلت، راح أدفع <span className="font-bold print-highlight text-rose-400 text-xl">{bad.penalty} د.ك</span> فوراً لـ ({bad.partner}).</li>
                                    </ul>
                                </div>
                            ) : (
                                <div className="bg-slate-800 p-6 rounded-3xl text-center text-slate-500 print-hidden border border-dashed border-slate-700 font-bold">
                                    خطة (التدمير) للحين ما كملت. ارجع لمحرك التدمير وعبّ البيانات.
                                </div>
                            )}
                        </div>

                        <div className="mt-12 flex justify-between items-end border-t border-slate-700 pt-8 print-border">
                            <div className="text-center w-1/3">
                                <div className="w-full h-px bg-slate-500 mb-2 print-border"></div>
                                <span className="text-slate-400 print-text-dark font-bold text-sm">التوقيع</span>
                            </div>
                            <div className="text-left">
                                <span className="text-slate-500 text-xs font-bold uppercase tracking-widest print-text-dark">Atomic Habits Lab</span>
                            </div>
                        </div>

                        <div className="mt-10 text-center no-print">
                            <button 
                                onClick={() => window.print()} 
                                disabled={!goodReady && !badReady}
                                className="bg-indigo-600 text-white hover:bg-indigo-500 px-10 py-4 rounded-xl font-black text-xl shadow-[0_0_20px_rgba(99,102,241,0.4)] transition-all hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed w-full md:w-auto flex items-center justify-center gap-3 mx-auto"
                            >
                                <i className="fa-solid fa-print"></i> اطبع الميثاق
                            </button>
                        </div>
                    </div>
                </div>
            );

            return (
                <div className="max-w-[1400px] mx-auto flex flex-col md:flex-row min-h-screen bg-slate-900 font-sans shadow-2xl relative">
                    
                    {/* القائمة الجانبية */}
                    <aside className="no-print w-full md:w-72 lg:w-80 bg-[#0b1120] border-l border-slate-800 shrink-0 flex flex-col z-20">
                        <div className="p-6 md:p-8 border-b border-slate-800 text-center md:text-right bg-[#0f172a]">
                            <div className="inline-flex bg-slate-800 p-4 rounded-2xl mb-4 border border-slate-700">
                                <i className="fa-solid fa-flask-vial text-4xl text-indigo-400"></i>
                            </div>
                            <h1 className="text-2xl md:text-3xl font-black text-white mb-2">مختبر العادات</h1>
                            <p className="text-slate-400 text-sm font-bold">التطبيق العملي - Atomic Habits</p>
                        </div>

                        <div className="flex md:flex-col gap-3 p-5 overflow-x-auto md:overflow-visible custom-scroll flex-1">
                            
                            <button onClick={() => handleTab('quotes')} className={`shrink-0 md:w-full flex items-center gap-4 p-4 rounded-2xl transition-all text-right border-2 whitespace-nowrap md:whitespace-normal ${activeTab === 'quotes' ? 'bg-slate-800 border-amber-500/50 text-white shadow-md' : 'bg-transparent border-transparent text-slate-400 hover:bg-slate-800/50'}`}>
                                <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 transition-colors ${activeTab === 'quotes' ? 'bg-amber-900/50 text-amber-400' : 'bg-slate-800 text-slate-500'}`}><i className="fa-solid fa-gem text-xl"></i></div>
                                <span className="font-bold text-base md:text-lg">جواهر الكتاب</span>
                            </button>

                            <button onClick={() => handleTab('cheat-sheet')} className={`shrink-0 md:w-full flex items-center gap-4 p-4 rounded-2xl transition-all text-right border-2 whitespace-nowrap md:whitespace-normal ${activeTab === 'cheat-sheet' ? 'bg-slate-800 border-indigo-500/50 text-white shadow-md' : 'bg-transparent border-transparent text-slate-400 hover:bg-slate-800/50'}`}>
                                <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 transition-colors ${activeTab === 'cheat-sheet' ? 'bg-indigo-900/50 text-indigo-400' : 'bg-slate-800 text-slate-500'}`}><i className="fa-solid fa-map text-xl"></i></div>
                                <span className="font-bold text-base md:text-lg">الخريطة الذرية</span>
                            </button>

                            <button onClick={() => handleTab('hadith')} className={`shrink-0 md:w-full flex items-center gap-4 p-4 rounded-2xl transition-all text-right border-2 whitespace-nowrap md:whitespace-normal ${activeTab === 'hadith' ? 'bg-slate-800 border-amber-500/50 text-white shadow-md' : 'bg-transparent border-transparent text-slate-400 hover:bg-slate-800/50'}`}>
                                <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 transition-colors ${activeTab === 'hadith' ? 'bg-amber-900/50 text-amber-400' : 'bg-slate-800 text-slate-500'}`}><i className="fa-solid fa-mosque text-xl"></i></div>
                                <span className="font-bold text-base md:text-lg">جواهر أهل البيت (ع)</span>
                            </button>

                            <button onClick={() => handleTab('build')} className={`shrink-0 md:w-full flex items-center justify-between p-4 rounded-2xl transition-all text-right border-2 whitespace-nowrap md:whitespace-normal ${activeTab === 'build' ? 'bg-slate-800 border-emerald-500/50 text-white shadow-md' : 'bg-transparent border-transparent text-slate-400 hover:bg-slate-800/50'}`}>
                                <div className="flex items-center gap-4">
                                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 transition-colors ${activeTab === 'build' ? 'bg-emerald-900/50 text-emerald-400' : 'bg-slate-800 text-slate-500'}`}><i className="fa-solid fa-hammer text-xl"></i></div>
                                    <span className="font-bold text-base md:text-lg">محرك البناء</span>
                                </div>
                                {goodReady && <i className="fa-solid fa-circle-check text-emerald-500 text-xl hidden md:block"></i>}
                            </button>

                            <button onClick={() => handleTab('break')} className={`shrink-0 md:w-full flex items-center justify-between p-4 rounded-2xl transition-all text-right border-2 whitespace-nowrap md:whitespace-normal ${activeTab === 'break' ? 'bg-slate-800 border-rose-500/50 text-white shadow-md' : 'bg-transparent border-transparent text-slate-400 hover:bg-slate-800/50'}`}>
                                <div className="flex items-center gap-4">
                                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 transition-colors ${activeTab === 'break' ? 'bg-rose-900/50 text-rose-400' : 'bg-slate-800 text-slate-500'}`}><i className="fa-solid fa-bomb text-xl"></i></div>
                                    <span className="font-bold text-base md:text-lg">محرك التدمير</span>
                                </div>
                                {badReady && <i className="fa-solid fa-circle-check text-rose-500 text-xl hidden md:block"></i>}
                            </button>

                            <div className="hidden md:block w-full h-px bg-slate-800 my-4"></div>

                            <button onClick={() => handleTab('print')} className={`shrink-0 md:w-full flex items-center gap-4 p-4 rounded-2xl transition-all text-right border-2 whitespace-nowrap md:whitespace-normal mt-0 md:mt-auto ${activeTab === 'print' ? 'bg-slate-100 border-white text-slate-900 shadow-lg' : 'bg-transparent border-transparent text-slate-400 hover:bg-slate-800/50'}`}>
                                <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 transition-colors ${activeTab === 'print' ? 'bg-slate-300 text-slate-900' : 'bg-slate-800 text-slate-500'}`}><i className="fa-solid fa-print text-xl"></i></div>
                                <span className="font-bold text-base md:text-lg">الطباعة والميثاق</span>
                            </button>
                        </div>
                    </aside>

                    {/* منطقة العرض */}
                    <main className="flex-1 print-area md:h-[calc(100vh-53px)] overflow-y-auto custom-scroll relative z-10 bg-[#0f172a]">
                        <div className="p-4 md:p-8 lg:p-12 mx-auto print-area w-full max-w-6xl">
                            {activeTab === 'quotes' && renderQuotes()}
                            {activeTab === 'cheat-sheet' && renderCheatSheet()}
                            {activeTab === 'hadith' && renderHadithGems()}
                            {activeTab === 'build' && renderBuildHabit()}
                            {activeTab === 'break' && renderBreakHabit()}
                            {activeTab === 'print' && renderMasterPlan()}
                        </div>
                    </main>
                </div>
            );
        };

createRoot(document.getElementById('root')).render(<App />);
