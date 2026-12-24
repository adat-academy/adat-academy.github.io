import React from 'react';
import { createRoot } from 'react-dom/client';

const G = 'تصنيف غرر الحكم ودرر الكلم';
const SOURCES = [
    { where: 'المقدمة', items: [
        ['أحبّ الأعمال إلى الله عزّ وجلّ ما داوم عليه العبد وإن قلّ', 'الإمام الباقر (ع)', 'الكافي للكليني، ج٢، باب استواء العمل والمداومة عليه'],
        ['قليلٌ تدوم عليه أرجى من كثيرٍ مملولٍ منه', 'الإمام علي (ع)', 'نهج البلاغة، الحكمة ٢٧٨'],
        ['من استوى يوماه فهو مغبون...', 'الإمام الصادق (ع)', 'معاني الأخبار للصدوق، باب معنى المغبون'],
        ['العادة طبعٌ ثانٍ', 'الإمام علي (ع)', `${G}، ح٧٤٧٧`],
        ['إن لم تكن حليماً فتحلّم...', 'الإمام علي (ع)', 'نهج البلاغة، الحكمة ٢٠٧'],
        ['العادة عدوّ متملّك', 'الإمام علي (ع)', `${G}، ح٧٤٧٨`],
        ['العادات قاهرات...', 'الإمام الحسن (ع)', 'تنبيه الخواطر ونزهة النواظر، ج٢ ص١١٣'],
    ] },
    { where: 'القانون الأول', items: [
        ['عوّد نفسك حسن النيّة وجميل المقصد...', 'الإمام علي (ع)', `${G}، ح١٦٠٢`],
        ['للعادة على كل إنسان سلطان', 'الإمام علي (ع)', `${G}، ح٧٤٨٤`],
    ] },
    { where: 'القانون الثاني', items: [
        ['عادة الكرام الجود / عادة الكرام حسن الصنيعة / سنّة الكرام الوفاء بالعهود', 'الإمام علي (ع)', `${G}، ح٨٤٩٧ وح٨٧٥١ وح٥٢٨٣`],
        ['شرف المؤمن صلاته بالليل...', 'الإمام الصادق (ع)', 'الكافي، ج٣، ص٤٨٨، ح٩'],
    ] },
    { where: 'القانون الثالث', items: [
        ['ذلّلوا أنفسكم بترك العادات...', 'الإمام علي (ع)', `${G}، ح٤٧٩٧`],
    ] },
    { where: 'القانون الرابع', items: [
        ['وعوّد نفسك التصبّر على المكروه...', 'الإمام علي (ع) لابنه الحسن (ع)', 'نهج البلاغة، الكتاب ٣١'],
        ['عوّد نفسك السماح وتجنّب الإلحاح يلزمك الصلاح', 'الإمام علي (ع)', `${G}، ح١٠١٨٤`],
        ['أصعب السياسات نقل العادات', 'الإمام علي (ع)', `${G}، ح٧٤٧٩`],
    ] },
    { where: 'التكتيكات المتقدمة', items: [
        ['الفضيلة غلبة العادة / أفضل العبادة غلبة العادة', 'الإمام علي (ع)', `${G}، ح٧٤٧٦ وح٣٩٤٧`],
        ['غالبوا أنفسكم على ترك العادات تغلبوها...', 'الإمام علي (ع)', `${G}، ح٤٩٣٤`],
    ] },
    { where: 'الملخص (أقوال أهل البيت عليهم السلام)', items: [
        ['تخيّر لنفسك من كل خلق أحسنه فإن الخير عادة... فإن الشرّ لجاجة', 'الإمام علي (ع)', `${G}، ح٥٣٥٢ وح٤٩١٢`],
        ['عوّد نفسك فعل المكارم...', 'الإمام علي (ع)', `${G}، ح٤٦١٨`],
        ['خير الحلم التحلّم', 'الإمام علي (ع)', `${G}، ح٦٤٣٤`],
        ['عوّد لسانك لين الكلام وبذل السلام...', 'الإمام علي (ع)', `${G}، ح٩٩٤٦`],
        ['عوّد أذنك حسن الاستماع...', 'الإمام علي (ع)', `${G}، ح٤٢١١`],
        ['عوّد لسانك حسن الكلام تأمن الملام', 'الإمام علي (ع)', `${G}، ح٤٠٥٥`],
        ['بغلبة العادات الوصول إلى أشرف المقامات', 'الإمام علي (ع)', `${G}، ح٧٤٨١`],
        ['غيّروا العادات تسهل عليكم الطاعات', 'الإمام علي (ع)', `${G}، ح٧٤٨٢`],
        ['...ولكني أكره أن أعوّد نفسي ما لم أعوّدها', 'رواية حبّة العرني عن الإمام علي (ع)', 'المحاسن للبرقي، ج٢ ص٤٠٩'],
    ] },
];

const Block = ({ icon, title, children }) => (
    <section className="bg-white p-6 md:p-8 rounded-3xl border border-slate-200 shadow-sm">
        <h2 className="text-xl md:text-2xl font-black text-slate-800 mb-4 flex items-center gap-2"><i className={`fa-solid ${icon} text-indigo-500`} aria-hidden="true"></i> {title}</h2>
        <div className="text-slate-600 font-medium leading-relaxed space-y-3 text-base md:text-lg">{children}</div>
    </section>
);

const App = () => (
    <div className="max-w-4xl mx-auto p-4 md:p-8 space-y-6 md:space-y-8 pb-20">
        <header className="bg-gradient-to-br from-slate-900 to-indigo-900 text-white p-6 md:p-10 rounded-[2rem] shadow-xl">
            <h1 className="text-3xl md:text-5xl font-black mb-3">عن الموقع والمراجع</h1>
            <p className="text-indigo-100 text-base md:text-lg font-medium">شنو هالموقع، ومن وين جبنا المعلومات، وشلون نتعامل مع بياناتك.</p>
        </header>

        <section className="bg-white p-6 md:p-8 rounded-3xl border border-slate-200 shadow-sm border-r-4" style={{ borderRightColor: '#8B5CF6' }}>
            <h2 className="text-xl md:text-2xl font-black text-slate-800 mb-4">ليش سويت الموقع؟</h2>
            <p className="text-slate-700 font-bold leading-loose text-lg md:text-xl">هالموقع صار لأني جربت أبني عادات أكثر من مرة وفشلت، لين قريت العادات الذرية وفهمت إن المشكلة بالطريقة. حبيت أسوي شي بلهجتنا ويربط الفكرة بكلام أهل البيت عليهم السلام، يكون سهل ومجاني لأي أحد.</p>
        </section>

        <Block icon="fa-circle-info" title="عن أكاديمية العادات">
            <p>دورة تفاعلية مجانية باللهجة الكويتية، مبنية على أفكار كتاب <strong>"العادات الذرية" (Atomic Habits)</strong> للكاتب <strong>جيمس كلير</strong> (صدر سنة ٢٠١٨)، ومربوطة بأقوال أهل البيت (عليهم السلام) عن العادة وتهذيب النفس.</p>
            <p>الدورة: المقدمة (الأساسيات)، والقوانين الأربعة لبناء العادات وقلبها لكسر العادات الشينة، والتكتيكات المتقدمة، وملخص مع محركات تطبيق، وصفحة "عاداتي" للمتابعة اليومية.</p>
        </Block>

        <Block icon="fa-triangle-exclamation" title="تنبيه مهم">
            <p>الموقع مبادرة تعليمية مستقلة، <strong>مو تابع لجيمس كلير ولا لناشر الكتاب</strong>. أفكار الكتاب معروضة بتصرف وتبسيط وبأمثلة من واقعنا، والاقتباسات مترجمة. ننصحك تقرأ الكتاب الأصلي.</p>
        </Block>

        <Block icon="fa-scale-balanced" title="منهجنا بالأحاديث">
            <p>نصوص أحاديث "غرر الحكم" طابقناها مع كتاب <strong>"{G}"</strong> (تحقيق مصطفى درايتي، مكتب الإعلام الإسلامي)، والأرقام المذكورة (ح) هي أرقام الأحاديث فيه.</p>
            <p>الشروح المنسوبة لعلماء وباحثين منقولة من كتبهم ومقالاتهم بأسمائهم. أما فقرات <strong>"المعنى الظاهر"</strong> فهي تبسيط من الموقع باللهجة الكويتية عشان يوصل المعنى، مو تفسير معتمد.</p>
            <p>إذا لقيت أي غلط في نص أو مصدر، بلّغ صاحب الموقع عشان ينصلح.</p>
        </Block>

        <section className="bg-white p-6 md:p-8 rounded-3xl border border-slate-200 shadow-sm">
            <h2 className="text-xl md:text-2xl font-black text-slate-800 mb-5 flex items-center gap-2"><i className="fa-solid fa-book-quran text-indigo-500" aria-hidden="true"></i> مصادر الأحاديث بالموقع</h2>
            <div className="space-y-6">
                {SOURCES.map((g) => (
                    <div key={g.where}>
                        <h3 className="font-black text-indigo-700 mb-3">{g.where}</h3>
                        <ul className="space-y-2">
                            {g.items.map(([t, who, src]) => (
                                <li key={t} className="bg-slate-50 border border-slate-200 rounded-2xl p-4">
                                    <p style={{ fontFamily: "'Amiri', serif" }} className="text-lg text-slate-800 mb-1">«{t}»</p>
                                    <p className="text-sm font-bold text-slate-500">{who} — {src}</p>
                                </li>
                            ))}
                        </ul>
                    </div>
                ))}
            </div>
        </section>

        <Block icon="fa-book" title="الكتاب">
            <p>James Clear, <em>Atomic Habits: An Easy &amp; Proven Way to Build Good Habits &amp; Break Bad Ones</em>, Avery (Penguin Random House), 2018.</p>
        </Block>

        <Block icon="fa-user-lock" title="خصوصيتك">
            <p>كل اللي تكتبه بالموقع (خططك، عاداتك، محاسبتك، نتايج اختباراتك) <strong>ينحفظ على جهازك</strong>.</p>
            <p><strong>حفظ عاداتك بكود (اختياري):</strong> إذا ضغطت «احفظ عاداتي» من صفحة <a href="my-habits.html#tab=plan" className="text-indigo-600 underline whitespace-nowrap">عاداتي <i className="fa-solid fa-chevron-left text-[10px]" aria-hidden="true"></i></a>، تنحفظ نسخة من بياناتك أونلاين، <strong>مشفّرة على جهازك قبل ما تطلع</strong> بكود سري عندك بس. الكود نفسه ما يوصلنا، فحتى إحنا ما نقدر نقرا عاداتك ولا محاسبتك. ما نطلب إيميل ولا اسم. وإذا ضيعت الكود، ما نقدر نرجع البيانات، فاحفظه بمكان آمن.</p>
            <p><strong>عدد الزيارات:</strong> نحسب الزيارات بشكل مجهول عشان نعرف كم شخص يستفيد من الموقع. كل جهاز ياخذ رقم عشوائي، ونسجل بس الصفحة ووقت الزيارة. ما نجمع اسمك ولا موقعك ولا أي شي تكتبه. وعشان نمنع العبث بالموقع، نستخدم بصمة مشفّرة من عنوان الإنترنت (IP) ما تنقلب لعنوانك، وتنمسح بعد يومين.</p>
            <p><strong>رسائل الاقتراحات:</strong> إذا أرسلت لنا ملاحظة من زر «عندك اقتراح»، توصلنا عن طريق خدمة Formspree: رسالتك، واسم الصفحة، وإيميلك إذا كتبته. الخدمة تشوف عنوان الإنترنت (IP) مثل أي موقع، فلا تكتب بالرسالة شي خاص ما تبيه يوصلنا.</p>
            <p>إذا مسحت بيانات المتصفح وما كنت حافظ عاداتك بكود، بتروح بياناتك، فخذ نسخة احتياطية من صفحة <a href="my-habits.html#tab=plan" className="text-indigo-600 underline whitespace-nowrap">عاداتي <i className="fa-solid fa-chevron-left text-[10px]" aria-hidden="true"></i></a>.</p>
        </Block>
    </div>
);

createRoot(document.getElementById('root')).render(<App />);
