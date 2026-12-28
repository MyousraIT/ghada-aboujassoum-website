/* بيت من أقواس جبسية. الكرات هي الأشخاص: كبيرة وصغيرة، تقترب وتجتمع تحت القوس.
   كل قسم له مجسم واحد يدخل ويخرج مع التمرير بهدوء، من غير حركة مستمرة. */
import { Scene, PerspectiveCamera, WebGLRenderer, Shape, Path, ExtrudeGeometry, SphereGeometry, CylinderGeometry, PlaneGeometry, MeshStandardMaterial, ShadowMaterial, Mesh, Group, DirectionalLight, HemisphereLight, PMREMGenerator, PCFSoftShadowMap, NoToneMapping, Vector2 } from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { TONE } from './colors.js';
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const ease = (t) => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); };

// قوس مدبب خفيف
const side = (s, w, h, dir) => { const r = Math.min(w * 0.62, h * 0.6), y = h - r; if (dir > 0) { s.lineTo(-w / 2, y); s.bezierCurveTo(-w / 2, y + r * 0.56, -w * 0.24, h - r * 0.13, 0, h); s.bezierCurveTo(w * 0.24, h - r * 0.13, w / 2, y + r * 0.56, w / 2, y); s.lineTo(w / 2, 0); } else { s.lineTo(w / 2, y); s.bezierCurveTo(w / 2, y + r * 0.56, w * 0.24, h - r * 0.13, 0, h); s.bezierCurveTo(-w * 0.24, h - r * 0.13, -w / 2, y + r * 0.56, -w / 2, y); s.lineTo(-w / 2, 0); } };
const ext = (s, d) => { const g = new ExtrudeGeometry(s, { depth: d, curveSegments: 28, bevelEnabled: true, bevelThickness: 0.07, bevelSize: 0.07, bevelOffset: -0.07, bevelSegments: 4 }); g.translate(0, 0, -d / 2); return g; };
const gate = (w, h, t, d) => { const s = new Shape(); s.moveTo(-w / 2, 0); side(s, w, h, 1); s.lineTo(w / 2 - t, 0); side(s, w - 2 * t, h - t * 1.15, -1); s.closePath(); return ext(s, d); };
const wall = (w, h, ow, oh, d, ox = 0) => { const s = new Shape(); s.moveTo(-w / 2, 0); s.lineTo(-w / 2, h); s.lineTo(w / 2, h); s.lineTo(w / 2, 0); const q = new Shape(); q.moveTo(ow / 2, 0); side(q, ow, oh, -1); const pts = q.getPoints(28).map((p) => p.set(p.x + ox, p.y)); pts.forEach((p) => s.lineTo(p.x, p.y)); s.closePath(); return ext(s, d); };
const slab = (w, h) => { const s = new Shape(); s.moveTo(-w / 2, 0); s.lineTo(-w / 2, h); s.lineTo(w / 2, h); s.lineTo(w / 2, 0); s.closePath(); return s; };

export function world(canvas, api) {
  const R = new WebGLRenderer({ canvas, antialias: true, alpha: true });
  R.toneMapping = NoToneMapping; R.shadowMap.enabled = true; R.shadowMap.type = PCFSoftShadowMap;
  const scene = new Scene(), cam = new PerspectiveCamera(28, 1, 1, 120); cam.position.z = 5 / Math.tan((14 * Math.PI) / 180);
  scene.environment = new PMREMGenerator(R).fromScene(new RoomEnvironment(), 0.05).texture; scene.environmentIntensity = 0.38;
  scene.add(new HemisphereLight('#ffffff', '#e9d2c8', 1.08));
  const sun = new DirectionalLight('#fff3ea', 1.6); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 12, bottom: -12, near: 1, far: 60 }); sun.shadow.radius = 9; sun.shadow.blurSamples = 16; sun.shadow.bias = -0.0008; sun.shadow.normalBias = 0.015; scene.add(sun);
  const M = {}; for (const k in TONE) M[k] = new MeshStandardMaterial({ color: TONE[k], roughness: 0.82 }); const satin = {}; for (const k in TONE) satin[k] = new MeshStandardMaterial({ color: TONE[k], roughness: 0.38 });
  const shade = new ShadowMaterial({ color: '#5a2b35', opacity: 0.2 }), ball = new SphereGeometry(1, 56, 40);
  const put = (g, geo, mat, x = 0, y = 0, z = 0, ry = 0) => { const m = new Mesh(geo, mat); m.position.set(x, y, z); m.rotation.y = ry; m.castShadow = m.receiveShadow = true; g.add(m); return m; };
  const orb = (g, r, tone, x, z, y = 0) => { const m = put(g, ball, satin[tone], x, y + r, z); m.scale.setScalar(r); return m; };
  const step = (g, w, h, d, tone, x, z, y = 0) => put(g, ext(slab(w, h), d), M[tone], x, y, z);
  const floor = (g) => { const m = new Mesh(new PlaneGeometry(70, 40), shade); m.rotation.x = -Math.PI / 2; m.receiveShadow = true; g.add(m); };
  const disc = (g, r, tone) => { const m = put(g, new CylinderGeometry(r, r, 0.5, 96), M[tone], 0, -0.25, 0); m.castShadow = true; };
  const make = (fn) => { const o = new Group(), g = new Group(); fn(g); o.add(g); scene.add(o); return o; };

  /* البداية: رواق البيت */
  const hero = make((g) => {
    floor(g);
    put(g, wall(7.6, 7.4, 3.3, 5.6, 0.9), M.plaster, 0, 0, -2.6);
    put(g, gate(5.0, 6.3, 0.85, 1.1), M.rose, -6.4, 0, -0.9, 0.22); put(g, gate(5.0, 5.6, 0.85, 1.1), M.blush, 6.4, 0, -0.9, -0.22);
    put(g, wall(5.2, 4.6, 2.3, 3.4, 0.8), M.sage, -11.6, 0, -2.2, 0.3); put(g, wall(5.2, 5.2, 2.3, 3.8, 0.8), M.plaster, 11.6, 0, -2.2, -0.3);
    step(g, 5.6, 0.42, 3.4, 'blush', 0, -0.6); step(g, 4.4, 0.42, 2.2, 'plaster', 0, -0.9, 0.42);
    orb(g, 1.12, 'deep', -0.85, -0.7, 0.84); orb(g, 0.62, 'rose', 0.95, -0.35, 0.84); orb(g, 0.85, 'plaster', -6.4, 0.6); orb(g, 0.5, 'deep', 6.1, 0.9); orb(g, 0.42, 'sage', 7.3, 1.3);
  });
  /* شخصان وجدار: القوس يجمعهما */
  let one, other; const two = make((g) => { floor(g); put(g, gate(6.4, 8.0, 1.0, 1.5), M.rose, 0, 0, -0.6); one = orb(g, 1.06, 'deep', 0, 0.6); other = orb(g, 1.06, 'plaster', 0, 0.6); });
  /* الورش الست */
  const six = [
    (g) => { put(g, gate(5.4, 7.0, 0.9, 1.3), M.rose, 0, 0, -0.9); orb(g, 1.2, 'deep', -0.75, 0.5); orb(g, 0.66, 'plaster', 1.0, 1.0); },
    (g) => { put(g, wall(5.0, 7.0, 3.0, 5.2, 1.0), M.plaster, 0, 0, -0.9); orb(g, 1.2, 'rose', 0, 0.2); },
    (g) => { put(g, gate(4.2, 7.0, 0.8, 1.1), M.sage, -1.35, 0, -1.3); put(g, gate(4.2, 5.4, 0.8, 1.1), M.rose, 1.35, 0, 0.2); orb(g, 0.95, 'deep', -1.6, 0.4); orb(g, 0.95, 'plaster', 1.4, 1.5); },
    (g) => { put(g, wall(6.2, 6.8, 4.1, 5.4, 1.1), M.blush, 0, 0, -0.9); orb(g, 1.0, 'deep', -0.98, 0.3); orb(g, 1.0, 'rose', 1.0, 0.3); },
    (g) => { [0, 1, 2, 3].forEach((i) => step(g, 1.5, 0.75 * (i + 1), 2.6, i % 2 ? 'plaster' : 'sage', 2.25 - i * 1.5, -0.2)); put(g, gate(2.6, 4.2, 0.5, 1.0), M.rose, -2.25, 3.0, -0.7); orb(g, 0.62, 'deep', 0.75, 0.2, 1.5); },
    (g) => { step(g, 5.6, 0.6, 2.4, 'plaster', 0, -1.2); put(g, gate(4.0, 6.0, 0.75, 1.0), M.sage, 0, 0.6, -1.7); orb(g, 1.05, 'deep', 0, -0.9, 0.6); [-1.9, 0, 1.9].forEach((x) => orb(g, 0.6, 'rose', x, 1.6)); },
  ].map((f, i) => make((g) => { disc(g, 4.4, ['blush', 'sage', 'plaster', 'rose', 'blush', 'blush'][i]); f(g); }));
  /* الحضور: كرات متفرقة، ثم تجتمع في صفوف متلاصقة، كل صف بلون */
  const people = [], Q = 0.7, spots = [[-7.0, 0.2], [-4.6, 4.9], [6.6, 1.0], [2.2, 5.3], [-6.6, 3.0], [4.4, -0.6], [-2.2, 1.0], [6.9, 4.2], [-0.4, 3.4], [-4.4, -0.7], [4.4, 2.9], [-2.4, 5.9], [1.7, 0.6], [-7.2, 5.6], [4.7, 5.9], [-4.2, 2.3], [2.2, 2.7], [0.1, 6.2]];
  const crowd = make((g) => { put(g, gate(5.6, 6.6, 0.9, 1.2), M.rose, 0, 0.6, -4.2); step(g, 8, 0.6, 3, 'blush', 0, -3.8); orb(g, 1.1, 'plaster', 0, -3.0, 0.6); ['rose', 'sage', 'blush', 'plaster'].forEach((tone, n) => { for (let c = 0; c < 3 + n; c++) people.push({ m: orb(g, Q, tone, 0, 0), x: (c - (2 + n) / 2) * Q * 2, z: -0.7 + n * Q * 1.7321 }); }); people.forEach((o, i) => { const s = spots[(i * 7) % 18]; o.sx = s[0] * 0.87; o.sz = s[1]; }); });
  let clock = 0;
  const gather = (dt) => {
    const away = Math.abs(sm.crowd); if (first) clock = api.clock ?? 9; else if (away > 9) clock = 0; else if (away < 2.5) clock += dt;
    if (away > 13) return;
    const now = performance.now() / 1000;
    people.forEach((o, i) => { const e = ease((clock - 1.3 - (i % 6) * 0.12) / 2.1), l = 1 - e; o.m.position.x = o.x * e + (o.sx + Math.sin(now * 0.7 + i * 2) * 0.22) * l; o.m.position.z = o.z * e + (o.sz + Math.cos(now * 0.6 + i * 3) * 0.22) * l; });
    // لا تتداخل الكرات وهي في الطريق
    if (clock < 4.1) for (let n = 0; n < 3; n++) for (let i = 0; i < 18; i++) for (let j = 0; j < i; j++) { const a = people[i].m.position, b = people[j].m.position, dx = a.x - b.x, dz = a.z - b.z, s = Math.hypot(dx, dz) || 0.01, over = (2 * Q - s) / 2; if (over > 0.001) { a.x += (dx / s) * over; a.z = Math.max(-1.2, a.z + (dz / s) * over); b.x -= (dx / s) * over; b.z = Math.max(-1.2, b.z - (dz / s) * over); } }
  };
  /* جانبان */
  const sideR = make((g) => { put(g, gate(4.2, 7, 0.8, 1.1), M.rose, 0, 0, -1); orb(g, 0.9, 'deep', 0, 0.5); floor(g); }), sideL = make((g) => { put(g, wall(4.2, 5.4, 2.4, 4.0, 1), M.plaster, 0, 0, -1); orb(g, 0.55, 'rose', 0.3, 0.6); orb(g, 0.8, 'sage', -1.2, 1.0); floor(g); });

  let W = 1, H = 1, hw = 5, tall = false, act = 0;
  const size = () => { W = innerWidth; H = canvas.clientHeight || innerHeight; hw = (5 * W) / H; tall = W / H < 0.95; R.setPixelRatio(Math.min(devicePixelRatio, W < 800 ? 1.6 : 1.75)); R.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix(); };
  const set = (o, x, y, s, ry = 0, rx = 0.2, z = 0) => { o.visible = s > 0.01 && Math.abs(y) < 13; o.position.set(x, y, z); o.scale.setScalar(Math.max(0.001, s)); o.rotation.set(rx, ry, 0); };
  const ptr = new Vector2(), cur = new Vector2(); if (matchMedia('(hover:hover)').matches) addEventListener('pointermove', (e) => ptr.set((e.clientX / W) * 2 - 1, 1 - (e.clientY / H) * 2), { passive: true });
  let raf = 0, last = 0, first = true, sm = null;
  const draw = (dt) => {
    const f = api.flow(), e = ease(f.t), k = first ? 1 : 1 - Math.pow(0.002, dt);
    // y لكل قسم: 0 في مكانه، يخرج لأعلى ويدخل من أسفل
    const want = { hero: -14, two: -14, ring: -14, crowd: -14, side: -14, solo: -14, story: -14 }, key = (n) => (n === 'form' || n === 'orbit' ? 'side' : n);
    const a = key(f.a), b = key(f.b); if (b in want) want[b] = -14 * (1 - e); if (a in want) want[a] = a === b ? 0 : 14 * e;
    if (!sm) sm = { ...want }; for (const n in want) sm[n] = Math.abs(want[n] - sm[n]) > 20 ? want[n] : sm[n] + (want[n] - sm[n]) * k;
    let d = api.active - act; d -= Math.round(d / 6) * 6; act += d * (first || calm ? 1 : 1 - Math.pow(0.02, dt)); cur.lerp(ptr, 1 - Math.pow(0.08, dt)); const px = cur.x * 0.1;
    // الضوء ينتقل من الصباح إلى المساء مع التمرير
    const day = Math.min(1, scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight)); sun.position.set(-9 + day * 18, 12, 11);
    { const yc = 5 - 10 * (api.clear || 0.6), s = tall ? Math.min(0.42, (yc + 4.4) / 9.4) : Math.min(0.72, (yc + 4.5) / 8.6, hw / 10.5); set(hero, 0, (tall ? -4.05 : -4.35) + sm.hero, s, px, 0.16); }
    { const q = f.a === 'two' ? f.qa : f.b === 'two' ? f.qb : 0, g = 1 - ease((q - 0.12) / 0.66), s = tall ? 0.34 : 0.72; one.position.x = -1.07 - g * 4.6; other.position.x = 1.07 + g * 4.6; one.position.z = other.position.z = 0.6 + g * 1.2; one.rotation.z = -one.position.x; other.rotation.z = -other.position.x; set(two, tall ? 0 : -hw * 0.46, (tall ? 0.95 : -2.9) + sm.two, s, 0.18 - g * 0.1 + px); }
    six.forEach((o, i) => {
      const t = ((i - act) * Math.PI) / 3, c = (Math.cos(t) + 1) / 2, solo = f.a === 'solo' || f.b === 'solo' || f.a === 'story', w = ease((c - 0.77) / 0.23), on = solo ? i === (api.solo || 0) : w > 0.01;
      if (!on) { o.visible = false; return; }
      if (f.a === 'story') { set(o, 0, -3.7, 0.47, -0.3, 0.24); return; }
      if (solo) { set(o, tall ? 0 : -hw * 0.48, (tall ? 1.15 : -2.7) + sm.solo, tall ? 0.33 : 0.72, -0.28 + px, 0.24); return; }
      const s = (tall ? 0.36 : 0.7) * (0.55 + 0.45 * w) * Math.min(1, w * 3); set(o, (tall ? 0 : -hw * 0.45) + -Math.abs(Math.sin(t)) * (tall ? 0 : 2.2), (tall ? 1.0 : -2.7) + Math.sin(t) * (tall ? 3 : 7) + sm.ring, s, -0.28 + t * 0.35 + px, 0.24, Math.cos(t) * 4 - 4);
    });
    gather(dt); set(crowd, tall ? 0 : -hw * 0.46, (tall ? 1.35 : -1.3) + sm.crowd, tall ? 0.28 : 0.58, 0.22 + px, 0.42);
    const v = tall ? 0 : Math.min(0.42, (hw - 5.6) * 0.24 + 0.16); set(sideR, hw - 1.05, -4.1 + sm.side, v, -0.5, 0.12, -1); set(sideL, -hw + 1.05, -4.1 + sm.side, v, 0.5, 0.12, -1);
    shade.opacity = f.a === f.b ? 0.2 : 0.2 * Math.pow(Math.abs(2 * e - 1), 2);
    first = false; R.render(scene, cam);
  };
  const tick = (now) => { raf = requestAnimationFrame(tick); const dt = Math.min(0.05, (now - last) / 1000 || 0.016); last = now; draw(dt); };
  const go = () => { if (!raf && !document.hidden && !calm) { last = performance.now(); raf = requestAnimationFrame(tick); } }, stop = () => { cancelAnimationFrame(raf); raf = 0; };
  const snap = () => { first = true; sm = null; draw(0.016); };
  size(); snap(); go();
  addEventListener('resize', () => { size(); if (calm) snap(); }); document.addEventListener('visibilitychange', () => (document.hidden ? stop() : go()));
  if (calm) addEventListener('scroll', () => requestAnimationFrame(snap), { passive: true });
  return { step() { stop(); snap(); }, redraw: () => calm && snap() };
}
