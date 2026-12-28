import { quiz, patterns, programs, wa } from '../content/site.mjs';
import { PALE } from './colors.js';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, touch = !matchMedia('(hover:hover)').matches, root = document.documentElement;

// القائمة
const menu = $('.menu'), nav = $('.top nav');
const toggle = (on) => { nav.classList.toggle('on', on); menu.setAttribute('aria-expanded', on); menu.setAttribute('aria-label', on ? 'إغلاق القائمة' : 'فتح القائمة'); };
menu.onclick = () => toggle(!nav.classList.contains('on')); nav.addEventListener('click', (e) => e.target.closest('a') && toggle(false));
addEventListener('keydown', (e) => { if (e.key === 'Escape' && nav.classList.contains('on')) { toggle(false); menu.focus({ preventScroll: true }); } });

/* تدفق الأقسام: يحدد ترتيب القطع ولون الخلفية حسب موضع التمرير */
const parts = $$('[data-s]'); let boxes = [];
const api = { active: 0, solo: +document.body.dataset.solo || 0, flow() {
  const y = scrollY; let i = 0; while (i < boxes.length - 1 && y > boxes[i][1] && y >= boxes[i + 1][0]) i++;
  const q = (j) => { const [a, b] = boxes[j]; return b - a < 2 ? 0 : Math.min(1, Math.max(0, (y - a) / (b - a))); };
  const n = Math.min(i + 1, boxes.length - 1), t = y > boxes[i][1] && n > i ? (y - boxes[i][1]) / Math.max(1, boxes[n][0] - boxes[i][1]) : 0;
  return { a: parts[i].dataset.s, b: parts[n].dataset.s, t: Math.min(1, Math.max(0, t)), qa: q(i), qb: q(n), near: t > 0.5 ? n : i };
} };
const measure = () => { const v = innerHeight; boxes = parts.map((e) => { const r = e.getBoundingClientRect(), a = r.top + scrollY, h = r.height; return h > v ? [a, a + h - v] : [a + (h - v) / 2, a + (h - v) / 2]; }); if (boxes[0]) boxes[0][0] = 0; const h = $('.hero .acts'); if (h) api.clear = (h.getBoundingClientRect().bottom + scrollY) / innerHeight; };

let near = -1;
const paint = () => { if (!parts.length) return; const f = api.flow(); near = f.near; const e = parts[near]; root.style.setProperty('--bg', e.dataset.s === 'ring' ? PALE[api.active] : e.dataset.bg); root.classList.toggle('dark', e.hasAttribute('data-dark'));
  const two = $('[data-s=two]'); if (two) { const j = parts.indexOf(two), [a, b] = boxes[j], q = (scrollY - a) / Math.max(1, b - a), k = q < 0.3 ? 0 : q < 0.66 ? 1 : 2; $$('.say', two).forEach((s, i) => s.classList.toggle('on', i === k)); } };
measure(); paint(); new ResizeObserver(() => { measure(); paint(); }).observe(document.body); addEventListener('scroll', paint, { passive: true });

/* حلقة الورش */
const form = $('form'), ring = $('.ring');
const sync = () => { if (!form) return; const d = new FormData(form), n = d.get('name').trim(), t = `السلام عليكم أستاذة غادة${n ? `، معك ${n}` : ''}. ${d.get('topic')}`; $('[data-msg]').textContent = t; const s = $('[data-send]'); s.href = s.href.split('?')[0] + '?text=' + encodeURIComponent(t); };
if (form) { form.addEventListener('input', sync); sync(); form.addEventListener('submit', (e) => { e.preventDefault(); $('[data-send]').click(); }); }
if (ring) {
  const slides = $$('.slide', ring), dots = $$('[data-go]', ring);
  const show = (i) => { api.active = (i + 6) % 6; slides.forEach((s, k) => { s.classList.toggle('on', k === api.active); s.inert = k !== api.active; }); dots.forEach((d, k) => d.setAttribute('aria-pressed', k === api.active)); paint(); gl && gl.redraw(); };
  let gl = null; Object.defineProperty(api, 'gl', { set(v) { gl = v; } });
  dots.forEach((d, i) => { d.onclick = () => show(i); }); $('[data-prev]', ring).onclick = () => show(api.active - 1); $('[data-next]', ring).onclick = () => show(api.active + 1);
  let x = null, y = 0; ring.addEventListener('pointerdown', (e) => { if (!e.target.closest('a,button')) { x = e.clientX; y = e.clientY; } }); addEventListener('pointerup', (e) => { if (x !== null && Math.abs(e.clientX - x) > 46 && Math.abs(e.clientX - x) > Math.abs(e.clientY - y)) show(api.active + (e.clientX > x ? 1 : -1)); x = null; }); addEventListener('pointercancel', (e) => { x = null; });
  $$('[data-choose]', ring).forEach((a) => a.addEventListener('click', () => { const r = $(`#t-${a.dataset.choose}`); if (r) { r.checked = true; sync(); } }));
  show(0);
}

/* شريط الجوال */
const bar = $('.bar'), goals = $$('[data-goal]');
if (bar && goals.length) { const seen = new Set(), io = new IntersectionObserver((es) => { es.forEach((e) => (e.isIntersecting ? seen.add(e.target) : seen.delete(e.target))); bar.classList.toggle('off', seen.size > 0); }); goals.forEach((g) => io.observe(g)); }

/* بطاقات الستوري: ميل ثلاثي الأبعاد، ومشاركة */
if (!touch && !calm) $$('.story').forEach((c) => { c.addEventListener('pointermove', (e) => { const r = c.getBoundingClientRect(); c.style.setProperty('--ry', ((e.clientX - r.left) / r.width - 0.5) * 22 + 'deg'); c.style.setProperty('--rx', ((e.clientY - r.top) / r.height - 0.5) * -16 + 'deg'); }); c.addEventListener('pointerleave', () => { c.style.removeProperty('--rx'); c.style.removeProperty('--ry'); }); });
if (navigator.canShare) $$('[data-story]').forEach((a) => a.addEventListener('click', async (e) => {
  if (!touch || !navigator.canShare({ files: [new File([''], 'a.jpg', { type: 'image/jpeg' })] })) return; e.preventDefault();
  try { await navigator.share({ files: [new File([await (await fetch(a.href)).blob()], a.download, { type: 'image/jpeg' })] }); } catch (x) { if (x.name !== 'AbortError') location.href = a.href; }
}));
$$('[data-send-page]').forEach((a) => { a.href = 'https://wa.me/?text=' + encodeURIComponent($('h1').textContent.trim() + '\n' + location.href.split('#')[0]); });
const now = new Date(Date.now() + 108e5).toISOString().slice(0, 10); $$('[data-until]').forEach((t) => { t.hidden = t.dataset.until < now; });

/* أسئلة الأنماط */
const deal = $('[data-quiz]');
if (deal) {
  const el = (t, o = {}, ...k) => { const n = Object.assign(document.createElement(t), o); n.append(...k); return n; }; let n = 0, score = [0, 0, 0, 0];
  const draw = (focus) => {
    deal.replaceChildren();
    if (n < quiz.length) { const f = el('fieldset', {}, el('legend', { textContent: quiz[n].q, tabIndex: -1 })); [0, 1, 2, 3].map((k) => (k + n * 3) % 4).forEach((i) => f.append(el('button', { type: 'button', className: 'ans', textContent: quiz[n].a[i], onclick: () => { score[i]++; n++; api.solo = i; draw(true); } }))); deal.append(el('p', { textContent: `السؤال ${n + 1} من ${quiz.length}` }), f); }
    else { const m = Math.max(...score), w = patterns.filter((_, i) => score[i] === m), names = w.map((p) => p.n).join(' و'), mixed = w.length > 2;
      deal.append(el('h2', { textContent: mixed ? 'إجاباتك موزّعة بين الأنماط' : `الأقرب إليك: ${names}`, tabIndex: -1 }), el('p', { textContent: (mixed ? '' : w.map((p) => p.t).join(' ') + ' ') + 'هذا مؤشر أولي من أربعة مواقف، وليس تشخيصًا.' }), el('div', { className: 'acts' }, el('a', { className: 'btn', href: wa(`السلام عليكم أستاذة غادة. ${mixed ? 'جرّبت أسئلة الأنماط في الموقع' : `ظهر لي في الموقع أن الأقرب إليّ: ${names}`}، وأرغب في معرفة نمطي بدقة.`), target: '_blank', rel: 'noopener', textContent: 'أرسل النتيجة إلى غادة' }), el('button', { type: 'button', className: 'btn alt', textContent: 'أعد الأسئلة', onclick: () => { n = 0; score = [0, 0, 0, 0]; draw(true); } }))); }
    if (focus) $('[data-quiz] legend,[data-quiz] h2').focus({ preventScroll: true });
  }; draw(false);
}

/* المشهد يُحمّل بعد النص */
const cv = $('#world');
const can = () => { try { return !!document.createElement('canvas').getContext('webgl2'); } catch { return false; } };
if (cv && parts.length && !navigator.connection?.saveData && can()) {
  const boot = () => { const s = document.createElement('script'); s.src = $('script[data-main]').src.replace('main.js', 'scene.js'); s.onload = () => { try { const g = window.Ghada.world(cv, api); cv.__step = g.step; api.gl = g; root.classList.add('live'); } catch (e) { console.warn('3D', e); } }; document.head.append(s); };
  if (document.readyState === 'complete') boot(); else addEventListener('load', boot);
}
