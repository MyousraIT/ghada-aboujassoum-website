/* node build.mjs [https://الدومين] */
import { mkdirSync, writeFileSync, cpSync, rmSync, readFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { build } from 'esbuild';
import { site as S, wa, programs, faq, articles, patterns } from './content/site.mjs';
import { upcoming, past, reviews, stories } from './content/workshops.mjs';
import { PALE } from './src/colors.js';
const DOMAIN = (process.argv[2] || '').replace(/\/$/, ''), OUT = 'dist';
rmSync(OUT, { recursive: true, force: true }); for (const d of ['articles', 'workshops']) mkdirSync(`${OUT}/${d}`, { recursive: true }); cpSync('public', OUT, { recursive: true });
await build({ entryPoints: ['src/main.js', 'src/style.css'], outdir: OUT + '/assets', minify: true, bundle: true, format: 'iife', target: 'es2020', external: ['*.woff2'], charset: 'utf8' });
await build({ entryPoints: ['src/scene.js'], outfile: OUT + '/assets/scene.js', minify: true, bundle: true, format: 'iife', globalName: 'Ghada', target: 'es2020', legalComments: 'none' });
const V = createHash('md5').update(['style.css', 'main.js', 'scene.js'].map((f) => readFileSync(`${OUT}/assets/${f}`)).join('')).digest('hex').slice(0, 6);
const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const ext = (u, t, c = '', x = '') => `<a${c && ` class="${c}"`}${x && ' ' + x} href="${esc(u)}" target="_blank" rel="noopener">${t}</a>`;
const hi = 'السلام عليكم أستاذة غادة. ', P = (id) => programs.find((p) => p.id === id), num = (id) => programs.findIndex((p) => p.id === id);
const NAV = [['programs.html', 'الورش'], ['book.html', 'الاستشارات'], ['articles.html', 'المقالات'], ['about.html', 'عن غادة']];
const pages = [], abs = (p) => (DOMAIN ? DOMAIN + '/' : '') + (p === 'index.html' ? '' : p), PID = DOMAIN + '/#ghada';
const person = { '@type': 'Person', '@id': PID, name: S.name, alternateName: ['غادة أبوجسوم', 'Ghada Aboujassom'], jobTitle: S.role, knowsAbout: ['التربية', 'العلاقات الأسرية', 'الأنماط الفطرية', 'المهارات الحياتية'], telephone: '+974 55546252', email: S.email, areaServed: { '@type': 'Country', name: 'قطر' }, sameAs: [S.instagram, S.tiktok], ...(DOMAIN && { url: DOMAIN + '/' }) };
const crumbs = (...l) => ({ '@type': 'BreadcrumbList', itemListElement: [['الرئيسية', 'index.html'], ...l].map(([n, p], i) => ({ '@type': 'ListItem', position: i + 1, name: n, ...(DOMAIN && { item: abs(p) }) })) });

/* المواعيد */
const day = (d) => new Intl.DateTimeFormat('ar-QA-u-nu-latn-ca-gregory', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }).format(new Date(d + 'T00:00:00Z'));
const clock = (t) => { const [h, m] = t.split(':').map(Number); return `${h % 12 || 12}${m ? ':' + String(m).padStart(2, '0') : ''} ${h < 12 ? 'صباحًا' : 'مساءً'}`; };
const today = new Date().toISOString().slice(0, 10), next = upcoming.filter((u) => u.date >= today).sort((a, b) => a.date.localeCompare(b.date));
const eventLd = (u) => ({ '@type': 'EducationEvent', name: `ورشة ${P(u.id).t}`, description: P(u.id).d, startDate: `${u.date}T${u.start}:00+03:00`, endDate: `${u.date}T${u.end}:00+03:00`, inLanguage: 'ar', eventStatus: 'https://schema.org/EventScheduled', eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode', location: { '@type': 'Place', name: u.place, address: { '@type': 'PostalAddress', addressCountry: 'QA' } }, performer: { '@id': PID }, organizer: { '@type': 'Person', name: S.name } });
const ask = (p) => { const u = next.find((x) => x.id === p.id); return u ? `أرغب في التسجيل في ورشة «${p.t}» يوم ${day(u.date)}.` : `أرغب في معرفة موعد ورشة «${p.t}» القادم وحجز مقعد.`; };

const formBox = (title, sub, opts, sel, legend, cta, pre = '') => `<div class="panel" data-goal><h2>${title}</h2>${sub && `<p class="lead">${sub}</p>`}${pre}<form style="display:grid;gap:28px">${opts.length > 1 ? `<fieldset><legend>${legend}</legend><div class="pills">${opts.map(([id, t, m]) => `<label><input type="radio" name="topic" id="t-${id}" value="${m}"${id === sel ? ' checked' : ''}><span>${t}</span></label>`).join('')}</div></fieldset>` : `<input type="hidden" name="topic" value="${opts[0][2]}">`}
<label class="name">الاسم (اختياري)<input name="name" autocomplete="name"></label><p class="msg"><b>رسالتك:</b> <span data-msg aria-live="polite">${hi + opts.find((o) => o[0] === sel)[2]}</span></p>
<div class="acts">${ext(wa(hi + opts.find((o) => o[0] === sel)[2]), cta, 'btn', 'data-send')}<span>أو على <bdi dir="ltr">${S.phoneShow}</bdi></span></div></form></div>`;
const register = (sel, bg = '#FFFFFF') => { const mine = sel ? next.filter((u) => u.id === sel) : next, first = sel || mine[0]?.id || programs[0].id;
  return `<section class="join" id="register" data-s="form" data-bg="${bg}">${formBox(mine.length ? 'الموعد القادم' : sel ? 'سجّل قبل إعلان الموعد' : 'احجز مكانك في الورشة القادمة', mine.length ? '' : `الموعد يُعلن قريبًا. ${sel ? 'أرسل' : 'اختر ورشتك وأرسل'} اسمك الآن، ويصلك الموعد والمكان والرسوم قبل النشر.`, (sel ? [P(sel)] : programs).map((p) => [p.id, p.t, ask(p)]), first, 'الورشة', 'سجّل عبر واتساب', mine.map((u) => `<div class="tick" data-until="${u.date}"><b>${P(u.id).t}</b><p>${day(u.date)}، من ${clock(u.start)} إلى ${clock(u.end)}</p><p>${[u.place, u.fee && `الرسوم: ${u.fee}`, u.seats].filter(Boolean).join('. ')}</p></div>`).join(''))}</section>`; };
const arrow = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
const cards = (l, H = 'h3') => `<ul>${l.map((a, i) => `<li><a href="{r}articles/${a.id}.html" style="--c:${PALE[i % 6]}"><${H} style="font-size:clamp(24px,2.3vw,34px);line-height:1.3">${a.t}</${H}><p>${a.d}</p></a></li>`).join('')}</ul>`;
const follow = (bg = '#F2E0DB') => `<section class="follow" id="follow" data-s="orbit" data-bg="${bg}"><h2>فكرة كل أسبوع لبيتك، على إنستغرام</h2><div class="acts" style="justify-content:center">${ext(S.instagram, 'تابع&nbsp;<bdi dir="ltr">@gabojassoum</bdi>', 'btn')}${ext(S.community, 'مجتمع واتساب', 'btn alt')}</div>
<ul class="stories">${stories.map((t, i) => `<li><div class="story"><img src="{r}assets/story-${i + 1}.jpg" width="1080" height="1920" alt="بطاقة ستوري: ${t}" loading="lazy"></div><a class="btn alt" href="{r}assets/story-${i + 1}.jpg" download="ghada-story-${i + 1}.jpg" data-story aria-label="شارك البطاقة: ${t}">شاركها</a></li>`).join('')}</ul></section>`;
const orgs = () => `<section class="orgs" data-s="crowd" data-bg="#3A1D33" data-dark><div><h2>ورشة لمدرستك أو مركزك أو فريقك</h2><p class="lead">تقدّم غادة الورشة عندكم. أرسل اسم الجهة وعدد الحضور المتوقع، ونتفق على الموضوع والموعد.</p>${ext(wa(`${hi}نرغب في تنظيم ورشة لدينا. اسم الجهة: … عدد الحضور المتوقع: …`), 'اطلب ورشة لجهتك', 'btn')}<ul class="been" aria-label="من لقاءات سابقة">${past.map((e) => `<li><b>${e.t}</b>، ${e.p}</li>`).join('')}</ul></div></section>`;

function page({ file, title, desc, body, ld = [], type = 'website', noindex, solo = 0 }) {
  const r = file.includes('/') ? '../' : '', cur = file.startsWith('articles/') ? 'articles.html' : file.startsWith('workshops/') ? 'programs.html' : file, cta = body.includes('id="register"') ? '#register' : '{r}index.html#register', home = file === 'index.html';
  if (!noindex) pages.push(file); const img = (DOMAIN ? DOMAIN + '/' : r) + 'assets/og.jpg', bg = body.match(/data-bg="([^"]+)"/)?.[1] || '#F2E0DB';
  writeFileSync(`${OUT}/${file}`, `<!DOCTYPE html>
<html lang="ar" dir="rtl" style="--bg:${bg}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}</title>
<meta name="description" content="${esc(desc)}">
<meta name="robots" content="${noindex ? 'noindex' : 'index,follow,max-image-preview:large'}">
${DOMAIN && !noindex ? `<link rel="canonical" href="${abs(file)}"><meta property="og:url" content="${abs(file)}">` : ''}
<meta property="og:type" content="${type}"><meta property="og:locale" content="ar_QA"><meta property="og:site_name" content="${S.name}"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:image" content="${img}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="${bg}">
<link rel="icon" href="{r}favicon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="{r}apple-touch-icon.png">
<link rel="preload" href="{r}assets/arabic-800.woff2" as="font" type="font/woff2" crossorigin><link rel="preload" href="{r}assets/arabic-400.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="{r}assets/style.css?v=${V}">
${ld.length ? `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': ld }).replace(/</g, '\\u003c')}</script>` : ''}
</head>
<body data-solo="${solo}">
<a class="skip" href="#main">انتقل إلى المحتوى</a>
<canvas id="world" aria-hidden="true"></canvas>
<header class="top"><div><a class="logo" href="{r}index.html" aria-label="${S.name}، الصفحة الرئيسية"><img src="{r}assets/logo.svg" width="74" height="76" alt=""></a><nav id="nav" aria-label="القائمة الرئيسية">${NAV.map(([h, t]) => `<a href="{r}${h}"${h === cur ? ' aria-current="page"' : ''}>${t}</a>`).join('')}</nav><a class="btn" href="${cta}">سجّل في ورشة</a><button class="menu" type="button" aria-expanded="false" aria-controls="nav" aria-label="فتح القائمة">${arrow('M4 8h16M4 16h10')}</button></div></header>
<main id="main">
${body}
</main>
<footer class="foot"><img src="{r}assets/logo-white.svg" width="94" height="96" alt="شعار ${S.name}" loading="lazy">${ext(S.instagram, 'إنستغرام')}${ext(S.tiktok, 'تيك توك')}${ext(S.community, 'مجتمع واتساب المجاني')}<a href="mailto:${S.email}"><bdi>${S.email}</bdi></a><a href="{r}patterns.html">أي نمط أقرب إليك؟</a><a href="{r}privacy.html">الخصوصية</a><p>© 2026 ${S.name}، الدوحة، قطر</p></footer>
<nav class="bar${home ? ' off' : ''}" aria-label="روابط سريعة"><a class="btn" href="${cta}">سجّل في ورشة</a>${ext(S.instagram, 'تابع غادة', 'btn alt')}</nav>
<script src="{r}assets/main.js?v=${V}" data-main defer></script>
</body>
</html>`.replaceAll('{r}', r));
}
const head = (h, sub, bg, more = '', pre = '') => `<section class="head" data-s="solo" data-bg="${bg}"><div>${pre}<h1>${h}</h1>${sub && `<p class="lead">${sub}</p>`}${more}</div></section>`;
const quiet = (bg, html, goal = '') => `<section class="body" data-s="gone" data-bg="${bg}"${goal}>${html}</section>`;

page({ file: 'index.html', title: `${S.name} | ورش واستشارات أسرية وتربوية في قطر`, desc: 'ورش أسرية وتربوية واستشارات في قطر مع غادة أبو جسوم: للأزواج والوالدين والمدارس والمراكز. سجّل في الورشة القادمة عبر واتساب.',
  ld: [{ '@type': 'WebSite', name: S.name, inLanguage: 'ar', ...(DOMAIN && { url: DOMAIN + '/' }), publisher: { '@id': PID } }, person, { '@type': 'Service', name: 'استشارات أسرية وتربوية', serviceType: 'استشارة أسرية وتربوية', provider: { '@id': PID }, areaServed: 'قطر' }, ...next.map(eventLd)],
  body: `<section class="hero" data-s="hero" data-bg="#F2E0DB"><h1>حين نفهم بعضنا،<br>يهدأ البيت</h1><p class="lead">غادة أبو جسوم، مستشارة أسرية وتربوية في قطر. ورش واستشارات للأزواج والوالدين في فهم الطباع والأنماط الفطرية.</p><div class="acts" data-goal style="justify-content:center"><a class="btn" href="#register">سجّل في ورشة</a>${ext(S.instagram, 'تابع غادة على إنستغرام', 'btn alt')}</div>${existsSync('public/assets/hero.webp') ? '<picture><source media="(max-aspect-ratio:95/100)" srcset="assets/hero-tall.webp"><img class="poster" src="assets/hero.webp" width="1600" height="900" alt=""></picture>' : ''}</section>
<section class="two" data-s="two" data-bg="#F5EBE1"><div><div class="says"><div class="say on"><p>أحدهما يقول</p><h2>أريد أن نتكلم الآن.</h2></div><div class="say"><p>والآخر يقول</p><h2>ليس الآن، أحتاج أن أهدأ.</h2></div><div class="say"><p>لا أحد منهما مخطئ. لكل واحد نمط.</p><h2>«نتكلم بعد العشاء.»</h2><p class="lead">موعد واضح للعودة يعطي الأول مساحته، ويطمئن الثاني.</p><a class="link" href="workshops/difference-harmony.html">تعلّمها في ورشة «اختلاف وتكامل»</a></div></div></div></section>
<section class="ring" id="workshops" data-s="ring" data-bg="${PALE[0]}" aria-label="الورش"><h2 class="vh">الورش</h2><div class="in">${programs.map((p, i) => `<div class="slide${i ? '' : ' on'}"><h3>${p.t}</h3><p class="for">${p.who}</p><p class="lead">${p.d}</p><ul class="tags">${p.p.map((x) => `<li>${x}</li>`).join('')}</ul><div class="acts"><a class="btn" href="#register" data-choose="${p.id}">سجّل في هذه الورشة</a><a class="btn alt" href="workshops/${p.id}.html">التفاصيل</a></div></div>`).join('')}</div>
<div class="ctl"><button class="arrow" type="button" data-prev aria-label="الورشة السابقة">${arrow('M9 5l7 7-7 7')}</button><div class="pips">${programs.map((p, i) => `<button type="button" data-go aria-pressed="${!i}" aria-label="${p.t}"></button>`).join('')}</div><button class="arrow" type="button" data-next aria-label="الورشة التالية">${arrow('M15 5l-7 7 7 7')}</button></div></section>
${register(null, '#E6E9E0')}
${orgs()}
${follow()}
<section class="arts" data-s="gone" data-bg="#FFFFFF"><h2>للقراءة</h2>${cards(articles)}</section>` });

programs.forEach((p, i) => { const a = articles.find((x) => x.id === { 'know-to-understand': 'stubborn-child', 'natural-pattern': 'know-your-pattern', 'difference-harmony': 'silence-or-talk', sakan: 'silence-or-talk', 'life-skills': 'child-needs-time', leadership: 'patterns-at-work' }[p.id]);
  page({ file: `workshops/${p.id}.html`, solo: i, title: `ورشة ${p.t} في قطر | ${S.name}`, desc: `${p.d} ${p.who}. سجّل عبر واتساب.`, ld: [{ '@type': 'Course', name: p.t, description: p.d, inLanguage: 'ar', provider: { '@type': 'Person', name: S.name } }, ...next.filter((u) => u.id === p.id).map(eventLd), crumbs(['الورش', 'programs.html'], [p.t, `workshops/${p.id}.html`])],
    body: head(p.t, p.d, PALE[i], `<ul class="tags" aria-label="محاور الورشة">${p.p.map((x) => `<li>${x}</li>`).join('')}</ul><div class="acts"><a class="btn" href="#register">سجّل في الورشة</a>${ext('https://wa.me/', 'أرسلها لمن تهمّه', 'btn alt', 'data-send-page')}</div>`, `<p class="for">${p.who}</p>`) + register(p.id, PALE[i]) + `<section class="wrap" data-s="gone" data-bg="${PALE[i]}" style="padding-bottom:110px"><p>قبل الورشة، اقرأ:</p><h2 style="font-size:clamp(28px,3.6vw,56px)"><a class="link" href="{r}articles/${a.id}.html">${a.t}</a></h2></section>` }); });

page({ file: 'programs.html', solo: 2, title: `ورش أسرية وتربوية في قطر | ${S.name}`, desc: 'ورش غادة أبو جسوم: اعرفه لتفهمه، اكتشف نمطك الفطري، اختلاف وتكامل، سكن بين قلبين، مهارات حياتية، التميز القيادي.', ld: [{ '@type': 'ItemList', itemListElement: programs.map((p, i) => ({ '@type': 'ListItem', position: i + 1, item: { '@type': 'Course', name: p.t, description: p.d, inLanguage: 'ar', provider: { '@type': 'Person', name: S.name } } })) }, crumbs(['الورش', 'programs.html'])],
  body: head('ورش نربطها بما يحدث في البيت والعمل', 'تُعلن المواعيد عند فتح التسجيل. اختر الورشة لتعرف محاورها وتسجّل.', PALE[2]) + `<section class="arts" style="padding-top:0" data-s="gone" data-bg="#FFFFFF"><h2 class="vh">كل الورش</h2><ul>${programs.map((p, i) => `<li><a href="workshops/${p.id}.html" style="--c:${PALE[i]}"><h3>${p.t}</h3><p><b style="font-weight:500">${p.who}</b><br>${p.d}</p></a></li>`).join('')}</ul></section>` + orgs() });

page({ file: 'book.html', solo: 4, title: `احجز استشارة أسرية أو تربوية | ${S.name}`, desc: 'احجز استشارة أسرية أو تربوية مع غادة أبو جسوم في قطر. اختر الموضوع وتُفتح رسالتك جاهزة في واتساب.', ld: [{ '@type': 'ContactPage', mainEntity: person }, { '@type': 'FAQPage', mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }, crumbs(['الاستشارات', 'book.html'])],
  body: head('استشارة من موقف حقيقي', 'نأخذ موقفًا من بيتك ونفككه معًا: ما الذي حدث؟ كيف تصرف كل طرف؟ وما الذي يمكن تجربته في المرة القادمة؟', PALE[4], '<div class="acts"><a class="btn" href="#book">احجز استشارة</a></div>') + `<section class="join" id="book" data-s="form" data-bg="${PALE[4]}">${formBox('احجز استشارة', 'اختر الموضوع، وتُفتح رسالتك جاهزة في واتساب. نتفق على الموعد والرسوم قبل تأكيد الحجز.', [['pair', 'الحياة الزوجية', 'أرغب في حجز استشارة عن الحياة الزوجية.'], ['child', 'التربية والأبناء', 'أرغب في حجز استشارة تربوية عن الأبناء.'], ['self', 'معرفة نمطي الفطري', 'أرغب في معرفة نمطي الفطري.']], 'pair', 'الموضوع', 'افتح واتساب')}</section>` + quiet('#FFFFFF', `<div class="panel" style="background:#F7EFEB"><h2>أسئلة قبل الحجز</h2><div>${faq.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</div><dl class="reach"><div><dt>واتساب</dt><dd>${ext(wa(hi), `<bdi dir="ltr">${S.phoneShow}</bdi>`)}</dd></div><div><dt>البريد</dt><dd><a href="mailto:${S.email}"><bdi>${S.email}</bdi></a></dd></div></dl></div>`) });

page({ file: 'about.html', solo: 0, title: `عن ${S.name} | مستشارة أسرية وتربوية`, desc: 'غادة أبو جسوم مستشارة أسرية وتربوية في قطر، وممارسة معتمدة في معرفة الأنماط الفطرية، ومدربة في المجال الاجتماعي والمهارات الحياتية.', ld: [{ '@type': 'ProfilePage', mainEntity: person }, crumbs(['عن غادة', 'about.html'])],
  body: head('نفهم أولًا، ثم نختار الطريقة', 'غادة أبو جسوم مستشارة أسرية وتربوية، وممارسة معتمدة في معرفة الأنماط الفطرية (الطباع)، ومدربة في المجال الاجتماعي والمهارات الحياتية.', PALE[0]) + quiet(PALE[0], `<div class="panel"><h2>كيف تعمل غادة معك</h2><p>نبدأ من موقف مررت به فعلًا، لا من حديث عام عن الأسرة.</p><p>نقرأ الأنماط الحاضرة فيه: كيف تصرفت أنت، وكيف تصرف الطرف الآخر، وما الذي احتاجه كل منكما.</p><p>ثم نختار ما يمكن تجربته في بيتك أنت، فلا توجد وصفة واحدة لكل البيوت.</p><p>تقدّم غادة الاستشارات والورش للآباء والأمهات والأزواج، وللمراكز والمؤسسات.</p><div class="acts"><a class="btn" href="book.html">احجز استشارة</a></div></div>`) + follow() });

page({ file: 'patterns.html', solo: 3, title: `أي نمط أقرب إليك؟ أربعة أسئلة | ${S.name}`, desc: 'أربعة مواقف يومية تعطيك مؤشرًا أوليًا إلى نمطك الفطري: القيادي، المحفّز، الهادئ، أو المحلّل.', ld: [crumbs(['أي نمط أقرب إليك؟', 'patterns.html'])],
  body: head('أي نمط أقرب إليك؟', 'أربعة مواقف. جاوب بأول ما يخطر لك.', PALE[3]) + quiet(PALE[3], `<div class="panel"><div data-quiz><p>فعّل JavaScript لتجربة الأسئلة.</p></div></div><div class="panel" style="margin-top:20px"><h2>الأنماط الأربعة</h2><ul>${patterns.map((p) => `<li><b>${p.n}:</b> ${p.t} ${p.h}</li>`).join('')}</ul></div>`) });

page({ file: 'articles.html', solo: 1, title: `مقالات في التربية والأسرة والأنماط | ${S.name}`, desc: 'مقالات قصيرة وعملية عن فهم الأبناء، والحوار بين الزوجين، والأنماط الفطرية في البيت والعمل.', ld: [{ '@type': 'Blog', name: `مقالات ${S.name}`, inLanguage: 'ar', blogPost: articles.map((a) => ({ '@type': 'BlogPosting', headline: a.t, ...(DOMAIN && { url: abs(`articles/${a.id}.html`) }) })) }],
  body: head('مواقف من البيت والعمل', '', PALE[1]) + `<section class="arts" style="padding-top:0" data-s="gone" data-bg="#FFFFFF">${cards(articles, 'h2')}</section>` });
const REL = { 'four-patterns': 'natural-pattern', 'know-your-pattern': 'natural-pattern', 'silence-or-talk': 'difference-harmony', 'stubborn-child': 'know-to-understand', 'child-needs-time': 'know-to-understand', 'patterns-at-work': 'leadership' };
articles.forEach((a, i) => { const n = articles[(i + 1) % articles.length];
  page({ file: `articles/${a.id}.html`, solo: i % 6, title: a.seo, desc: a.d, type: 'article', ld: [{ '@type': 'Article', headline: a.t, description: a.d, inLanguage: 'ar', datePublished: S.updated, dateModified: S.updated, author: person, publisher: { '@id': PID }, ...(DOMAIN && { image: DOMAIN + '/assets/og.jpg', mainEntityOfPage: abs(`articles/${a.id}.html`) }) }, crumbs(['المقالات', 'articles.html'], [a.t, `articles/${a.id}.html`])],
    body: `<article>${head(a.t, a.d, PALE[i % 6])}${quiet(PALE[i % 6], `<div class="panel">${a.b}<div class="nx"><p>هذا الموضوع جزء من ورشة «${P(REL[a.id]).t}».</p><div class="acts"><a class="btn" href="{r}workshops/${REL[a.id]}.html">تفاصيل الورشة</a>${ext('https://wa.me/', 'أرسل المقال عبر واتساب', 'btn alt', 'data-send-page')}</div>${ext(S.instagram, 'تابع غادة على إنستغرام', 'link')}<p>المقال التالي: <a class="link" href="${n.id}.html">${n.t}</a></p></div></div>`)}</article>` }); });
page({ file: 'privacy.html', solo: 4, title: `الخصوصية | ${S.name}`, desc: 'كيف يتعامل موقع غادة أبو جسوم مع بياناتك: لا حسابات، ولا ملفات تتبّع، ولا حفظ لما تكتبه في النموذج.', body: head('الخصوصية', '', PALE[4]) + quiet(PALE[4], `<div class="panel"><p>هذا موقع تعريفي. لا يطلب منك إنشاء حساب، ولا يستخدم أدوات تتبّع أو إعلانات.</p><h2>النموذج</h2><p>ما تكتبه يبقى في جهازك، ويُستخدم لتجهيز رسالة واتساب. لا تصل الرسالة إلا إذا أرسلتها بنفسك، وعندها تنطبق عليها سياسة خصوصية واتساب.</p><h2>الاستضافة</h2><p>قد تسجّل شركة الاستضافة بيانات تقنية معتادة، مثل عنوان الشبكة ووقت الزيارة، لتشغيل الموقع وحمايته.</p><h2>للاستفسار</h2><p>راسلنا على <a href="mailto:${S.email}"><bdi>${S.email}</bdi></a>.</p></div>`) });
page({ file: '404.html', solo: 1, title: `الصفحة غير موجودة | ${S.name}`, desc: 'الصفحة غير موجودة.', noindex: true, body: head('هذه الصفحة غير موجودة', 'ربما تغيّر رابطها. ارجع إلى الرئيسية وابدأ منها.', PALE[1], '<a class="btn" href="index.html">الصفحة الرئيسية</a>') });

const mark = readFileSync('public/assets/mark.svg', 'utf8').match(/ d="([^"]+)"/)[1];
writeFileSync(OUT + '/favicon.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="80 7.5 95 95"><rect x="80" y="7.5" width="95" height="95" rx="24" fill="#8A4A52"/><path fill="#fff" d="${mark}"/></svg>`);
writeFileSync(OUT + '/robots.txt', `User-agent: *\nAllow: /\n${DOMAIN ? `\nSitemap: ${DOMAIN}/sitemap.xml\n` : ''}`);
if (DOMAIN) writeFileSync(OUT + '/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.map((p) => `<url><loc>${abs(p)}</loc><lastmod>${S.updated}</lastmod></url>`).join('\n')}\n</urlset>\n`);
console.log(`تم البناء: ${pages.length} صفحة`);
