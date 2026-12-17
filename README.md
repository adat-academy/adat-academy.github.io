# أكاديمية العادات — الكود المصدري

هذا فرع `source`: الكود اللي تعدل عليه. الموقع المنشور (https://adat-academy.github.io) هو فرع `main`، وفيه الملفات النهائية بس. **لا تعدل على `main` بإيدك.**

## التجهيز (مرة وحدة)

تحتاج **Node.js 18 أو أحدث** و**Python 3.9 أو أحدث**.

```bash
git clone -b source https://github.com/adat-academy/adat-academy.github.io adat-src
cd adat-src
npm ci
```

## شلون تعدل

| تبي تعدل… | الملف |
|---|---|
| درس (المقدمة، القوانين، التكتيكات، الملخص) | `src/pages/<الصفحة>.jsx` |
| أسئلة الاختبار وشرح الأجوبة الغلط | `src/pages/quiz-<الصفحة>.js` (كل سؤال: `step` = رقم الخطوة اللي فيها الجواب، `why` = ليش كل خيار غلط) |
| صفحة عاداتي (العادات، المحاسبة، أتركها، ٣٠ يوم، المراجعة) | `src/pages/my-habits.jsx` |
| برنامج الـ ٣٠ يوم | `src/pages/program30.js` |
| خطوات «اقلب القانون» | `src/invert.jsx` |
| هيكل الدرس، الاختبار، شاشة المبروك، بطاقة المشاركة | `src/shared.jsx` |
| المزامنة والتشفير | `src/cloud.js` |
| صفحة المراجع والخصوصية | `src/pages/about.jsx` |
| صفحة الإحصائيات (الأدمن) | `src/pages/admin.jsx` |
| القائمة العلوية، العناوين، وصف الصفحات، الحماية (CSP) | `build.py` |
| الأيقونات وصورة المشاركة | `src/static/` |

## البناء والتجربة

```bash
python3 build.py            # يبني كل الصفحات في dist/
python3 build.py my-habits  # يبني صفحة وحدة بس (أسرع)
cd dist && python3 -m http.server 8000   # افتح http://localhost:8000
```

## النشر

```bash
python3 build.py
git clone https://github.com/adat-academy/adat-academy.github.io ../adat-live   # مرة وحدة
cp dist/* ../adat-live/
cd ../adat-live && git add -A && git commit -m "وصف التعديل" && git push
```

بعد دقيقة تقريباً يتحدث الموقع. **ارفع الكود المصدري بعد** (`git push` من مجلد `adat-src`) عشان ما يضيع تعديلك.

## قواعد مهمة

- **الأحاديث:** لا تضيف حديث بدون ما تتأكد من نصه ومصدره (الكتاب، الجزء، الصفحة أو رقم الحديث). صفحة المراجع تشرح المنهج.
- **قاعدة البيانات (Supabase):** الجداول مقفلة، والموقع يكلمها بس عن طريق الدوال: `log_visit`, `sync_save`, `sync_load`, `sync_delete`, `admin_stats`. ملفات `supabase.sql` و`supabase2.sql` فيها كل الإعداد. المفتاح اللي بالكود (`sb_publishable_…`) عام وعادي يكون ظاهر. **لا تحط أي مفتاح سري (`sb_secret_…`) بالكود أبداً.**
- **التشفير:** بيانات المزامنة تتشفر بالجهاز (AES-GCM) بمفتاح مشتق من كود المستخدم. لا تغير `lookupId` أو `cryptoKey` في `src/cloud.js`، لأن أي تغيير يخلي كل البيانات المحفوظة ما تنقرا.
- **الحماية (CSP):** `build.py` يحسب بصمة كل سكربت تلقائي. لا تضيف سكربت من موقع خارجي إلا إذا أضفته للسياسة.
- `tools/legacy/`: سكربتات استخدمناها مرة وحدة لتحويل الموقع القديم. ما تحتاجها.
