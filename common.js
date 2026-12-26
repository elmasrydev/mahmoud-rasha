// مشترك بين كل نسخ الصفحة: الأغنية، العداد، اللوكيشن، التقويم، تأكيد الحضور
(function () {
  const C = window.INVITE, $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)];
  const store = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} } };

  // ---- الأغنية ----
  const song = $('#song'), mus = $('#mus');
  const icon = () => mus.querySelector('path').setAttribute('d', song.paused ? 'M7 4l13 8-13 8z' : 'M6 4h4v16H6zM14 4h4v16h-4z');
  song.addEventListener('play', icon); song.addEventListener('pause', icon); icon();
  mus.onclick = () => { if (song.paused) song.play().catch(() => {}); else song.pause(); };
  let resume = false;
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { resume = !song.paused; song.pause(); } else if (resume) song.play().catch(() => {});
  });

  window.startSong = () => { song.play().catch(() => {}); mus.hidden = false; };

  // ---- العداد ----
  const cells = $$('#cd b'), start = new Date(C.startUTC), end = new Date(C.endUTC);
  (function cd() {
    const s = Math.max(0, Math.floor((start - Date.now()) / 1000));
    [Math.floor(s / 86400), Math.floor(s / 3600) % 24, Math.floor(s / 60) % 60, s % 60].forEach((v, i) => { cells[i].textContent = v; });
    if (s) setTimeout(cd, 1000);
  })();

  // ---- اللوكيشن والتقويم ----
  $('#map').href = C.mapUrl;
  const z = (d) => d.toISOString().replace(/[-:]|\.\d{3}/g, '');
  $('#gcal').href = 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent(C.title) +
    '&dates=' + z(start) + '/' + z(end) + '&ctz=Africa/Cairo&location=' + encodeURIComponent(C.place) + '&details=' + encodeURIComponent('اللوكيشن: ' + C.mapUrl);

  // ---- تأكيد الحضور ----
  const KEY = 'mr_rsvp', form = $('#form'), done = $('#done'), err = $('#err'), g = $('#guests'), name = $('#name'), send = $('#send');
  let going = null, saved = null;
  try { saved = JSON.parse(store.get(KEY)); } catch (e) {}
  const id = (saved && saved.id) || (Date.now().toString(36) + Math.random().toString(36).slice(2, 10));
  const digits = (s) => String(s).replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/\D/g, '');
  const count = () => Number(digits(g.value) || 0);
  const people = (n) => (n === 1 ? 'فرد واحد' : n === 2 ? 'فردين' : n <= 10 ? n + ' أفراد' : n + ' فرد');
  const total = () => { $('#total').textContent = 'الإجمالي معاك: ' + people(count() + 1); };
  function choose(a) {
    going = a; err.textContent = '';
    $$('.choice button').forEach((b) => b.setAttribute('aria-checked', String(b.dataset.a === a)));
    $('#more').hidden = false; $('#gBox').hidden = a !== 'yes'; $('#nBox').hidden = a !== 'no'; total();
  }
  $$('.choice button').forEach((b) => { b.onclick = () => choose(b.dataset.a); });
  $$('.step button').forEach((b) => { b.onclick = () => { g.value = Math.max(0, count() + Number(b.dataset.d)); total(); }; });
  g.oninput = total; g.onblur = () => { g.value = count(); total(); };
  name.oninput = () => { err.textContent = ''; };
  function finish(r, focus) {
    const yes = r.attending === 'yes', first = r.name.split(' ')[0];
    $('#dT').textContent = yes ? 'مستنيينك يا ' + first : 'شكرًا يا ' + first;
    $('#dP').textContent = yes ? (C.rsvpEndpoint ? 'سجّلنا حضورك، والإجمالي ' : 'الإجمالي ') + people(r.guests + 1) + '.' : 'هتوحشنا، ودعواتك لنا بالبركة.';
    $('#cal').hidden = !yes; $('#demo').hidden = !!C.rsvpEndpoint;
    form.hidden = true; done.hidden = false; if (focus) done.focus({ preventScroll: true });
  }
  form.onsubmit = async (e) => {
    e.preventDefault(); err.textContent = '';
    const n = name.value.trim().replace(/\s+/g, ' ');
    if (!going) return;
    if (n.length < 2) { err.textContent = 'اكتب اسمك من فضلك'; name.focus(); return; }
    const r = { id, name: n, attending: going, guests: going === 'yes' ? count() : 0, note: going === 'no' ? $('#note').value.trim() : '' };
    send.disabled = true; send.textContent = 'جاري الإرسال…';
    try {
      if (C.rsvpEndpoint) {
        const ac = new AbortController(), to = setTimeout(() => ac.abort(), 25000);
        const res = await fetch(C.rsvpEndpoint, { method: 'POST', body: JSON.stringify(r), signal: ac.signal }).finally(() => clearTimeout(to));
        const j = await res.json(); if (!j.ok) throw new Error(j.error);
        store.set(KEY, JSON.stringify(r));
      }
      saved = r; finish(r, true);
    } catch (x) { err.textContent = 'الرد ما اتبعتش. اتأكد من الإنترنت وجرّب تاني.'; }
    send.disabled = false; send.textContent = 'إرسال';
  };
  $('#again').onclick = () => { done.hidden = true; form.hidden = false; name.value = saved.name; g.value = saved.guests; $('#note').value = saved.note || ''; choose(saved.attending); };
  if (saved && saved.name && C.rsvpEndpoint) finish(saved, false);

})();
