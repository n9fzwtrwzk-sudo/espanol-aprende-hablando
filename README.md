# Español — Aprende Hablando

## محتويات المشروع
- `index.html`: واجهة التطبيق، مناسبة للهاتف.
- `server.mjs`: خادم صغير يتصل بـ OpenAI ويحافظ على سرية مفتاح API.
- `.env.example`: مثال لإعدادات البيئة.

## التشغيل
1. ثبّت Node.js 20 أو أحدث.
2. افتح Terminal داخل مجلد المشروع.
3. عيّن مفتاح API كمتغير بيئة في السيرفر، ولا تضعه داخل `index.html`:
   - macOS/Linux: `export OPENAI_API_KEY="مفتاحك"`
   - Windows PowerShell: `$env:OPENAI_API_KEY="مفتاحك"`
4. شغّل: `npm start`
5. افتح `http://localhost:3000`.

## النشر على الإنترنت
ارفع الملفات إلى استضافة تدعم Node.js (مثل Render أو Railway أو VPS)، وأضف `OPENAI_API_KEY` في Environment Variables من لوحة الاستضافة. لا ترفع المفتاح إلى GitHub ولا ترسله في المحادثة.

## ملاحظات
- استعمال OpenAI API يحتاج مفتاح API وفوترة/رصيد API منفصل عن اشتراك ChatGPT.
- زر الميكروفون يعتمد على دعم المتصفح لـ Web Speech Recognition. إذا لم يكن مدعوماً في Safari عندك، استعمل الكتابة؛ النطق الصوتي للجواب مدعوم بشكل منفصل حسب أصوات الجهاز.
