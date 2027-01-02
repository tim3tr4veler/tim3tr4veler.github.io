// A dark screen full of characters that form moving things. The canvas's data-scene picks what it shows:
// run (home page: a steam train), games (a horseless carriage swaps the game pictures), watch (whoami), glass (posts: an hourglass), hole (404: a falling watch)
(() => {
  const cv = document.getElementById('field'); if (!cv) return;
  const x = cv.getContext('2d', { alpha: false }), mk = document.createElement('canvas'), mx = mk.getContext('2d', { willReadFrequently: true });
  const still = matchMedia('(prefers-reduced-motion:reduce)').matches, CH = 'tim3tr4veler0123456789<>=/+*', N = 10;
  const scene = cv.dataset.scene || 'run', clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  let calm, G = null, W, H, cw, ch, cols, rows, dpr, atlas, glyph, heat, base, S, px = -1e4, py = 0;
  const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
  // metal from almost black to a white glint
  const TONE = [[[0, 14, 16], [8, 82, 86], [63, 217, 207]], [[0, 16, 9], [4, 88, 54], [23, 208, 134]]]; // turquoise, emerald
  const ramp = (t, [a, b, c]) => t < .35 ? mix(a, b, t / .35) : t < .75 ? mix(b, c, (t - .35) / .4) : mix(c, [255, 255, 255], (t - .75) / .25);
  function size() {
    const r = cv.getBoundingClientRect(); W = r.width; H = r.height; dpr = Math.min(devicePixelRatio || 1, 2); cv.width = W * dpr; cv.height = H * dpr;
    cw = W < 600 ? 5.5 : 8; ch = W < 600 ? 8.5 : 12; cols = Math.ceil(W / cw); rows = Math.ceil(H / ch); S = Math.min(W / 400, H / 420, 2.1);
    mk.width = cols * 2; mk.height = rows * 2;
    // every character in every shade, drawn once
    atlas = document.createElement('canvas'); atlas.width = CH.length * cw * dpr; atlas.height = 2 * (N + 1) * ch * dpr; const a = atlas.getContext('2d'); a.scale(dpr, dpr); a.font = `700 ${ch - 1.5}px "Martian Mono",monospace`; if ('fontStretch' in a) a.fontStretch = 'condensed'; a.textAlign = 'center'; a.textBaseline = 'middle';
    for (let k = 0; k < 2; k++) for (let l = 0; l <= N; l++) { a.fillStyle = `rgb(${ramp(l / N, TONE[k])})`; for (let i = 0; i < CH.length; i++) a.fillText(CH[i], (i + .5) * cw, (l + .5 + k * (N + 1)) * ch, cw); }
    const n = cols * rows; glyph = new Uint8Array(n).map(() => Math.random() * CH.length); heat = new Float32Array(n); base = new Float32Array(n).map(() => Math.random());
    quiet(); if (G) G.place();
  }
  // the field goes dark behind words, so they stay easy to read
  function quiet() {
    calm = null; if (scene === 'run') return; calm = new Float32Array(cols * rows).fill(1);
    const o = cv.getBoundingClientRect(), R = [...document.querySelectorAll('.top>a,.top nav,main h1,main h2,main p,main .code,main .pick')].map(e => e.getBoundingClientRect()).filter(q => q.width);
    for (const q of R) {
      const l = q.left - o.left, r = q.right - o.left, t = q.top - o.top, b = q.bottom - o.top, E = 70;
      for (let j = Math.max(0, (t - E) / ch | 0); j < Math.min(rows, (b + E) / ch); j++) for (let c = Math.max(0, (l - E) / cw | 0); c < Math.min(cols, (r + E) / cw); c++) {
        const X = c * cw, Y = j * ch, d = Math.hypot(Math.max(l - X, 0, X - r), Math.max(t - Y, 0, Y - b)) / E, i = j * cols + c; calm[i] = Math.min(calm[i], .1 + .9 * clamp(d));
      }
    }
  }
  // one line of round shapes from a to b, thinning on the way
  const bar = (a, b, r1, r2) => { const n = 9; for (let i = 0; i <= n; i++) { const t = i / n; mx.beginPath(); mx.arc(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, r1 + (r2 - r1) * t, 0, 7); mx.fill(); } };
  const L = (a, b, t) => a + (b - a) * t;
  const ink = a => `rgba(255,255,255,${a})`, T = Math.PI * 2;
  const box = (l, t, w, h, a) => { mx.fillStyle = ink(a); mx.fillRect(l, t, w, h); }, dot = (X, Y, r, a) => { mx.fillStyle = ink(a); mx.beginPath(); mx.arc(X, Y, r, 0, T); mx.fill(); };
  const hole = f => { mx.globalCompositeOperation = 'destination-out'; f(); mx.globalCompositeOperation = 'source-over'; };
  // a spoked wheel standing on the ground, turned by the distance it has rolled
  const spoked = (far, cx, r, n, open) => { const a = far / r; dot(cx, -r, r, 1); hole(() => dot(cx, -r, r * .8, 1)); if (!open) dot(cx, -r, r * .8, .32); mx.strokeStyle = ink(.95); mx.lineWidth = r * .15; for (let i = 0; i < n; i++) { const q = a + i / n * T; mx.beginPath(); mx.moveTo(cx, -r); mx.lineTo(cx + Math.cos(q) * r * .85, -r + Math.sin(q) * r * .85); mx.stroke(); } dot(cx, -r, r * .24, 1); };
  // a lamp's light: it falls from the lamp to the ground ahead and makes a bright patch there
  function beam(lx, t, b, from, to) {
    const g = mx.createLinearGradient(lx, 0, to, 0); g.addColorStop(0, ink(.66)); g.addColorStop(1, ink(.32)); mx.fillStyle = g; mx.beginPath(); mx.moveTo(lx, t); mx.lineTo(to, -6); mx.lineTo(from, -6); mx.lineTo(lx, b); mx.fill();
    mx.fillStyle = ink(.9); mx.beginPath(); mx.ellipse((from + to) / 2, -3, (to - from) / 2 + 14, 9, 0, 0, T); mx.fill();
  }
  const LOCO = 620, CAR = 350; // lengths of the engine with its tender, and of one carriage
  // a steam train in side view. X is its nose, Y the rail, far the distance it has rolled, both in its own units
  function train(X, Y, s, far, dir, cars, t) {
    mx.save(); mx.translate(X, Y); mx.scale(s * dir, s);
    const wheel = (cx, r, n) => spoked(far, cx, r, n);
    // a round metal side: bright along the top, dark below
    const round = (l, t, w, h, k = 1) => { const g = mx.createLinearGradient(0, t, 0, t + h); g.addColorStop(0, ink(.62 * k)); g.addColorStop(.22, ink(k)); g.addColorStop(.6, ink(.6 * k)); g.addColorStop(1, ink(.4 * k)); mx.fillStyle = g; mx.fillRect(l, t, w, h); };
    // steam rolls back over the train and thins out
    for (let i = 0; i < 20; i++) { const k = (i + (far / 46) % 1) / 20, n = Math.floor(far / 46) - i, w = Math.sin(n * 2.4) * .5 + .5; dot(-96 - k * 860 - w * 22 * k, -222 - Math.sqrt(k) * 105 - w * 34 * k + Math.sin(t * 2 + n) * 5, 15 + k * 50 + w * 14, .85 * (1 - k) ** 1.1); }
    // the light in front
    beam(-26, -184, -164, 120, 470);
    // carriages
    for (let c = 0; c < cars; c++) {
      const r = -LOCO - c * CAR - 12, sway = Math.sin(far / 70 + c * 1.7) * 1.5; box(r - 4, -56, 24, 9, .8); round(r - CAR + 16, -196 + sway, CAR - 20, 148, .8); box(r - CAR + 8, -206 + sway, CAR - 4, 14, 1); box(r - CAR + 16, -92 + sway, CAR - 20, 7, 1);
      for (let i = 0; i < 6; i++) { const l = r - CAR + 36 + i * 51; hole(() => mx.fillRect(l, -174 + sway, 34, 58)); box(l + 4, -170 + sway, 26, 50, i === (c * 2 + 1) % 6 ? .35 : 1); } box(r - CAR + 28, -48, CAR - 44, 8, .5);
      for (const w of [-46, -96, -CAR + 108, -CAR + 58]) wheel(r + w, 22, 4);
    }
    // tender with coal
    box(-464, -56, 24, 9, .8); round(-608, -142, 150, 92); box(-612, -148, 158, 8, 1); for (let i = 0; i < 7; i++) dot(-586 + i * 18, -152 - Math.sin(i / 6 * Math.PI) * 15, 13, .5 + (i % 2) * .2); for (const w of [-490, -536, -582]) wheel(w, 22, 4);
    // engine
    const bob = Math.sin(far / 44 * 2) * 1; mx.translate(0, bob);
    round(-336, -158, 284, 88); box(-58, -162, 14, 96, 1); for (const b of [-282, -226, -142]) box(b, -160, 7, 92, 1);
    mx.fillStyle = ink(1); mx.beginPath(); mx.moveTo(-112, -156); mx.lineTo(-106, -196); mx.lineTo(-120, -218); mx.lineTo(-72, -218); mx.lineTo(-86, -196); mx.lineTo(-80, -156); mx.fill();
    for (const [d, w, h] of [[-184, 24, 34], [-254, 19, 26]]) { mx.fillStyle = ink(.9); mx.beginPath(); mx.ellipse(d, -156, w, h, 0, Math.PI, T); mx.fill(); } box(-214, -184, 6, 26, 1);
    box(-52, -192, 26, 34, 1); round(-438, -214, 106, 146); hole(() => mx.fillRect(-418, -196, 54, 48)); box(-414, -192, 46, 40, .36); box(-454, -226, 136, 14, 1);
    box(-452, -74, 424, 11, 1); mx.fillStyle = ink(.9); mx.beginPath(); mx.moveTo(-34, -66); mx.lineTo(22, -7); mx.lineTo(-48, -7); mx.fill(); hole(() => { for (let i = 0; i < 3; i++) bar([-36 + i * 13, -48 + i * 12], [-42 + i * 15, -10], 2, 2); });
    mx.translate(0, -bob); for (const w of [-182, -280, -378]) wheel(w, 46, 9); for (const w of [-62, -114]) wheel(w, 22, 5);
    // cylinder and rods
    round(-108, -66, 62, 32); const a = far / 46, px2 = Math.cos(a) * 24, py2 = Math.sin(a) * 24; mx.fillStyle = ink(1); bar([-378 + px2, -46 + py2], [-182 + px2, -46 + py2], 6, 6); bar([-280 + px2, -46 + py2], [-150 + px2, -50], 5, 5); bar([-150 + px2, -50], [-100, -50], 4, 4); for (const w of [-182, -280, -378]) dot(w + px2, -46 + py2, 9, 1);
    mx.restore();
  }
  // a horseless carriage of the 1890s in side view, without anybody in it. X is its front, Y the ground
  const CART = 372;
  function carriage(X, Y, s, far, dir, t) {
    mx.save(); mx.translate(X, Y); mx.scale(s * dir, s); mx.lineCap = 'round'; const bob = Math.sin(far / 38) * 2.5, path = (w, a, f) => { mx.strokeStyle = ink(a); mx.lineWidth = w; mx.beginPath(); f(); mx.stroke(); };
    // puffs from the little engine
    for (let i = 0; i < 9; i++) { const k = (i + far / 40 % 1) / 9, n = Math.floor(far / 40) - i; dot(-372 - k * 300, -112 - k * 62 - Math.sin(n * 2.4) * 12 * k, 9 + k * 27, .8 * (1 - k)); }
    mx.translate(0, bob);
    // springs and frame
    for (const [c, y] of [[-62, -62], [-284, -82]]) { path(5, .9, () => { mx.moveTo(c - 44, y - 30); mx.quadraticCurveTo(c, y - 8, c + 44, y - 30); }); path(5, .9, () => { mx.moveTo(c - 44, y - 30); mx.quadraticCurveTo(c, y - 50, c + 44, y - 30); }); }
    path(10, 1, () => { mx.moveTo(-350, -112); mx.lineTo(-196, -112); mx.quadraticCurveTo(-176, -112, -170, -100); mx.quadraticCurveTo(-164, -90, -146, -92); mx.lineTo(-40, -96); });
    // engine box with slots, and its flywheel
    { const g = mx.createLinearGradient(0, -182, 0, -112); g.addColorStop(0, ink(1)); g.addColorStop(1, ink(.5)); mx.fillStyle = g; mx.beginPath(); mx.moveTo(-262, -112); mx.lineTo(-262, -184); mx.quadraticCurveTo(-352, -184, -358, -112); mx.fill(); hole(() => { for (let i = 0; i < 4; i++) mx.fillRect(-332 + i * 17, -160, 7, 34); }); }
    // seat: a curved box, a buttoned cushion and back
    mx.fillStyle = ink(.72); mx.beginPath(); mx.moveTo(-268, -112); mx.lineTo(-262, -168); mx.lineTo(-146, -168); mx.quadraticCurveTo(-150, -124, -182, -106); mx.fill(); path(5, 1, () => { mx.moveTo(-262, -168); mx.lineTo(-146, -168); mx.quadraticCurveTo(-150, -124, -182, -106); });
    mx.fillStyle = ink(1); bar([-250, -180], [-158, -180], 12, 12); bar([-256, -184], [-274, -246], 14, 11); hole(() => { for (let i = 0; i < 4; i++) dot(-238 + i * 24, -181, 3.4, 1); });
    // folding hood with its ribs
    mx.fillStyle = ink(.62); mx.beginPath(); mx.moveTo(-262, -196); mx.quadraticCurveTo(-322, -262, -284, -312); mx.quadraticCurveTo(-226, -342, -136, -316); mx.lineTo(-140, -300); mx.quadraticCurveTo(-176, -262, -236, -190); mx.fill();
    path(7, 1, () => { mx.moveTo(-262, -196); mx.quadraticCurveTo(-322, -262, -284, -312); mx.quadraticCurveTo(-226, -342, -136, -316); mx.lineTo(-140, -298); }); for (const [a, b] of [[-284, -312], [-234, -325], [-184, -324]]) path(4.5, 1, () => { mx.moveTo(-258, -200); mx.lineTo(a, b); });
    // curled dashboard, steering tiller and brass lamp
    path(10, 1, () => { mx.moveTo(-50, -98); mx.quadraticCurveTo(-34, -142, -44, -178); mx.quadraticCurveTo(-50, -196, -66, -190); });
    path(6, 1, () => { mx.moveTo(-96, -98); mx.lineTo(-104, -196); mx.quadraticCurveTo(-108, -212, -142, -208); }); dot(-146, -208, 7, 1);
    beam(-8, -160, -142, 70, 290);
    box(-30, -164, 22, 30, 1); mx.fillStyle = ink(1); mx.beginPath(); mx.moveTo(-34, -164); mx.lineTo(-19, -180); mx.lineTo(-4, -164); mx.fill(); dot(-19, -184, 4, 1); path(4, 1, () => { mx.moveTo(-40, -150); mx.lineTo(-28, -150); });
    mx.translate(0, -bob);
    spoked(far, -62, 50, 7, 1); spoked(far, -284, 70, 8, 1);
    // mudguards
    path(7, 1, () => { mx.arc(-62, -50, 60, Math.PI * 1.12, Math.PI * 1.8); }); path(7, 1, () => { mx.arc(-284, -70, 81, Math.PI * 1.1, Math.PI * 1.9); });
    mx.restore();
  }
  // an hourglass: the sand runs down, then it turns over and starts again. It leans toward the pointer; 100 units is half its height
  let lean = 0;
  function hourglass(X, Y, s, t) {
    const RUNS = 11, TURN = 1.5, c = still ? 4 : t % (RUNS + TURN), k = Math.min(1, c / RUNS), q = clamp((c - RUNS) / TURN), turn = q * q * (3 - 2 * q) * Math.PI, f = still ? 0 : t;
    lean += ((px < -9e3 ? 0 : Math.max(-1, Math.min(1, (px - X) / (s * 260)))) - lean) * (still ? 0 : 1 - .9 ** fade);
    mx.save(); mx.translate(X, Y + Math.sin(f * 1.1) * 6 * s); mx.scale(s, s); mx.rotate(lean * .28 + Math.sin(f * .7) * .05 + turn);
    const w = y => { const u = Math.abs(y) / 78; return 4.5 + 47 * Math.sin(Math.min(1, u * 1.45) * Math.PI / 2) ** 1.35; }, side = (from, to, e = 0) => { mx.beginPath(); for (let i = 0; i <= 20; i++) { const y = L(from, to, i / 20); mx[i ? 'lineTo' : 'moveTo'](-w(y) - e, y); } for (let i = 20; i >= 0; i--) { const y = L(from, to, i / 20); mx.lineTo(w(y) + e, y); } mx.closePath(); };
    mx.fillStyle = ink(.95); side(-80, 80, 3.5); mx.fill(); hole(() => { side(-79, 79, 0); mx.fill(); }); mx.fillStyle = ink(.13); side(-79, 79, 0); mx.fill();
    // sand: what leaves the top is what lies below
    mx.save(); side(-79, 79, -1.5); mx.clip(); const top = -66 * Math.sqrt(1 - k); mx.fillStyle = ink(1); if (k < 1) { mx.beginPath(); mx.moveTo(-60, top - 5); mx.quadraticCurveTo(0, top + 15 * (1 - k * .5), 60, top - 5); mx.lineTo(60, 0); mx.lineTo(-60, 0); mx.fill(); }
    const pile = 79 - 50 * Math.sqrt(k); mx.beginPath(); mx.moveTo(-60, 80); mx.lineTo(-60, pile + 20); mx.quadraticCurveTo(-12, pile + 6, 0, pile - 12 * Math.min(1, k * 6)); mx.quadraticCurveTo(12, pile + 6, 60, pile + 20); mx.lineTo(60, 80); mx.fill();
    if (k < 1) { box(-2.4, -6, 4.8, pile + 4, .9); for (let i = 0; i < 7; i++) { const u = (f * 1.7 + i * .37) % 1; dot(Math.sin(i * 9.1) * 16 * u, pile - 8 - Math.sin(u * Math.PI) * 11, 2.2, .9); } } mx.restore();
    // glints, plates and posts
    mx.strokeStyle = ink(.55); mx.lineWidth = 3; for (const g of [-1, 1]) { mx.beginPath(); mx.arc(-4, g * 52, 34, Math.PI - .5, Math.PI + .6); mx.stroke(); }
    for (const g of [-1, 1]) { mx.fillStyle = ink(.8); box(g * 64 - 4.5, -84, 9, 168, .8); for (const y of [-42, 0, 42]) dot(g * 64, y, 8, 1); box(-76, g * 87 - 6, 152, 12, 1); box(-62, g * 97 - 5, 124, 10, .6); }
    mx.restore();
  }
  // a floating pocket watch that shows the visitor's real time; 100 units is its radius
  let fx = 0, fy = 0;
  function watch(X, Y, s, t) {
    const f = still ? 0 : t, far = px < -9e3, R = s * 100, pull = d => Math.max(-1, Math.min(1, d)), ease = still ? 0 : 1 - .86 ** fade;
    // it turns and drifts toward the pointer, slowly, but never onto the words or the menu
    if (scene !== 'hole') {
    fx += ((far ? 0 : pull((px - X) / (R * 2.2))) - fx) * ease; fy += ((far ? 0 : pull((py - Y) / (R * 1.5))) - fy) * ease;
    const go = W < 900 ? R * .1 : R * .35; X += fx * (fx < 0 && W >= 900 ? Math.min(go, Math.max(0, X - R * 1.1 - 640)) : go); Y += fy * (fy < 0 && W >= 900 ? Math.min(go, Math.max(0, Y - R * 1.75 - 60)) : go); }
    const yaw = Math.sin(f * .55) * .15 + fx * .75, pitch = Math.sin(f * .43) * .1 + fy * .75, roll = -.14 + Math.sin(f * .8) * .09 + fx * fy * .18, up = Math.sin(f * 1.1) * 9, d = new Date(), sec = d.getSeconds() + d.getMilliseconds() / 1000, min = d.getMinutes() + sec / 60, hour = d.getHours() % 12 + min / 60;
    mx.save(); mx.translate(X, Y + up * s); mx.scale(s, s); mx.rotate(roll); mx.scale(1, Math.cos(pitch));
    // the chain drifts behind it, as if there were no gravity
    for (let i = 1; i < 17; i++) { const k = i / 16, a = f * .9 - i * .42, cx = k * 118 + Math.sin(a) * 15 * k, cy = -150 - Math.sin(k * 2.5) * 34 + k * k * 62 + Math.cos(a) * 11 * k; mx.fillStyle = ink(i % 2 ? 1 : .7); mx.beginPath(); mx.ellipse(cx, cy, i % 2 ? 7.5 : 5.5, i % 2 ? 6.5 : 5, 0, 0, 7); mx.fill(); }
    mx.strokeStyle = ink(1); mx.lineWidth = 7; mx.beginPath(); mx.ellipse(0, -134, 19 * Math.cos(yaw), 17, 0, 0, 7); mx.stroke();
    mx.fillStyle = ink(.75); mx.fillRect(-10, -121, 20, 20);
    // the case: its side shows a little when it turns
    const disc = (x, r, a, y = 0) => { mx.fillStyle = ink(a); mx.beginPath(); mx.ellipse(x, y, r * Math.cos(yaw), r, 0, 0, 7); mx.fill(); }, cut = (x, r) => { mx.globalCompositeOperation = 'destination-out'; disc(x, r, 1); mx.globalCompositeOperation = 'source-over'; };
    for (const k of [1, .5]) disc(-Math.sin(yaw) * 30 * k, 101, .5, -Math.sin(pitch) * 30 * k); cut(0, 104); disc(0, 102, 1); cut(0, 90); disc(0, 90, .45); cut(0, 84); disc(0, 84, .12);
    mx.translate(Math.sin(yaw) * 7, Math.sin(pitch) * 7); mx.scale(Math.cos(yaw), 1);
    const line = (a, from, to, w0, w1, c) => { mx.fillStyle = ink(c); const q = k => [Math.sin(a) * k, -Math.cos(a) * k]; bar(q(from), q(to), w0, w1); };
    for (let i = 0; i < 12; i++) i % 3 ? line(i / 12 * T, 73, 76, 2.6, 2.6, .6) : line(i / 12 * T, 64, 75, 4, 4, .8);
    line(hour / 12 * T, -10, 42, 8, 6, 1); line(min / 60 * T, -12, 64, 6, 4.5, 1); line(sec / 60 * T, -22, 70, 3.4, 2.8, .8);
    mx.fillStyle = ink(1); mx.beginPath(); mx.arc(0, 0, 10, 0, 7); mx.fill(); mx.restore();
  }
  // the games page: one big picture built from the field's own cells; picking a game sends the carriage across it
  function gallery() {
    const main = document.querySelector('main.games'), art = [...main.querySelectorAll('.game')], img = art.map(a => a.querySelector('.shot img')), ja = document.documentElement.lang === 'ja';
    const id = art.map(a => a.querySelector('.play').getAttribute('href').replace(/\W*(.*?)\W*$/, '$1')), lay = document.createElement('canvas'), lx = lay.getContext('2d'), lo = document.createElement('canvas'), ox = lo.getContext('2d');
    let now = Math.max(0, id.indexOf(location.hash.slice(1))), R, c0, r0, nc, nr, show, at, edge, k, run = null, ready = false, clock = 0;
    main.classList.add('stage');
    const pick = document.createElement('div'); pick.className = 'pick'; pick.setAttribute('role', 'group'); pick.setAttribute('aria-label', ja ? 'ゲームを選ぶ' : 'Choose a game');
    const btn = art.map((a, i) => { const b = document.createElement('button'), m = new Image(), n = document.createElement('span'); b.type = 'button'; m.src = img[i].getAttribute('src'); m.alt = ''; m.width = 1344; m.height = 756; n.textContent = a.querySelector('h2').textContent; b.append(m, n); b.onclick = () => go2(i); pick.append(b); return b; });
    main.append(pick);
    const mark = () => art.forEach((a, i) => { a.classList.toggle('on', i === now); btn[i].setAttribute('aria-pressed', i === now); });
    const start = dir => { if (still) { show.fill(now); at.fill(-9); go(); } else run = { t: clock, dir }; };
    function go2(i, dir) { if (i === now) return; dir ??= i > now ? 1 : -1; now = i; mark(); try { history.replaceState(null, '', '#' + id[i]); } catch {} ready = false; load(dir); }
    // the carriage waits until the picture is there
    function load(dir) { const n = now, ok = () => { if (n === now) { ready = true; start(dir); } }; if (img[n].complete && img[n].naturalWidth) ok(); else img[n].addEventListener('load', ok, { once: true }); }
    const step = d => go2((now + d + art.length) % art.length, d);
    addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!d || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); step(d); if (pick.contains(document.activeElement)) btn[now].focus(); });
    addEventListener('hashchange', () => { const i = id.indexOf(location.hash.slice(1)); if (i >= 0) go2(i); });
    art.forEach(a => { const f = a.querySelector('.shot'); let sx = null, moved = false;
      f.addEventListener('pointerdown', e => { sx = e.clientX; moved = false; });
      f.addEventListener('pointerup', e => { if (sx !== null && e.pointerType !== 'mouse' && Math.abs(e.clientX - sx) > 40) { moved = true; step(e.clientX < sx ? 1 : -1); } sx = null; });
      f.addEventListener('click', () => { if (!moved) a.querySelector('.play').click(); }); });
    for (const n of ['pointerup', 'pointercancel']) addEventListener(n, e => { if (e.pointerType !== 'mouse') px = -1e4; });
    mark();
    return {
      begin() { load(1); },
      place() {
        const o = cv.getBoundingClientRect(), q = art[now].querySelector('.shot').getBoundingClientRect(); c0 = Math.round((q.left - o.left) / cw); r0 = Math.round((q.top - o.top) / ch); nc = Math.min(cols - c0, Math.round(q.width / cw)); nr = Math.min(rows - r0, Math.round(q.height / ch));
        R = { x: c0 * cw, y: r0 * ch, w: nc * cw, h: nr * ch }; lay.width = Math.round(R.w * dpr); lay.height = Math.round(R.h * dpr); lo.width = nc; lo.height = nr;
        const n = nc * nr, old = show && !run && show[show.length >> 1] === now; show = new Int8Array(n).fill(old ? now : -1); at = new Float32Array(n).fill(-9); k = new Float32Array(n); edge = new Float32Array(n);
        // the picture's border breaks up into loose characters
        const z = Math.max(.4, Math.min(1, R.w / 850));
        for (let j = 0, i = 0; j < nr; j++) for (let c = 0; c < nc; c++, i++) { const d = Math.min((c + .5) * cw, R.w - (c + .5) * cw, (j + .5) * ch * 1.9, (R.h - (j + .5) * ch) * 1.9), b = base[(j + r0) * cols + c + c0], e = b * 7.13 % 1; edge[i] = d > (8 + b * 30) * z ? 2 : d > e * 20 * z ? 1 : 0; }
        if (ready && !run && !old) start(1);
      },
      // draws the carriage, if it is running
      shape(t) {
        clock = t; if (!run) return false; const f = (t - run.t) / 1.15, s = R.h / 400, m = (CART + 120) * s; if (f >= 1) { for (let i = 0; i < show.length; i++) if (show[i] !== now) { show[i] = now; at[i] = t; } run = null; return false; }
        const go = (R.w + m) * f, X = run.dir > 0 ? R.x + go : R.x + R.w - go; carriage(X, R.y + R.h * .92, s, go / s, run.dir, t);
        // the picture changes in a quick sweep of its own, ahead of the carriage
        for (let j = 0, i = 0; j < nr; j++) for (let c = 0; c < nc; c++, i++) if (show[i] !== now) { const gap = (t - run.t) / .25 * (R.w + 90 * s) - (run.dir > 0 ? c * cw : R.w - c * cw) - base[(j + r0) * cols + c + c0] * 90 * s; if (gap > 0) { show[i] = now; at[i] = t; } }
        return true;
      },
      // how much of a cell the picture takes from the field
      cover(c, j) { c -= c0; j -= r0; if (c < 0 || j < 0 || c >= nc || j >= nr) return 0; const i = j * nc + c; return show[i] >= 0 && edge[i] ? 1 : 0; },
      paint(t, D, w2) {
        const gw = cw * dpr, gh = ch * dpr, seen = new Set(show);
        for (const g of seen) {
          if (g < 0 || !img[g].naturalWidth) continue; const M = ox.createImageData(nc, nr), todo = [];
          for (let j = 0, i = 0; j < nr; j++) for (let c = 0; c < nc; c++, i++) {
            if (show[i] !== g || !edge[i]) continue; const a = (j + r0) * cols + c + c0;
            if (D) { const o = (j + r0) * 2 * w2 + (c + c0) * 8 + 3; if (D[o] + D[o + 4] + D[o + w2] + D[o + w2 + 4] > 306) continue; }
            const dx = (c + c0) * cw - px, dy = (j + r0) * ch - py, near = Math.exp(-(dx * dx + dy * dy) / 5200) * 1.5, solid = edge[i] < 2 ? 0 : clamp((t - at[i] - .03 - base[a] * .12) / .1) * clamp(1.25 - near - base[a] * .25);
            M.data[i * 4 + 3] = 255 * (edge[i] < 2 ? .2 : .34 + .66 * solid); if (solid < .92) todo.push(c, j, a);
          }
          ox.putImageData(M, 0, 0); lx.globalCompositeOperation = 'source-over'; lx.clearRect(0, 0, lay.width, lay.height); lx.imageSmoothingEnabled = false; lx.drawImage(lo, 0, 0, lay.width, lay.height);
          for (let n = 0; n < todo.length; n += 3) { if (Math.random() < .05 * fade) glyph[todo[n + 2]] = Math.random() * CH.length; lx.drawImage(atlas, glyph[todo[n + 2]] * gw, N * gh, gw, gh, todo[n] * gw, todo[n + 1] * gh, gw, gh); }
          lx.globalCompositeOperation = 'source-in'; lx.imageSmoothingEnabled = true; lx.imageSmoothingQuality = 'high'; lx.drawImage(img[g], 0, 0, lay.width, lay.height); x.drawImage(lay, R.x * dpr, R.y * dpr);
        }
      }
    };
  }
  const RUN = 5.4, GAP = 3.6, FIRST = .3, CARS = 2;
  // about 30 pictures a second; fade scales the trail and flicker to real time, so they don't speed up with the frame rate
  let fade = 1, was = 0;
  function frame(t) {
    fade = Math.min(3, Math.max(0, t - was) * 24); was = t; const cool = .945 ** fade;
    mx.setTransform(1, 0, 0, 1, 0, 0); mx.clearRect(0, 0, mk.width, mk.height); mx.setTransform(2 / cw, 0, 0, 2 / ch, 0, 0);
    let on = true;
    let hx = 0, hy = 0, hr = 1;
    if (G) on = G.shape(t);
    else if (scene === 'glass') { const m = W < 900, r = m ? Math.min(W * .3, 135) : Math.min(W * .16, H * .31, 290); hourglass(W * (m ? .5 : .77), m ? H - r * 1.1 - 26 : H * .55, r / 100, t); }
    else if (scene === 'watch') { const m = W < 900, r = m ? Math.min(W * .28, 125) : Math.min(W * .15, H * .25, 260); watch(m ? W * .48 : Math.max(W * .71, Math.min(W * .76, 640 + r * 1.1)), m ? H - r * 1.35 - 12 : H * .58, r / 100, t); }
    else if (scene === 'hole') { const m = W < 900, f = still ? .25 : t / 4.2 % 1; hx = W * (m ? .5 : .72); hy = H * (m ? .74 : .52); hr = m ? W * .5 : Math.min(W * .3, H * .5); const s = S * 1.5 * (1 - f) ** 1.4 * clamp(f * 9), a = f * 7; if (s > .05) { mx.save(); mx.translate(hx + Math.cos(a) * hr * .45 * (1 - f), hy + Math.sin(a) * hr * .4 * (1 - f)); mx.rotate(a * .8); watch(0, 0, s, t); mx.restore(); } }
    else { const k = S * (W < 600 ? .8 : .62), len = LOCO + CARS * CAR, all = W + (len + 60) * k, u = t - FIRST, n = Math.floor(u / (RUN + GAP)), v = u - n * (RUN + GAP), go = still ? W * (W < 600 ? .95 : .8) : all * v / RUN, dir = !still && n % 2 ? -1 : 1; on = still || u > 0 && v < RUN; if (on) train(dir > 0 ? go : W - go, H * (W < 600 ? .6 : .74), k, go / k, dir, CARS, t); }
    const D = on ? mx.getImageData(0, 0, mk.width, mk.height).data : null, w2 = mk.width * 4;
    x.fillStyle = '#000'; x.fillRect(0, 0, cv.width, cv.height);
    const gw = cw * dpr, gh = ch * dpr;
    for (let j = 0, i = 0; j < rows; j++) for (let c = 0; c < cols; c++, i++) {
      let m = 0; if (D) { const o = j * 2 * w2 + c * 8 + 3; m = (D[o] + D[o + 4] + D[o + w2] + D[o + w2 + 4]) / 1020; if (G && calm[i] < .2) m = 0; }
      if (m > .3) { heat[i] = 1; } else heat[i] *= cool;
      // slow bands of light, like a hand-held sheet of metal
      const b = base[i], band = Math.sin(c * cw * .0042 + j * ch * .0068 - t * .32) * .5 + .5, sheen = band ** 7 * .34, dx = c * cw - px, dy = j * ch - py, near = Math.exp(-(dx * dx + dy * dy) / 16000) * .45;
      let v = m > .3 ? .25 + .75 * m : b * .2 + sheen * (.45 + b * .55) + near * (.4 + b * .6) + heat[i] * .46 * (.3 + b * .7);
      if (m <= .3) {
        if (scene === 'hole') { const ax = c * cw - hx, ay = j * ch - hy, d = Math.hypot(ax, ay) / hr, w = Math.sin(Math.log(d + .02) * 7 + t * 2.4 + Math.atan2(ay, ax) * 2); v = v * clamp(d * 1.3 - .25) + Math.max(0, w) ** 2 * (.25 + b * .55) * clamp(d * 3 - .3) * clamp(1.7 - d * 1.15); }
        if (calm) v *= calm[i]; if (G && G.cover(c, j)) v = 0;
      }
      if (m > .3) { x.fillStyle = `rgba(214,255,251,${(.3 * m).toFixed(2)})`; x.fillRect(c * gw, j * gh, gw + 1, gh + 1); } else if (m > .02) v *= .3;
      const l = Math.min(N, v * N + .35) | 0; if (l < 1) continue;
      if (Math.random() < (m > .3 ? .12 : .004 + heat[i] * .1) * fade) glyph[i] = Math.random() * CH.length;
      // emerald drifts through the turquoise, and moving things leave an emerald trail
      const em = Math.sin(c * cw * .0051 - j * ch * .0074 + t * .21) + (b - .5) * 1.1 + heat[i] * 1.6 > .55 ? N + 1 : 0;
      x.drawImage(atlas, glyph[i] * gw, (l + em) * gh, gw, gh, c * gw, j * gh, gw, gh);
    }
    if (G) G.paint(t, D, w2);
  }
  window.fieldAt = t => { frame(t); }; // draws one moment, for screenshots
  let t0 = null, last = -1, see = true, raf = 0;
  const loop = now => { raf = 0; if (!see || document.hidden) return; t0 ??= now; const t = (now - t0) / 1000; if (t - last > .03) { last = t; frame(t); } raf = requestAnimationFrame(loop); }, go = () => { if (still) frame(0); else if (!raf) raf = requestAnimationFrame(loop); };
  addEventListener('resize', () => { const w = W, h = H, r = cv.getBoundingClientRect(); if (r.width != w || Math.abs(r.height - h) > 1) { size(); go(); } });
  addEventListener('pointermove', e => { const r = cv.getBoundingClientRect(); px = e.clientX - r.left; py = e.clientY - r.top; }, { passive: true });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) go(); });
  new IntersectionObserver(e => { see = e[0].isIntersecting; if (see) go(); }).observe(cv);
  if (scene === 'games') G = gallery();
  if (still && scene === 'watch') setInterval(go, 2e4);
  size(); if (G) G.begin(); go(); document.fonts?.load('700 12px "Martian Mono"').then(() => { size(); go(); }).catch(() => {});
})();
