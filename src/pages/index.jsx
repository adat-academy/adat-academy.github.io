import React, { useState, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { makePersist, LessonShell, ShareCard, Hadith } from '../shared.jsx';
import { QUIZ } from './quiz-index.js';

const useP = makePersist('index');

const Bridge = ({ color, title = '🔗 الربط مع المفهوم الياي:', children, dark }) => {
    const styles = {
        indigo: 'bg-indigo-50 border-indigo-500', cyan: 'bg-cyan-50 border-cyan-500', amber: 'bg-amber-50 border-amber-500',
        emerald: 'bg-emerald-50 border-emerald-500', purple: 'bg-purple-50 border-purple-500',
    };
    const icon = { indigo: 'text-indigo-500', cyan: 'text-cyan-500', amber: 'text-amber-500', emerald: 'text-emerald-500', purple: 'text-purple-500' };
    const head = { indigo: 'text-indigo-800', cyan: 'text-cyan-800', amber: 'text-amber-800', emerald: 'text-emerald-800', purple: 'text-purple-800' };
    return (
        <div className={`mt-8 border-r-4 p-5 rounded-xl flex gap-4 items-center text-right ${styles[color]}`}>
            <i className={`fa-solid fa-link text-2xl ${icon[color]}`} aria-hidden="true"></i>
            <div>
                <h5 className={`font-black mb-1 ${head[color]}`}>{title}</h5>
                <p className="text-slate-700 text-sm md:text-base font-medium">{children}</p>
            </div>
        </div>
    );
};

const App = () => {
    const [days, setDays] = useP('days', 30);
    const [temp, setTemp] = useP('temp', -4);
    const [goal, setGoal] = useP('goal', '');
    const [system, setSystem] = useP('system', '');
    const [identityData, setIdentityData] = useP('identityData', { outcome: '', process: '', identity: '' });
    const [loopStep, setLoopStep] = useP('loopStep', 1);
    const [loopMax, setLoopMax] = useP('loopMax', 1);

    const compoundValue = Math.pow(1.01, days).toFixed(2);
    const declineNum = Math.pow(0.99, days);
    const declineValue = declineNum.toFixed(2);
    const declineText = declineNum > 0.75 ? 'أقل من مستواك اليوم.. وقاعد ينزل بهدوء' : declineNum > 0.25 ? 'خسرت جزء كبير من مستواك!' : 'مستواك نزل للصفر تقريباً!';

    const handleEffort = () => { if (temp < 1) setTemp(temp + 1); };
    const resetIce = () => setTemp(-4);

    const openLoopStep = (i) => {
        if (i > loopMax + 1) return;
        setLoopStep(i);
        if (i > loopMax) setLoopMax(i);
    };


    const modules = [
        { id: 1, title: 'شلون بدت السالفة؟', icon: 'fa-book-open-reader' },
        { id: 2, title: 'حسبة النجاح', icon: 'fa-arrow-trend-up' },
        { id: 3, title: 'ليش نتحبط؟', icon: 'fa-snowflake' },
        { id: 4, title: 'السر بالنظام', icon: 'fa-bullseye' },
        { id: 5, title: 'منو تبي تصير؟', icon: 'fa-fingerprint' },
        { id: 6, title: 'شلون يصيدونك؟', icon: 'fa-repeat' },
    ];

    const renderModule1 = () => (
        <div className="animate-in space-y-6 md:space-y-8">
            <div className="bg-slate-900 text-white p-6 md:p-8 rounded-3xl shadow-xl relative overflow-hidden border border-slate-800">
                <div className="absolute top-0 right-0 w-64 h-64 bg-amber-500 rounded-full mix-blend-screen filter blur-[90px] opacity-20"></div>
                <h2 className="text-2xl md:text-3xl font-black mb-4 flex items-center gap-3 relative z-10">
                    <i className="fa-solid fa-book-open-reader text-amber-400" aria-hidden="true"></i> شلون بدت السالفة؟ (قصة الكاتب)
                </h2>
                <div className="bg-white/10 p-5 rounded-2xl border border-white/20 relative z-10 flex gap-4 items-start backdrop-blur-sm">
                    <i className="fa-solid fa-graduation-cap text-amber-300 text-3xl mt-1" aria-hidden="true"></i>
                    <p className="text-slate-100 text-base md:text-lg leading-relaxed font-medium">
                        تدري إن أقوى فكرة بالتطوير الذاتي طلعت من حادث كاد يخرب حياة صاحبها بالكامل؟ قصة "جيمس كلير" مو حجي من كتاب، هي قصة نجاة حقيقية. خمس نقاط بس، وبتفهم شلون تحول من لاعب الكل قال عنه "خلص" لواحد من أشهر الكتّاب بالعالم.
                    </p>
                </div>
            </div>

            <div className="bg-white p-6 md:p-8 rounded-3xl border border-slate-200 shadow-sm">
                <h3 className="font-bold text-slate-800 text-xl md:text-2xl mb-8 flex items-center gap-2 border-b pb-4">
                    <i className="fa-solid fa-road text-amber-500" aria-hidden="true"></i> رحلة جيمس كلير.. بخمس نقاط
                </h3>

                <div className="relative pr-10 md:pr-14 space-y-6 mb-10">
                    <div className="absolute top-2 bottom-2 right-4 md:right-6 w-0.5 bg-slate-200"></div>
                    {[
                        { c: 'bg-slate-700', box: 'bg-slate-50 border-slate-200', head: 'text-slate-800', icon: 'fa-baseball', title: '١. نجم بيسبول.. وضربة غيرت كل شي ⚡',
                          text: 'جيمس كلير كان يلعب بيسبول بثانويته، وحلمه يوصل للمحترفين مثل أبوه اللي لعب بالمحترفين قبله. لكن بآخر يوم من سنته الثانية بالثانوية، مضرب أحد زملائه انزلق من يده بالغلط، وضربه بوجهه مباشرة.' },
                        { c: 'bg-rose-600', box: 'bg-rose-50 border-rose-200', head: 'text-rose-700', icon: 'fa-truck-medical', title: '٢. حالة خطيرة جداً 🏥',
                          text: 'انكسر أنفه، وصار عنده كسور بالجمجمة، وتهشم محجر عينه من الجهتين، لدرجة إنه ما عرف يجاوب عن أبسط الأسئلة. جته نوبات تشنج ووقف يتنفس بروحه، فدخلوه غيبوبة طبية. وبعدها شهور طويلة من العلاج قبل ما يقدر حتى يسوق سيارة.' },
                        { c: 'bg-slate-500', box: 'bg-slate-50 border-slate-200', head: 'text-slate-800', icon: 'fa-face-sad-tear', title: '٣. حاول يرجع.. والطريق كان صعب 😔',
                          text: 'حاول يرجع لمستواه القديم بكل قوته، بس جسمه ما رجع مثل قبل. صار يقعد على الدكة أغلب الوقت، وغيره يتفوقون عليه واحد ورا الثاني، وحس إن حلمه القديم خلص.' },
                        { c: 'bg-indigo-600', box: 'bg-indigo-50 border-indigo-200', head: 'text-indigo-800', icon: 'fa-lightbulb', title: '٤. قرار صغير.. غيّر كل شي 💡',
                          text: 'لما دخل الجامعة قرر يبطل يفكر بالحلم الكبير اللي صعب المنال بوضعه الحالي. ركز على أشياء صغيرة يقدر يتحكم فيها: ينام بدري، يرتب غرفته، وروتين ثابت بالنادي. أشياء صغيرة، بس كان يسويها كل يوم بدون توقف.' },
                        { c: 'bg-emerald-600', box: 'bg-emerald-50 border-emerald-200', head: 'text-emerald-700', icon: 'fa-trophy', title: '٥. من لاعب "خلص" لواحد من أشهر الكتّاب 🏆',
                          text: 'هالعادات الصغيرة تراكمت بهدوء، لين صار قائد فريق البيسبول بجامعته، وانختار ضمن فريق ESPN الأكاديمي لأفضل اللاعبين الطلاب. بعدها طبق نفس الفكرة على الكتابة: بدا من صفر قراء، وصار ينشر مقال كل اثنين وخميس بدون انقطاع لسنوات، لين صار يتابعه مئات الآلاف، وطلع كتابه "العادات الذرية" اللي باع ملايين النسخ وصار من أشهر كتب التطوير الذاتي بالعالم.' },
                    ].map((s) => (
                        <div className="relative" key={s.title}>
                            <div className={`absolute right-[-2.65rem] md:right-[-3.65rem] top-0 w-9 h-9 md:w-11 md:h-11 rounded-full ${s.c} text-white flex items-center justify-center shadow-md z-10`}>
                                <i className={`fa-solid ${s.icon} text-sm md:text-base`} aria-hidden="true"></i>
                            </div>
                            <div className={`p-5 md:p-6 rounded-2xl border ${s.box}`}>
                                <span className={`font-black block mb-2 text-base md:text-lg ${s.head}`}>{s.title}</span>
                                <p className="text-slate-700 font-medium leading-relaxed text-sm md:text-base">{s.text}</p>
                            </div>
                        </div>
                    ))}
                </div>

                <div className="bg-slate-50 p-6 md:p-8 rounded-2xl border-2 border-slate-200">
                    <h4 className="font-black text-indigo-900 text-lg md:text-xl mb-4 text-center">ليش سمى كتابه "العادات الذَرِّية"؟ ⚛️</h4>
                    <div className="flex flex-col md:flex-row gap-6 items-center">
                        <div className="w-full md:w-1/2 space-y-4">
                            <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-100 flex gap-3">
                                <span className="text-2xl">🔬</span>
                                <div>
                                    <strong className="block text-indigo-700">1. الذرة (شي صغير):</strong>
                                    <span className="text-sm text-slate-600 font-medium">العادة الذرية هي تصرف صغير جداً لدرجة إنك ما تحس فيه.</span>
                                </div>
                            </div>
                            <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-100 flex gap-3">
                                <span className="text-2xl">💥</span>
                                <div>
                                    <strong className="block text-rose-700">2. الذرة (طاقة جبارة):</strong>
                                    <span className="text-sm text-slate-600 font-medium">نفس القنبلة الذرية! هالعادات الصغيرة تتراكم وتنفجر وتغير حياتك كلها.</span>
                                </div>
                            </div>
                        </div>
                        <div className="w-full md:w-1/2 bg-indigo-600 text-white p-6 rounded-2xl text-center shadow-lg transform md:scale-105 rotate-1">
                            <p className="font-bold text-lg leading-relaxed">"الزبدة: لا تدور تغيير جذري بيوم وليلة، دور تغيير 1% كل يوم!"</p>
                        </div>
                    </div>
                </div>

                <Bridge color="indigo">حلو، فهمنا إن التغيير الصغير الـ (1%) اهو اللي يصنع الفرق.. بس شكثر هالـ 1% ممكن تفرق صج؟ خل ندش المفهوم الثاني ونشوف الحسبة بالأرقام!</Bridge>
            </div>
        </div>
    );

    const renderModule2 = () => (
        <div className="animate-in space-y-6 md:space-y-8">
            <div className="bg-indigo-900 text-white p-6 md:p-8 rounded-3xl shadow-xl relative overflow-hidden border border-indigo-800">
                <div className="absolute top-0 left-0 w-64 h-64 bg-indigo-500 rounded-full mix-blend-screen filter blur-[80px] opacity-20"></div>
                <h2 className="text-2xl md:text-3xl font-black mb-4 flex items-center gap-3 relative z-10">
                    <i className="fa-solid fa-arrow-trend-up text-indigo-400" aria-hidden="true"></i> حسبة النجاح (سحر الـ 1%)
                </h2>
                <div className="bg-white/10 p-5 rounded-2xl border border-white/20 relative z-10 flex gap-4 items-start backdrop-blur-sm">
                    <i className="fa-solid fa-quote-left text-indigo-300 text-2xl mt-1" aria-hidden="true"></i>
                    <p className="text-indigo-50 text-base md:text-lg italic leading-relaxed font-serif">
                        "العادات نفس الحصالة، كل ما تقط فيها خردة تكبر بدون لا تحس. تخيل لو تطور من نفسك بس 1% كل يوم، بعد سنة راح تنصدم من النتيجة!" <span className="text-sm font-bold block mt-3 text-indigo-300 not-italic">— فكرة جيمس كلير بتصرف</span>
                    </p>
                </div>
            </div>

            <div className="bg-white p-6 md:p-8 rounded-3xl border border-slate-200 shadow-sm">
                <h3 className="font-bold text-slate-800 text-lg md:text-xl mb-6 flex items-center gap-2">
                    <i className="fa-solid fa-bolt text-amber-500" aria-hidden="true"></i> جرب تسحب الشريط وتشوف شراح يصير:
                </h3>

                <div className="mb-10 bg-slate-50 p-5 md:p-6 rounded-2xl border border-slate-100">
                    <div className="flex justify-between text-xs md:text-sm font-bold text-slate-500 mb-6">
                        <span>اليوم الأول</span>
                        <span className="text-indigo-600 bg-indigo-100 px-3 py-1 rounded-full shadow-sm">بعد {days} يوم</span>
                        <span>بعد سنة</span>
                    </div>
                    <input type="range" min="1" max="365" value={days} aria-label="عدد الأيام" onChange={(e) => setDays(Number(e.target.value))} />
                </div>

                <div className="grid md:grid-cols-2 gap-4 md:gap-6">
                    <div className="bg-emerald-50 p-6 md:p-8 rounded-2xl border border-emerald-100 flex flex-col items-center text-center relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-2 h-full bg-emerald-500"></div>
                        <span className="text-emerald-700 font-bold mb-3 text-sm md:text-base">لو شديت حيلك بس 1% يومياً</span>
                        <span className="text-4xl md:text-5xl font-black text-emerald-600 mb-2" dir="ltr">{compoundValue}x</span>
                        <span className="text-xs md:text-sm text-emerald-800 font-medium">من مستواك اليوم</span>
                        {days === 365 && <div className="mt-4 text-xs bg-emerald-200 text-emerald-900 px-3 py-1.5 rounded-lg font-bold animate-pulse">راح تصير أحسن بـ 37 ضعف! تخيل!</div>}
                    </div>

                    <div className="bg-rose-50 p-6 md:p-8 rounded-2xl border border-rose-100 flex flex-col items-center text-center relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-2 h-full bg-rose-500"></div>
                        <span className="text-rose-700 font-bold mb-3 text-sm md:text-base">لو هديت نفسك وتراجعت 1%</span>
                        <span className="text-4xl md:text-5xl font-black text-rose-600 mb-2" dir="ltr">{declineValue}x</span>
                        <span className="text-xs md:text-sm text-rose-800 font-medium">{declineText}</span>
                    </div>
                </div>

                <div className="mt-10 space-y-6">
                    <Hadith
                        text="«أَحَبُّ الْأَعْمَالِ إِلَى اللَّهِ عَزَّ وَجَلَّ مَا دَاوَمَ عَلَيْهِ الْعَبْدُ وَإِنْ قَلَّ.»"
                        speaker="قال الإمام محمد الباقر (عليه السلام)"
                        source="(الكافي، للشيخ الكليني، ج٢، كتاب الإيمان والكفر، باب استواء العمل والمداومة عليه)"
                        noteLabel="المعنى الظاهر:"
                    >
                        يعني أحب عمل عند الله هو العمل اللي تداوم عليه وما تقطعه، حتى لو كان شوي. لأن القليل اللي تستمر عليه يبيّن صدقك مع ربك أكثر من الوايد اللي تسويه يومين وتوقف.
                    </Hadith>

                    <Hadith
                        text="«قَلِيلٌ تَدُومُ عَلَيْهِ، أَرْجَى مِنْ كَثِيرٍ مَمْلُولٍ مِنْهُ.»"
                        speaker="قال أمير المؤمنين الإمام علي (عليه السلام)"
                        source="(نهج البلاغة، جمع الشريف الرضي، الحكمة رقم ٢٧٨)"
                        noteLabel="📖 من الشروح:"
                    >
                        يشرح الشيخ ناصر مكارم الشيرازي (في كتابه "پیام امام امیرالمؤمنین") إن العمل القليل المستمر أرجى من الكثير المتعِب، لأنه يحافظ على الحضور القلبي والنشاط، بخلاف الكثير المُمل اللي يُفقد صاحبه روح العبادة ويقود للانقطاع. ويذكر ابن ميثم البحراني (بترجمة محمدي مقدس) إن العمل القليل الدائم أنفع للنفس من الكثير المتعِب لأنه يُهيّئ النفس ويزيد الثواب.
                    </Hadith>

                    <Hadith
                        text="«مَنِ اسْتَوَى يَوْمَاهُ فَهُوَ مَغْبُونٌ، وَمَنْ كَانَ آخِرُ يَوْمَيْهِ خَيْرَهُمَا فَهُوَ مَغْبُوطٌ، وَمَنْ كَانَ آخِرُ يَوْمَيْهِ شَرَّهُمَا فَهُوَ مَلْعُونٌ، وَمَنْ لَمْ يَرَ الزِّيَادَةَ فِي نَفْسِهِ فَهُوَ إِلَى النُّقْصَانِ، وَمَنْ كَانَ إِلَى النُّقْصَانِ فَالْمَوْتُ خَيْرٌ لَهُ مِنَ الْحَيَاةِ.»"
                        speaker="قال الإمام جعفر الصادق (عليه السلام)"
                        source="(معاني الأخبار، للشيخ الصدوق، باب معنى المغبون)"
                        noteLabel="📖 من الشروح: الباحث حيدر حب الله"
                    >
                        في مقالته "فلسفة العمل ومبدأ التنمية المتواصلة في حديث: من تساوى يوماه فهو مغبون"، يشرح إن الحديث يؤسس لمبدأ التطور المستمر: "الإنسان الصالح هو الإنسان الذي يبحث دوماً عن التقدّم والتطوّر والتنمية والازدياد المتواصل"، وإن الركود يعني تراجعاً نسبياً إذا تقدّم غيرك.
                    </Hadith>
                </div>

                <Bridge color="cyan">شفنا الحسبة العجيبة، بس المشكلة إننا مرات نشد حيلنا وندرس أو نتمرن وما نشوف نتيجة (فورية)، فنحبط ونهد كل شي! ليش يصير جذي؟ الجواب بقصة (مكعب الثلج) بالصفحة الياية.</Bridge>
            </div>
        </div>
    );

    const renderModule3 = () => (
        <div className="animate-in space-y-6 md:space-y-8">
            <div className="bg-cyan-900 text-white p-6 md:p-8 rounded-3xl shadow-xl relative overflow-hidden border border-cyan-800">
                <h2 className="text-2xl md:text-3xl font-black mb-4 flex items-center gap-3 relative z-10">
                    <i className="fa-solid fa-snowflake text-cyan-400" aria-hidden="true"></i> ليش نتحبط بسرعة؟
                </h2>
                <div className="bg-white/10 p-5 rounded-2xl border border-white/20 relative z-10 flex gap-4 items-start backdrop-blur-sm">
                    <i className="fa-solid fa-quote-left text-cyan-300 text-2xl mt-1" aria-hidden="true"></i>
                    <p className="text-cyan-50 text-base md:text-lg italic leading-relaxed font-serif">
                        "حيل مرات نتعب وندرس ونتمرن، بس ما نشوف نتيجة فورية ونتحبط! السر إن مجهودك ما ضاع، مجهودك كان (ينخش و يتخزن) لين يوصل حق نقطة الانفجار."
                    </p>
                </div>
            </div>

            <div className="bg-white p-6 md:p-8 rounded-3xl border border-slate-200 shadow-sm text-center">
                <h3 className="font-bold text-slate-800 text-xl mb-2">مختبر الثلج 🧊</h3>
                <p className="text-slate-500 mb-8 font-medium text-sm md:text-base">تخيل مكعب ثلج والغرفة تحت الصفر. طق الزر عشان تبذل مجهود وتدفي الغرفة، وشوف متى يذوب!</p>

                <div className="relative mb-12 inline-block">
                    <div className={`w-32 h-32 md:w-48 md:h-48 mx-auto rounded-3xl transition-all duration-700 flex items-center justify-center shadow-lg
                        ${temp < 0 ? 'bg-cyan-50 border-4 border-cyan-300' : 'bg-blue-400 border-4 border-blue-500 scale-95 rotate-3'}
                        ${temp === 0 ? 'bg-blue-500 opacity-70 scale-90 rotate-6 rounded-[30px]' : ''}
                        ${temp > 0 ? 'bg-blue-600 opacity-40 scale-75 rotate-12 rounded-[40px]' : ''}
                    `}>
                        {temp < 0 ? <i className="fa-solid fa-snowflake text-6xl md:text-8xl text-cyan-400" aria-hidden="true"></i> : <i className="fa-solid fa-bolt text-6xl md:text-8xl text-yellow-300 animate-pulse" aria-hidden="true"></i>}
                    </div>

                    <div className="absolute -left-12 md:-left-20 top-1/2 -translate-y-1/2 flex flex-col items-center">
                        <div className="text-xs md:text-sm font-bold text-slate-400 mb-2" dir="ltr">1°C</div>
                        <div className="h-32 md:h-40 w-4 md:w-5 bg-slate-100 rounded-full overflow-hidden border-2 border-slate-300 relative shadow-inner">
                            <div className="absolute top-[20%] w-full h-1 bg-slate-400 z-10"></div>
                            <div className="w-full bg-red-500 transition-all duration-300 absolute bottom-0" style={{ height: `${((temp + 4) / 5) * 100}%`, minHeight: '10%' }}></div>
                        </div>
                        <div className="text-xs md:text-sm font-bold text-slate-400 mt-2" dir="ltr">-4°C</div>
                    </div>
                </div>

                <div className="text-4xl md:text-5xl font-black mb-4 flex justify-center items-center gap-3 font-mono text-slate-800">
                    <span dir="ltr">{temp}°C</span>
                    {temp >= 0 && <span className="text-emerald-600 text-xs md:text-base bg-emerald-100 px-3 py-1 rounded-full animate-bounce font-sans">بوم! بيّن التعب!</span>}
                </div>

                <div className={`font-bold text-sm md:text-lg mb-8 min-h-[4rem] p-4 rounded-2xl border flex items-center justify-center
                    ${temp < 0 ? 'bg-slate-50 text-slate-600 border-slate-200' : 'bg-emerald-50 text-emerald-700 border-emerald-200'}
                `} aria-live="polite">
                    {temp === -4 && 'درجة الحرارة -4، بلشت تتعب بس ماكو شي تغير.'}
                    {temp === -3 && 'قاعد تشد حيلك.. صارت -3، بس للحين ماكو فايدة!'}
                    {temp === -2 && 'تعبت أكثر.. -2، ودك تهق وتستسلم صح؟'}
                    {temp === -1 && 'وصلنا -1، الإحباط فل.. بس كمل لا توقف الحين!'}
                    {temp === 0 && 'وصلنا الصفر! ذاب الثلج! كل تعبك اللي طاف بيّن الحين فجأة!'}
                    {temp === 1 && 'كفو! طفت مرحلة الخطر، الحين العادة صارت سهلة معاك.'}
                </div>

                <div className="flex justify-center gap-3 md:gap-4 mb-8">
                    <button onClick={handleEffort} disabled={temp >= 1} className="bg-cyan-600 text-white px-6 md:px-8 py-3 md:py-4 rounded-xl font-bold text-base md:text-lg hover:bg-cyan-700 disabled:opacity-50 shadow-md">
                        <i className="fa-solid fa-bolt" aria-hidden="true"></i> بذل مجهود
                    </button>
                    {temp > -4 && <button onClick={resetIce} aria-label="إعادة التجربة" className="text-slate-500 p-3 md:p-4 bg-slate-100 rounded-xl hover:bg-slate-200"><i className="fa-solid fa-rotate-right text-xl" aria-hidden="true"></i></button>}
                </div>

                <Bridge color="amber">عشان تصبر على مكعب الثلج لين يذوب وتنجح وما يحوشك إحباط، لازم نغير طريقة تفكيرنا.. لازم ننسى شي اسمه (أهداف) ونركز على شي ثاني أهم وأقوى! شنو هالفكرة؟ خل نشوف.</Bridge>
            </div>
        </div>
    );

    const renderModule4 = () => (
        <div className="animate-in space-y-6 md:space-y-8">
            <div className="bg-amber-600 text-white p-6 md:p-8 rounded-3xl shadow-xl relative overflow-hidden border border-amber-700">
                <h2 className="text-2xl md:text-3xl font-black mb-4 flex items-center gap-3 relative z-10">
                    <i className="fa-solid fa-bullseye text-amber-200" aria-hidden="true"></i> انسى الهدف، وركز عالنظام
                </h2>
                <div className="bg-black/10 p-5 md:p-6 rounded-2xl border border-white/20 relative z-10 mt-4 backdrop-blur-sm">
                    <p className="text-lg md:text-2xl font-black leading-relaxed text-white">
                        "الكل يبي ينجح بحياته. الفايز والخسران ثنينهم عندهم نفس الهدف! عيل شنو اللي يفرق بينهم؟ اللي يفرق هو النظام اليومي."
                    </p>
                </div>
            </div>

            <div className="bg-white p-6 md:p-8 rounded-3xl border border-slate-200 shadow-sm">
                <h4 className="font-bold text-slate-800 text-lg md:text-xl mb-6">ليش التركيز عالهدف بروحه غلط؟</h4>
                <div className="grid md:grid-cols-2 gap-4 md:gap-6 mb-8">
                    <div className="bg-rose-50 p-5 rounded-2xl border border-rose-100">
                        <h5 className="font-bold text-rose-700 mb-2 flex items-center gap-2"><i className="fa-solid fa-xmark text-xl" aria-hidden="true"></i> الهدف يخليك تحاتي</h5>
                        <p className="text-slate-700 font-medium text-sm md:text-base">لو هدفك تضعف 10 كيلو أو تييب 95%، راح تعيش طول الفترة بضغط وتحاتي وتقول "ماراح استانس إلا لي وصلت".</p>
                    </div>
                    <div className="bg-emerald-50 p-5 rounded-2xl border border-emerald-100">
                        <h5 className="font-bold text-emerald-700 mb-2 flex items-center gap-2"><i className="fa-solid fa-check text-xl" aria-hidden="true"></i> النظام يخليك مرتاح</h5>
                        <p className="text-slate-700 font-medium text-sm md:text-base">لو ركزت على إن نظامك (أروح النادي أو أدرس 45 دقيقة باليوم)، راح تستانس وتحس بالفخر كل يوم تخلص فيه شغلك.</p>
                    </div>
                </div>

                <div className="bg-slate-50 p-6 md:p-8 rounded-2xl border border-slate-200">
                    <h3 className="font-bold text-indigo-900 text-lg md:text-xl mb-6">شلون نحول الهدف العادي لي نظام قوي؟</h3>
                    <div className="grid md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                            <label htmlFor="goal" className="block text-sm font-bold text-slate-600">شنو هدفك؟ (اللي تحلم فيه):</label>
                            <input id="goal" type="text" placeholder="مثال: أبي جسم رياضي أو أييب نسبة" value={goal} onChange={(e) => setGoal(e.target.value)} className="w-full p-4 rounded-xl border border-slate-300 outline-none focus:border-amber-500 bg-white text-base md:text-lg" />
                        </div>
                        <div className="space-y-2">
                            <label htmlFor="system" className="block text-sm font-bold text-slate-600">شنو نظامك؟ (شنو بتسوي كل يوم؟):</label>
                            <input id="system" type="text" placeholder="مثال: أروح النادي أو أدرس 45 دقيقة" value={system} onChange={(e) => setSystem(e.target.value)} className="w-full p-4 rounded-xl border border-slate-300 outline-none focus:border-emerald-500 bg-white text-base md:text-lg" />
                        </div>
                    </div>

                    {(goal || system) && (
                        <div className="mt-8 p-5 md:p-6 bg-emerald-50 border-2 border-emerald-200 rounded-2xl text-center zoom-in-95 mb-8">
                            <p className="text-emerald-900 font-medium text-base md:text-lg leading-loose">
                                خلاص اتفقنا! من اليوم راح أبطل تفكير وقلق بـ <strong className="text-rose-600 line-through bg-rose-100 px-2 rounded opacity-70">{goal || '[الهدف]'}</strong>، <br className="hidden md:block" />
                                وبصك على نفسي وأركز كل يوم بس على <strong className="text-emerald-800 bg-emerald-200 px-3 py-1 rounded-lg shadow-sm mx-1">{system || '[النظام]'}</strong> والنتيجة راح تيي بروحها!
                            </p>
                        </div>
                    )}

                    <div className="mt-8">
                        <Hadith
                            text="«الْعَادَةُ طَبْعٌ ثَانٍ.»"
                            speaker="قال أمير المؤمنين الإمام علي (عليه السلام)"
                            source="(تصنيف غرر الحكم ودرر الكلم، ح٧٤٧٧)"
                            noteLabel="المعنى الظاهر:"
                        >
                            يعني العادة إذا ثبتت فيك، تصير مثل طبعك اللي انولدت فيه: تسويها بدون تعب ولا تفكير، كأنها جزء منك.
                        </Hadith>
                    </div>

                    <Bridge color="emerald">النظام حيل قوي وممتاز! بس عشان تستمر عليه طول عمرك وما تمل، لازم تسوي (أبديت) حق نظرتك حق نفسك.. وهذا اللي بنسويه بالمفهوم الخامس (تغيير الشخصية).</Bridge>
                </div>
            </div>
        </div>
    );

    const renderModule5 = () => (
        <div className="animate-in space-y-6 md:space-y-8">
            <div className="bg-emerald-900 text-white p-6 md:p-8 rounded-3xl shadow-xl relative overflow-hidden border border-emerald-800">
                <h2 className="text-2xl md:text-3xl font-black mb-4 flex items-center gap-3 relative z-10">
                    <i className="fa-solid fa-fingerprint text-emerald-300" aria-hidden="true"></i> منو تبي تصير؟ (تغيير الشخصية)
                </h2>
                <div className="bg-white/10 p-5 rounded-2xl border border-white/20 relative z-10 flex gap-4 items-start backdrop-blur-sm">
                    <i className="fa-solid fa-quote-left text-emerald-300 text-2xl mt-1" aria-hidden="true"></i>
                    <p className="text-emerald-50 text-base md:text-lg italic leading-relaxed font-serif">
                        "لا تقول أنا بحاول أقرأ كتاب.. قول أنا إنسان مثقف وقارئ. لا تقول أنا بحاول أضعف.. قول أنا شخص رياضي. لما تغير الفكرة اللي بمخك عن نفسك، سلوكك يتغير بروحه!"
                    </p>
                </div>
            </div>

            <div className="bg-white p-6 md:p-8 rounded-3xl border border-slate-200 shadow-sm flex flex-col lg:flex-row gap-8 lg:gap-12 items-center overflow-hidden">
                <div className="relative w-64 h-64 md:w-80 md:h-80 shrink-0 flex items-center justify-center my-4">
                    <div className="absolute w-full h-full rounded-full border-[3px] border-slate-200 bg-slate-50 flex items-start justify-center pt-4 md:pt-6 shadow-inner transition-all hover:scale-105">
                        <span className="text-xs md:text-sm font-bold text-slate-500">1. النتيجة (السطح)</span>
                    </div>
                    <div className="absolute w-44 h-44 md:w-56 md:h-56 rounded-full border-[3px] border-indigo-200 bg-indigo-50 flex items-start justify-center pt-4 md:pt-6 z-10 shadow-inner transition-all hover:scale-105">
                        <span className="text-xs md:text-sm font-bold text-indigo-500">2. الفعل (النظام)</span>
                    </div>
                    <div className="absolute w-28 h-28 md:w-36 md:h-36 rounded-full border-4 border-emerald-500 bg-emerald-500 flex items-center justify-center z-20 shadow-2xl transition-all hover:scale-110">
                        <span className="text-xl md:text-2xl font-black text-white">3. الهوية</span>
                    </div>
                </div>

                <div className="flex-1 w-full space-y-5 md:space-y-6">
                    <h3 className="font-bold text-slate-800 text-xl md:text-2xl mb-4 border-b pb-3">شلون تبني شخصيتك اليديدة؟</h3>
                    <div className="space-y-2">
                        <label htmlFor="outcome" className="block text-xs md:text-sm font-bold text-slate-500">الطبقة السطحية (شنو تبي؟)</label>
                        <input id="outcome" type="text" placeholder="مثال: أبي أضعف أو أييب علامات زينة" value={identityData.outcome} onChange={(e) => setIdentityData({ ...identityData, outcome: e.target.value })} className="w-full p-3 md:p-4 rounded-xl border border-slate-200 bg-slate-50 outline-none text-sm md:text-lg" />
                    </div>
                    <div className="space-y-2">
                        <label htmlFor="process" className="block text-xs md:text-sm font-bold text-indigo-500">الطبقة اللي بالنص (شنو راح تسوي؟)</label>
                        <input id="process" type="text" placeholder="مثال: أروح النادي أو أحل واجباتي" value={identityData.process} onChange={(e) => setIdentityData({ ...identityData, process: e.target.value })} className="w-full p-3 md:p-4 rounded-xl border border-indigo-200 bg-indigo-50 outline-none text-sm md:text-lg" />
                    </div>
                    <div className="bg-emerald-50 p-4 md:p-5 rounded-2xl border-2 border-emerald-200">
                        <label htmlFor="identity" className="block text-xs md:text-sm font-bold text-emerald-700 mb-2">العمق الحقيقي (منو الشخص اللي يسوي جذي؟)</label>
                        <div className="flex items-center gap-3 md:gap-4">
                            <span className="text-emerald-900 font-black text-lg md:text-2xl bg-emerald-200 px-3 md:px-4 py-1.5 md:py-2 rounded-xl">أنا</span>
                            <input id="identity" type="text" placeholder="شخص رياضي وملتزم" value={identityData.identity} onChange={(e) => setIdentityData({ ...identityData, identity: e.target.value })} className="flex-1 min-w-0 p-2 bg-transparent outline-none font-black text-lg md:text-2xl text-emerald-800 border-b-4 border-emerald-300" />
                        </div>
                    </div>
                </div>
            </div>

            <Hadith
                text="«إِنْ لَمْ تَكُنْ حَلِيماً فَتَحَلَّمْ، فَإِنَّهُ قَلَّ مَنْ تَشَبَّهَ بِقَوْمٍ إِلاَّ أَوْشَكَ أَنْ يَكُونَ مِنْهُمْ.»"
                speaker="قال أمير المؤمنين الإمام علي (عليه السلام)"
                source="(نهج البلاغة، جمع الشريف الرضي، باب الحكم، الحكمة رقم ٢٠٧)"
                noteLabel="المعنى الظاهر:"
            >
                يعني إذا الحلم (طولة البال) مو من طبعك، غصّب نفسك عليه وتصنّعه. لأن قليل اللي يتشبه بناس بتصرفاتهم إلا ويصير منهم مع الوقت؛ فاللي يكرر الفعل يوصل إنه يصير صفة ثابتة فيه.
            </Hadith>

            {identityData.identity ? (
                <div className="bg-slate-900 text-white p-6 md:p-10 rounded-3xl shadow-2xl border border-slate-800 text-center zoom-in-95 relative overflow-hidden">
                    <i className="fa-solid fa-medal text-5xl md:text-6xl mb-6 text-amber-400 drop-shadow-lg" aria-hidden="true"></i>
                    <h4 className="text-2xl md:text-3xl font-black mb-6 md:mb-8 leading-tight">الوصفة السحرية حق تغييرك:</h4>
                    <div className="grid md:grid-cols-2 gap-4 md:gap-6 max-w-3xl mx-auto text-right relative z-10 mb-6 md:mb-8">
                        <div className="bg-slate-800 p-5 md:p-6 rounded-2xl border border-slate-700">
                            <span className="text-emerald-400 font-bold block mb-2 text-base md:text-lg"><i className="fa-solid fa-circle-check" aria-hidden="true"></i> خطوة 1: قرر منو تبي تكون</span>
                            <p className="text-slate-300 font-medium text-sm md:text-base">أنت الحين قررت وقناعتك إنك: <strong className="text-white bg-emerald-500/20 px-2 rounded">"{identityData.identity}"</strong>.</p>
                        </div>
                        <div className="bg-slate-800 p-5 md:p-6 rounded-2xl border border-slate-700">
                            <span className="text-indigo-400 font-bold block mb-2 text-base md:text-lg"><i className="fa-solid fa-bolt" aria-hidden="true"></i> خطوة 2: أثبت هالشي حق نفسك</span>
                            <p className="text-slate-300 font-medium text-sm md:text-base">كل مرة تسوي <strong className="text-white bg-indigo-500/20 px-2 rounded">"{identityData.process || 'شغلك اليومي'}"</strong>، إنت قاعد تأكد حق مخك إنك صج هالشخص!</p>
                        </div>
                    </div>
                    <div className="inline-block bg-emerald-900 border border-emerald-500/40 px-6 md:px-8 py-3 md:py-4 rounded-full text-emerald-100 text-sm md:text-base font-bold shadow-lg mb-8">
                        💡 سر الفخر: لما تبدأ تفتخر بشخصيتك اليديدة، راح تسوي المستحيل عشان تحافظ عليها!
                    </div>
                    <ShareCard theme="emerald" fileName="bitaqat-al-iltizam" title={`أنا ${identityData.identity} 💪`} subtitle="بطاقة التزامي من أكاديمية العادات"
                        lines={[
                            { label: 'هدفي (اللي أحلم فيه)', value: identityData.outcome || goal },
                            { label: 'نظامي اليومي', value: identityData.process || system },
                            { label: 'هويتي اليديدة', value: `أنا ${identityData.identity}` },
                            { label: 'قاعدتي', value: 'كل مرة أسوي نظامي، أثبت لنفسي إني صج هالشخص' },
                        ]} />
                </div>
            ) : (
                <div className="bg-white border-2 border-dashed border-emerald-300 p-5 rounded-2xl text-center text-emerald-800 font-bold text-sm md:text-base">
                    ✍️ اكتب منو تبي تصير بخانة "أنا" فوق، وبتطلع لك وصفتك السحرية للتغيير.
                </div>
            )}

            <Bridge color="purple" title="🔗 الربط مع المفهوم الأخير:">الحين إنت ضبطت نظامك وشخصيتك، بس مرات مخك "يلعب عليك" ويردك حق عاداتك القديمة المريحة! شلون مخك يتبرمج؟ خل نكتشف طريقة "تهكير المخ" بالمفهوم الأخير.</Bridge>
        </div>
    );

    const loopSteps = [
        { id: 1, label: 'الإشارة', icon: 'fa-eye', on: 'bg-indigo-50 border-indigo-500 text-indigo-700', head: 'text-indigo-400', strong: 'text-indigo-300',
          desc: 'هذي شرارة البداية. شي تشوفه أو تسمعه يعطي إنذار حق مخك إن في وناسة قريبة.',
          real: <>أنت قاعد تدرس ولايعة جبدك، وفجأة تلفونك يمك تشب شاشته وتسمع <strong className="text-indigo-300">رنة نوتيفكيشن!</strong></> },
        { id: 2, label: 'التوق', icon: 'fa-heart', on: 'bg-pink-50 border-pink-500 text-pink-700', head: 'text-pink-400',
          desc: 'أنت ما تبي التلفون نفسه، أنت تبي الشعور اللي بيعطيك إياه! هرمون الدوبامين يبدا يضرب.',
          real: <>فيك فضول مو طبيعي، منو دزلي؟ أبي <strong className="text-pink-300">أنحاش من ضيقة خلق الشغل وأستانس شوي!</strong></> },
        { id: 3, label: 'الاستجابة', icon: 'fa-bolt', on: 'bg-amber-50 border-amber-500 text-amber-700', head: 'text-amber-400',
          desc: 'الفعل اللي تسويه عشان ترضي رغبتك. ولأن التلفون قريب حيل، راح تسويها بسهولة.',
          real: <>بما إن التلفون يمك (حركة سهلة)، تمد إيدك وتاخذه، و<strong className="text-amber-300">تبطل تيك توك أو سناب شات</strong>.</> },
        { id: 4, label: 'المكافأة', icon: 'fa-gift', on: 'bg-emerald-50 border-emerald-500 text-emerald-700', head: 'text-emerald-400',
          desc: 'المكافأة تحل مشكلتك (الملل) وتخلي مخك يكيّف! وهني مخك يسجل إن هالفعل حيل زين.',
          real: <>تشوف فيديو يضحك وترتاح. مخك يسجل: <strong className="text-emerald-300">"ممتاز! المرة الياية إذا حاشتنا ضيقة خلق، الحل السحري نفتح التلفون!"</strong>. وصارت عادة سيئة!</> },
    ];
    const current = loopSteps[loopStep - 1];

    const renderModule6 = () => (
        <div className="animate-in space-y-6 md:space-y-8">
            <div className="bg-slate-900 text-white p-6 md:p-8 rounded-3xl shadow-xl relative overflow-hidden border border-slate-800">
                <div className="absolute top-0 right-0 w-64 h-64 bg-purple-600 rounded-full mix-blend-screen filter blur-[90px] opacity-30"></div>
                <h2 className="text-2xl md:text-3xl font-black mb-4 flex items-center gap-3 relative z-10">
                    <i className="fa-solid fa-repeat text-purple-400" aria-hidden="true"></i> شلون ينقص علينا؟ (برمجة المخ)
                </h2>
                <p className="text-slate-300 text-base md:text-lg leading-relaxed relative z-10 font-medium">
                    تخيل إن مخك نفس نظام التلفون، يدور أي طريقة عشان يوفر بطارية. عشان شذي يبرمج أفعالك على شكل <strong className="text-white bg-purple-500/30 px-2 py-0.5 rounded">"دورة من 4 خطوات"</strong>.
                    شركات السوشيال ميديا عارفين هالسر عدل ويطبقونه عليك عشان تصير مدمن برامجهم!
                </p>
            </div>

            <div className="bg-white p-6 md:p-8 rounded-3xl border border-slate-200 shadow-sm text-center">
                <h3 className="font-bold text-slate-800 text-xl md:text-2xl mb-3">الدورة الرباعية لبرمجة الدماغ 🧠</h3>
                <p className="text-slate-500 mb-8 md:mb-10 font-medium text-sm md:text-lg">طق على الخطوات بالترتيب خل نكتشف مع بعض شالسالفة وشلون يصيدونك وأنت قاعد بمكانك!</p>

                <div className="grid grid-cols-2 md:flex md:flex-wrap justify-center gap-4 md:gap-6 mb-8 md:mb-10">
                    {loopSteps.map((s) => {
                        const reached = s.id <= loopMax;
                        const isNext = s.id === loopMax + 1;
                        const isCurrent = s.id === loopStep;
                        return (
                            <button
                                key={s.id}
                                onClick={() => openLoopStep(s.id)}
                                disabled={!reached && !isNext}
                                aria-pressed={isCurrent}
                                className={`p-4 md:w-36 md:h-40 rounded-3xl flex flex-col items-center justify-center gap-2 md:gap-3 border-2 transition-all relative
                                    ${reached ? s.on : isNext ? 'bg-white border-dashed border-slate-400 text-slate-600 hover:border-slate-600' : 'bg-slate-50 border-slate-200 text-slate-300 cursor-not-allowed'}
                                    ${isCurrent ? 'shadow-lg scale-105 ring-4 ring-offset-2 ring-slate-200' : reached ? 'opacity-80 hover:opacity-100' : ''}`}
                            >
                                {isNext && <span className="absolute -top-2 left-1/2 -translate-x-1/2 bg-slate-800 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">التالي</span>}
                                <i className={`fa-solid ${s.icon} text-3xl md:text-4xl`} aria-hidden="true"></i>
                                <span className="font-black text-sm md:text-lg">{s.id}. {s.label}</span>
                            </button>
                        );
                    })}
                </div>

                <div className="bg-slate-900 p-6 md:p-10 rounded-3xl border border-slate-800 min-h-[250px] flex items-center justify-center text-right shadow-2xl relative overflow-hidden">
                    <i className="fa-solid fa-mobile-screen absolute top-4 left-4 text-8xl md:text-9xl text-slate-800 opacity-50" aria-hidden="true"></i>
                    <div className="relative z-10 w-full max-w-3xl mx-auto space-y-4 animate-in" key={loopStep}>
                        <h4 className={`text-2xl md:text-3xl font-black ${current.head}`}><i className={`fa-solid ${current.icon}`} aria-hidden="true"></i> خطوة {current.id}: {current.label}</h4>
                        <p className="text-slate-300 text-base md:text-xl font-medium">{current.desc}</p>
                        <div className="bg-slate-800 p-4 md:p-5 rounded-2xl border border-slate-700">
                            <span className="text-amber-400 font-bold block mb-2 text-sm md:text-lg">🎮 شاللي يصير صج:</span>
                            <p className="text-slate-200 text-sm md:text-lg">{current.real}</p>
                        </div>
                        <div className="flex gap-3 pt-2">
                            {loopStep > 1 && <button onClick={() => openLoopStep(loopStep - 1)} className="text-slate-300 bg-slate-800 border border-slate-700 px-4 py-2 rounded-xl font-bold text-sm hover:bg-slate-700"><i className="fa-solid fa-arrow-right" aria-hidden="true"></i> الخطوة اللي قبل</button>}
                            {loopStep < 4 && <button onClick={() => openLoopStep(loopStep + 1)} className="text-slate-900 bg-white px-4 py-2 rounded-xl font-bold text-sm hover:bg-slate-200">الخطوة الياية <i className="fa-solid fa-arrow-left" aria-hidden="true"></i></button>}
                        </div>
                    </div>
                </div>

                {loopMax === 4 && (
                    <div className="mt-8 md:mt-10 bg-gradient-to-r from-indigo-600 via-purple-600 to-indigo-700 text-white p-6 md:p-10 rounded-3xl animate-in shadow-2xl relative overflow-hidden">
                        <h3 className="font-black text-xl md:text-3xl mb-4">شلون نكسر هالنظام ونفوز؟ ⚔️</h3>
                        <p className="text-indigo-100 text-sm md:text-xl leading-relaxed mb-6 font-medium">
                            بما إنك عرفت الحين شلون مخك يتبرمج.. الكاتب ياب لنا <strong className="text-white">"4 قوانين"</strong> تخليك تخترق هالدورة وتتحكم فيها:
                            يا إنك تبني عادات قوية، أو تدمر عاداتك السيئة وتفتك منها!
                        </p>
                        <div className="inline-flex items-center gap-2 bg-white text-purple-900 px-6 py-3 md:px-8 md:py-4 rounded-full font-black shadow-xl text-sm md:text-lg">
                            جاوب الاختبار القصير، وبعدها ندش القانون الأول! 🔥
                        </div>
                    </div>
                )}

                <div className="mt-10 space-y-6">
                    <Hadith
                        text="«العادة عدوّ متملك.»"
                        speaker="عن الإمام علي (عليه السلام)"
                        source="(تصنيف غرر الحكم ودرر الكلم، ح٧٤٧٨)"
                        noteLabel="📖 من الشروح: آية الله السيد هادي المدرسي"
                    >
                        في مقالته "تدرّب على التحكّم بعاداتك": "العادات لها سيطرة كبيرة علينا وان لم نشعر بها... وهي حينما تكون شرّاً فهي كما قال (عليه السلام): 'عدو متملّك'."
                    </Hadith>

                    <Hadith
                        text="«العادات قاهرات، من اعتاد شيئاً في سرّه وخلواته، فضحه في علانيته وعند الملأ.»"
                        speaker="عن الإمام الحسن (عليه السلام)"
                        source="(تنبيه الخواطر ونزهة النواظر، ج٢ ص١١٣)"
                        noteLabel="المعنى الظاهر:"
                    >
                        يعني العادات أقوى من صاحبها وتغلبه. اللي يتعود على شي وهو بروحه وبعيد عن العيون، هالعادة بتطلع منه غصبن عليه قدام الناس، لأن اللي يثبت فيك بالسر لازم يبين يوم من الأيام.
                    </Hadith>
                </div>
            </div>
        </div>
    );

    return (
        <LessonShell
            page="index"
            badge="الأساسيات"
            stepWord="مفهوم"
            modules={modules}
            render={(id) => [null, renderModule1, renderModule2, renderModule3, renderModule4, renderModule5, renderModule6][id]()}
            quiz={QUIZ}
            next={{ href: 'first-law.html', label: 'القانون الأول' }}
            finishTitle="الأساسيات"
        />
    );
};

createRoot(document.getElementById('root')).render(<App />);
