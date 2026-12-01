# Mohammed SHEIN Deals

مشروع أولي عملي لموقع عربي لإدارة حملات وروابط خصم SHEIN، مبني ليُنشر مجاناً على Cloudflare Pages مع قاعدة بيانات D1.

## محتويات المشروع
- واجهة عربية RTL تعرض الحملات النشطة.
- لوحة إدارة محمية بتسجيل دخول.
- إضافة وتعديل وحذف الحملات.
- لكل حملة رابط تطبيق ورابط ويب.
- رابط تتبع للنقرات مع تسجيل المصدر والجهاز والتوقيت.
- إحصائيات إجمالية لكل حملة.
- قاعدة بيانات D1 عبر Migration جاهز.

## قبل النشر
1. ارفع كل محتويات هذا المجلد إلى جذر مستودع GitHub `mohammed-shein-deals`.
2. في Cloudflare Pages أنشئ مشروعاً واربطه بالمستودع.
3. إعدادات البناء:
   - Framework preset: None
   - Build command: اتركه فارغاً
   - Build output directory: `public`
4. من إعدادات Pages > Functions > D1 database bindings أضف:
   - Variable name: `DB`
   - D1 database: `mohammed-shein-deals-db`
5. من Settings > Variables and Secrets أضف:
   - `ADMIN_PASSWORD` = كلمة مرور قوية تختارها أنت
   - `SESSION_SECRET` = قيمة طويلة عشوائية لا تقل عن 32 حرفاً
6. نفّذ ملف `migrations/0001_init.sql` على قاعدة D1 من Cloudflare D1 Console أو عبر Wrangler:
   `npx wrangler d1 migrations apply mohammed-shein-deals-db --remote`
7. أعد نشر Pages بعد إضافة الإعدادات.

## ملاحظات مهمة
- لا تضع كلمة مرور الإدارة أو SESSION_SECRET داخل ملفات GitHub.
- غيّر كلمة المرور الافتراضية؟ لا توجد كلمة مرور افتراضية؛ يجب ضبط `ADMIN_PASSWORD` كـ Secret.
- لوحة الإدارة على `/admin.html`.
- واجهة الموقع على `/`.
- هذا إصدار تأسيسي. لا يحتوي على تكامل رسمي مع SHEIN أو تأكيد تلقائي للمبيعات/العمولات؛ الإحصائيات الحالية تقيس النقرات فقط.
- لا تضع بيانات دخول SHEIN أو بيانات شخصية للزبائن داخل هذا المشروع.

## اختبار محلي
يتطلب Node.js وWrangler:
`npm install`
`npm run dev`
ثم افتح العنوان الذي يظهر في الطرفية.
