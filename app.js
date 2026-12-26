(function () {
  const C = window.INVITE, $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)];
  const Q = new URLSearchParams(location.search), theme = document.documentElement.dataset.theme;
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;

  // ---- المشهد ----
  const hero = $('#hero');
  hero.innerHTML = Scene.HTML + '<button class="open-btn" id="open" aria-label="افتح الدعوة"><span>اضغط على الختم لفتح الدعوة</span></button>';
  hero.querySelector('.card-in').innerHTML = `<p class="bism">بسم الله الرحمن الرحيم</p><p class="occ gold">عقد قران</p>
    <h1 class="names"><span class="m">محمود</span><span class="amp">&amp;</span>رشا</h1><p class="date">الجمعة 22 يناير 2027</p><p class="down">اسحب لأعلى لتفاصيل الدعوة</p>`;
  Scene.mount(hero, theme); Scene.setEnvelope(hero, 0);
  const cv = hero.querySelector('.dust');
  let seen = true;
  new IntersectionObserver((e) => { seen = e[0].isIntersecting; }).observe(hero);
  (function tick(ms) {
    if (seen) { Scene.dust(cv, (ms || 0) / 1000, theme); if (!calm) Scene.sway(hero, (ms || 0) / 1000); }
    if (!calm) requestAnimationFrame(tick);
  })(0);

  // ---- فتح الظرف ----
  $('#open').onclick = function () {
    this.remove(); startSong();
    const D = calm ? 1 : 5200, t0 = performance.now();
    (function step(now) {
      const p = Math.min(1, Math.max(0, (now - t0) / D)); Scene.setEnvelope(hero, p);
      if (p < 1) return requestAnimationFrame(step);
      hero.querySelectorAll('.pocket,.liner,.f-t,.glow').forEach((e) => { e.style.display = 'none'; });
      document.body.classList.remove('locked');
      const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .08 });
      $$('.rv').forEach((e) => io.observe(e));
    })(t0);
  };

  // ---- اختيار الستايل للعميل: ?preview ----
  if (Q.has('preview')) {
    const nav = document.createElement('nav'); nav.className = 'pick'; nav.setAttribute('aria-label', 'الستايل');
    [['burgundy', 'نبيتي'], ['sage', 'زيتوني'], ['midnight', 'ليلي'], ['gold', 'دهبي']].forEach(([k, l]) => {
      const a = document.createElement('a'); a.href = '?preview&v=' + k; a.textContent = l; if (k === theme) a.setAttribute('aria-current', 'page'); nav.append(a);
    });
    document.body.append(nav);
  }
})();
