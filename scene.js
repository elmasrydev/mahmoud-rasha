// المشهد المشترك بين الصفحة والريل: الظرف + الكارت
(function () {
  const THEMES = ['burgundy', 'sage', 'midnight', 'gold'];
  const ARCH = {
    burgundy: 'M0,38C0,30 4,27 10,26C10,18 18,13 28,13C32,4 42,0 50,0C58,0 68,4 72,13C82,13 90,18 90,26C96,27 100,30 100,38L100,162C100,170 96,173 90,174C90,182 82,187 72,187C68,196 58,200 50,200C42,200 32,196 28,187C18,187 10,182 10,174C4,173 0,170 0,162Z',
    sage: 'M0,46C0,16 22,0 50,0C78,0 100,16 100,46L100,154C100,184 78,200 50,200C22,200 0,184 0,154Z',
    midnight: 'M0,48C0,31 13,23 29,16C40,11 46,7 50,0C54,7 60,11 71,16C87,23 100,31 100,48L100,194Q100,200 94,200L6,200Q0,200 0,194Z',
    gold: 'M0,50C0,20 22,0 50,0C78,0 100,20 100,50L100,194Q100,200 94,200L6,200Q0,200 0,194Z',
  };
  const clamp = (x) => Math.min(1, Math.max(0, x));
  const seg = (p, a, b) => clamp((p - a) / (b - a));
  const io = (x) => (x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
  const out = (x) => 1 - Math.pow(1 - x, 3);
  // مثلث برأس مستدير كنقاط clip-path
  function flap(a, tip, b, r) {
    const l = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
    const s = l(tip, a, r), e = l(tip, b, r), pts = [a];
    for (let i = 0; i <= 14; i++) { const t = i / 14; pts.push(l(l(s, tip, t), l(tip, e, t), t)); }
    pts.push(b);
    return 'polygon(' + pts.map((p) => p.map((n) => n.toFixed(2) + '%').join(' ')).join(',') + ')';
  }
  const HTML = `
    <div class="spray c1"></div><div class="spray c2"></div><div class="spray s1"></div><div class="spray s2"></div>
    <canvas class="dust"></canvas>
    <div class="liner"></div>
    <div class="card"><div class="card-bg"></div><div class="card-in"></div></div>
    <div class="pocket"><div class="flap f-l"><i></i></div><div class="flap f-r"><i></i></div><div class="flap f-b"><i></i></div></div>
    <div class="glow"></div>
    <div class="flap f-t"><i></i><div class="seal"></div></div>`;
  function mount(hero, theme) {
    const d = ARCH[theme];
    hero.querySelector('.card-bg').innerHTML =
      `<svg viewBox="0 0 100 200" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="cg" x1="0" y1="0" x2=".4" y2="1"><stop offset="0" stop-color="#fffaf0"/><stop offset="1" stop-color="#f2e7d5"/></linearGradient></defs>
      <path d="${d}" fill="url(#cg)"/><path d="${d}" class="ln a" transform="translate(50 100) scale(.955 .972) translate(-50 -100)"/><path d="${d}" class="ln b" transform="translate(50 100) scale(.925 .953) translate(-50 -100)"/></svg>`;
    const set = (q, v) => { const e = hero.querySelector(q); e.style.clipPath = v; e.style.webkitClipPath = v; };
    set('.f-l i', flap([0, 0], [55, 46], [0, 100], .05));
    set('.f-r i', flap([100, 0], [45, 46], [100, 100], .05));
    set('.f-b i', flap([0, 100], [50, 41], [100, 100], .10));
    set('.f-t i', flap([0, 0], [50, 50], [100, 0], .10));
  }
  // p من 0 (مقفول) إلى 1 (مفتوح بالكامل)
  function setEnvelope(hero, p) {
    const q = (s) => hero.querySelector(s);
    const press = Math.sin(Math.PI * seg(p, 0, .1)), open = io(seg(p, .08, .36));
    const rise = io(seg(p, .28, .72)), drop = io(seg(p, .5, .95)), bloom = out(seg(p, .62, 1));
    q('.f-t').style.transform = `perspective(1500px) rotateX(${(open * 178).toFixed(2)}deg)`;
    q('.f-t').style.filter = `brightness(${(1 - .45 * Math.sin(Math.PI * Math.min(1, open * 1.1))).toFixed(3)}) drop-shadow(0 3px 9px #3a241a80)`;
    q('.f-t').style.visibility = open > .55 ? 'hidden' : 'visible';
    q('.seal').style.transform = `translate(-50%,-50%) scale(${(1 - .07 * press).toFixed(3)})`;
    q('.glow').style.opacity = (Math.sin(Math.PI * seg(p, .02, .42)) * .95).toFixed(3);
    q('.card').style.transform = `translateY(${((1 - rise) * 52).toFixed(2)}%)`;
    q('.pocket').style.transform = q('.liner').style.transform = `translateY(${(drop * 108).toFixed(2)}%)`;
    hero.querySelectorAll('.spray').forEach((e) => {
      e.style.opacity = bloom.toFixed(3);
      e.style.setProperty('--grow', (.82 + .18 * bloom).toFixed(4));
    });
  }
  function sway(hero, t) {
    hero.querySelectorAll('.spray').forEach((e, i) => e.style.setProperty('--sway', (Math.sin(t * .7 + i * 1.7) * .8).toFixed(3) + 'deg'));
  }
  // غبار دهبي (ونجوم في تصميم الليل): دالة في الزمن فقط، عشان الريل يطلع ثابت
  function dust(cv, t, theme) {
    const w = cv.clientWidth, h = cv.clientHeight, k = Math.min(2, window.devicePixelRatio || 1);
    if (cv.width !== Math.round(w * k) || cv.height !== Math.round(h * k)) { cv.width = Math.round(w * k); cv.height = Math.round(h * k); }
    const g = cv.getContext('2d'); g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, w, h);
    const R = (i, s) => { const x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return x - Math.floor(x); };
    if (theme === 'midnight') for (let i = 0; i < 90; i++) {
      g.globalAlpha = .25 + .6 * Math.pow(.5 + .5 * Math.sin(t * (.6 + R(i, 1) * 1.6) + i), 2);
      g.fillStyle = '#fff4d6'; g.beginPath(); g.arc(R(i, 2) * w, R(i, 3) * h, .5 + R(i, 4) * 1.1, 0, 7); g.fill();
    }
    for (let i = 0; i < 26; i++) {
      const sp = 8 + R(i, 5) * 16, y = h - ((R(i, 6) * h + t * sp) % (h + 20)) + 10, x = R(i, 7) * w + Math.sin(t * .5 + i) * 12;
      g.globalAlpha = .2 + .5 * Math.abs(Math.sin(t * .9 + i * 2)); g.fillStyle = theme === 'gold' ? '#fffbe8' : '#e9c67e';
      g.beginPath(); g.arc(x, y, .7 + R(i, 8) * 1.5, 0, 7); g.fill();
    }
  }
  window.Scene = { THEMES, HTML, mount, setEnvelope, sway, dust, seg, io, out };
})();
