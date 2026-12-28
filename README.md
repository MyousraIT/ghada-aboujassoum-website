# موقع غادة أبو جسوم: النسخة ثلاثية الأبعاد (الأقواس)

## الرفع
ارفعي محتويات مجلد `site` إلى `public_html`، أو اسحبيه إلى Netlify أو Cloudflare Pages.

## التعديل
من داخل `source`: `npm install` ثم `node build.mjs https://your-domain.com`، وارفعي محتويات `dist`.
- الألوان: `src/colors.js` (ألوان الأقواس والخلفيات)
- ورشة قادمة أو آراء: `content/workshops.mjs`
- الورش والمقالات: `content/site.mjs`
- نصوص الصفحات: `build.mjs`
- المشهد الثلاثي الأبعاد: `src/scene.js`
