// نسخة الحرير: ظرف ← قماش ساتان بفيونكة ← الفيونكة تتفك ← القماش يتشق ← الكارت
(function () {
  const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)];
  const root = document.documentElement, theme = root.dataset.theme, Q = new URLSearchParams(location.search);
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const clamp = (x) => Math.min(1, Math.max(0, x)), seg = (t, a, b) => clamp((t - a) / (b - a));
  const io = (x) => (x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2), ios = (x) => x * x * (3 - 2 * x), out = (x) => 1 - Math.pow(1 - x, 3);
  const COLORS = { champagne: [.93, .83, .64], pearl: [.86, .79, .825], wine: [.56, .165, .25] };

  // ---- أجنحة الظرف ----
  function poly(before, a, tip, b, after, r) {
    const l = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t], s = l(tip, a, r), e = l(tip, b, r), pts = [...before, a];
    for (let i = 0; i <= 14; i++) { const t = i / 14; pts.push(l(l(s, tip, t), l(tip, e, t), t)); }
    return 'polygon(' + [...pts, b, ...after].map((p) => p.map((n) => n.toFixed(2) + '%').join(' ')).join(',') + ')';
  }
  const clip = (s, v) => { const e = $(s); e.style.clipPath = v; e.style.webkitClipPath = v; };
  clip('.f-l i', poly([], [0, 20], [54, 48], [0, 80], [], .04));
  clip('.f-r i', poly([], [100, 20], [46, 48], [100, 80], [], .04));
  clip('.f-b i', poly([[0, 100]], [0, 74], [50, 44], [100, 74], [[100, 100]], .12));
  clip('.f-t i', poly([[0, 0]], [0, 22], [50, 52], [100, 22], [[100, 0]], .12));

  // ---- القماش (WebGL) ----
  const FS = `precision highp float;
  uniform vec2 R; uniform float T,O,A; uniform vec3 C;
  float hs(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
  float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}
  float fb(vec2 p){return ns(p)*.6+ns(p*2.03+7.1)*.28+ns(p*4.1+3.7)*.12;}
  float W,V,yk;
  float edge(float dy){return W*pow(max(0.,1.-abs(dy)/V),1.12);}
  float ht(vec2 p){
    float ax=abs(p.x),sd=p.x<0.?-1.:1.,dy=p.y-yk,e=edge(dy),d=ax-e;
    vec2 q=vec2(p.x-sd*e*.85,p.y);
    float n=fb(q*1.7+vec2(3.+T*.03,1.)),m=fb(q*vec2(5.,3.)+n*2.+11.);
    float w=.5+.5*sin(7.*(q.x*.75+q.y*.62)+5.*n);
    float h=.030*pow(w,1.6)*(.25+n)+.012*m;
    vec2 g=vec2(max(sqrt(ax*ax+.0006)-W,0.),dy);float r=length(g),an=atan(g.y,g.x+.035);
    h+=.013*sin(an*13.+3.*n)*exp(-r*4.2);
    float bw=.022+.20*g.x*(1.-.55*g.x),s=dy/bw,b=max(0.,1.-s*s);
    h+=.034*pow(b,.8)+.0075*sin(s*8.5+3.*m)*b;
    float rd=clamp(d/.05,0.,1.),k=smoothstep(0.,.07,e);
    h+=k*.042*(sqrt(max(0.,1.-(1.-rd)*(1.-rd)))-1.);
    h+=k*.007*sin(d*95.+6.*m)*exp(-max(d,0.)*13.);
    return h;}
  void main(){
    vec2 p=vec2(gl_FragCoord.x/R.x-.5,(R.y-gl_FragCoord.y)/R.x);float H=R.y/R.x;yk=H*.5;
    W=.98*pow(O,.95);V=.03+H*(.62*O+1.5*O*O*O);
    float dy=p.y-yk,d=abs(p.x)-edge(dy);
    if(O>0.&&d<0.){float s=.42*exp(d*22.)*A;gl_FragColor=vec4(vec3(.10,.04,.03)*s,s);return;}
    float e=.0016,h=ht(p);vec2 dg=vec2(ht(p+vec2(e,0))-h,ht(p+vec2(0,e))-h)/e;
    vec3 N=normalize(vec3(-dg*1.55,1.)),L=normalize(vec3(-.42+.12*sin(T*.5),-.60,.68)),Hv=normalize(L+vec3(0,0,1));
    float df=max(dot(N,L),0.)/L.z,sp=max(dot(N,Hv),0.);
    float bw=.022+.20*max(abs(p.x)-W,0.),be=exp(-pow(dy/(bw*1.15),2.)*1.2);
    float under=exp(-pow((dy-bw*1.35)/(bw*.55+.01),2.))*.22;
    vec3 c=C*(.36+.64*pow(df,1.2))*(1.-under);
    c+=(pow(sp,9.)*.16+pow(sp,46.)*.24)*vec3(1.,.97,.93)*(.5+.5*C);
    c+=.018*cos(vec3(0.,2.1,4.2)+h*160.);
    float a=mix(.74,.985,clamp(be+pow(sp,30.)*.5+smoothstep(.07,0.,d)*smoothstep(0.,.07,edge(dy))*.8+(1.-df)*.5,0.,1.));
    a*=A*smoothstep(0.,.005,O>0.?d:1.);float s=O>0.?.42*A*smoothstep(.012,0.,d)*(1.-a):0.;
    gl_FragColor=vec4(min(c,1.)*a+vec3(.10,.04,.03)*s,a+s);}`;
  const cv = $('.cloth'), gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false });
  let U = null;
  if (gl) {
    const pr = gl.createProgram();
    [[gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0,1);}'], [gl.FRAGMENT_SHADER, FS]].forEach(([k, s]) => { const o = gl.createShader(k); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(o)); gl.attachShader(pr, o); });
    gl.linkProgram(pr);
    if (gl.getProgramParameter(pr, gl.LINK_STATUS)) {
      gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, 'a'); const loc = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
      U = {}; ['R', 'T', 'O', 'A', 'C'].forEach((n) => { U[n] = gl.getUniformLocation(pr, n); });
    }
  }
  function cloth(t, o, a) {
    if (!U) { cv.style.background = 'var(--satin)'; cv.style.opacity = a * (1 - o); return; }
    const k = Math.min(1.5, window.devicePixelRatio || 1), w = Math.round(cv.clientWidth * k), h = Math.round(cv.clientHeight * k);
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    gl.viewport(0, 0, w, h); gl.uniform2f(U.R, w, h); gl.uniform1f(U.T, t); gl.uniform1f(U.O, o); gl.uniform1f(U.A, a); gl.uniform3fv(U.C, COLORS[theme]);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  // ---- التسلسل بالثواني من لحظة الضغط ----
  const END = 9.6, el = {}; ['.f-t', '.seal', '.pocket', '.shade', '.bow', '.knot', '.txt', '.r .loop', '.r .tail', '.l .loop', '.l .tail'].forEach((s) => { el[s] = $(s); });
  const words = $$('.txt>*'), lag = .9 / Math.max(1, words.length - 1);
  function render(t) {
    const lift = ios(seg(t, .35, 2.5)), drop = io(seg(t, 1.5, 3.5));
    el['.f-t'].style.transform = `perspective(1300px) rotateX(${(lift * 112).toFixed(2)}deg)`;
    el['.f-t'].style.visibility = lift > .8 ? 'hidden' : 'visible';
    el['.f-t'].style.filter = `brightness(${(1 + .16 * Math.sin(Math.PI * seg(lift, 0, .5)) - .5 * seg(lift, .42, .8)).toFixed(3)}) drop-shadow(0 ${(4 + 26 * lift).toFixed(1)}px ${(8 + 22 * lift).toFixed(1)}px #2a14088c)`;
    el['.seal'].style.filter = `brightness(${(.9 + .28 * Math.sin(Math.PI * seg(lift, 0, .7))).toFixed(3)})`;
    el['.seal'].style.transform = `translate(-50%,-50%) scale(${(1 - .06 * Math.sin(Math.PI * seg(t, 0, .4))).toFixed(3)})`;
    el['.pocket'].style.transform = `translateY(${(drop * 82).toFixed(2)}%)`; el['.pocket'].style.visibility = drop >= 1 ? 'hidden' : 'visible';
    el['.shade'].style.opacity = (1 - ios(seg(t, 1.2, 3.6))).toFixed(3);
    // فك الفيونكة
    const u = seg(t, 4.3, 5.9), pull = (a, b) => ios(seg(u, a, b));
    const loop = (e, k, r0) => { e.style.transform = `translate(-4.3%,-50%) rotate(${(r0 + k * 26).toFixed(2)}deg) scale(${(1 - k * .94).toFixed(3)},${(1 - k * .72).toFixed(3)})`; e.style.opacity = 1 - seg(k, .86, 1); };
    const tail = (e, k, r0) => { e.style.transform = `translate(-8.6%,-4.3%) rotate(${(r0 - k * 34).toFixed(2)}deg) scale(${(1 - k * .7).toFixed(3)},${(1 - k * .93).toFixed(3)})`; e.style.opacity = 1 - seg(k, .84, 1); };
    const breathe = Math.sin(t * 1.3) * .8;
    loop(el['.r .loop'], pull(0, .46), -9 + breathe); loop(el['.l .loop'], pull(.12, .6), -7 - breathe);
    tail(el['.r .tail'], pull(.36, .82), 2 + breathe); tail(el['.l .tail'], pull(.52, 1), 7 - breathe);
    const o = ios(seg(t, 5.85, 8.1)), kn = seg(t, 5.5, 6.15);
    el['.knot'].style.transform = `translate(-50%,-50%) scale(${(1 - .55 * ios(kn)).toFixed(3)})`; el['.knot'].style.opacity = 1 - seg(kn, .45, 1);
    cloth(t, o, 1 - seg(o, .86, 1)); cv.style.visibility = el['.bow'].style.visibility = o >= 1 ? 'hidden' : 'visible';
    words.forEach((e, i) => { const x = out(seg(t, 7.5 + i * lag, 8.7 + i * lag)); e.style.opacity = x.toFixed(3); e.style.filter = x < 1 ? `blur(${((1 - x) * 5).toFixed(2)}px)` : 'none'; });
  }
  window.renderSilk = render; window.SILK_END = END;
  render(0);
  addEventListener('resize', () => { if (document.body.classList.contains('locked')) render(cur); });
  let cur = 0, skip = 1;
  function finish() {
    render(END); $$('.f-t,.pocket,.shade,.bow,.cloth').forEach((e) => e.remove()); $('#skip').remove();
    if (gl) { const x = gl.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); }
    document.body.classList.remove('locked');
    const ob = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); ob.unobserve(e.target); } }), { threshold: .12 });
    $$('.rv').forEach((e) => ob.observe(e)); fillScratch();
  }
  $('#open').onclick = function () {
    this.remove(); startSong(); $('#skip').hidden = false; $('#skip').onclick = () => { skip = 5; };
    if (calm) return finish();
    let last = performance.now();
    requestAnimationFrame(function step(now) {
      cur += Math.min(.05, Math.max(0, (now - last) / 1000)) * skip; last = now;
      if (cur >= END) return finish();
      render(cur); requestAnimationFrame(step);
    });
  };

  // ---- الخربشة ----
  const sc = $('#scratch canvas'), g = sc.getContext('2d'); let done = false, prev = null, moves = 0;
  function fillScratch() {
    const k = 2, w = sc.clientWidth, h = sc.clientHeight; if (!w || done) return; sc.width = w * k; sc.height = h * k; g.scale(k, k);
    const cs = getComputedStyle(root), a = cs.getPropertyValue('--satin').trim(), lg = g.createLinearGradient(0, 0, w, h);
    lg.addColorStop(0, '#fff8'); lg.addColorStop(.3, '#0001'); lg.addColorStop(.5, '#fff9'); lg.addColorStop(.72, '#0002'); lg.addColorStop(1, '#fff5');
    g.fillStyle = a; g.fillRect(0, 0, w, h); g.fillStyle = lg; g.fillRect(0, 0, w, h);
    g.fillStyle = cs.getPropertyValue('--cink'); g.textAlign = 'center'; g.direction = 'rtl'; g.font = "700 25px 'Aref Ruqaa'"; g.fillText('امسح بإصبعك', w / 2, h / 2 - 4); g.font = '18px Amiri'; g.fillText('لتعرف الموعد', w / 2, h / 2 + 26);
  }
  function reveal() { if (done) return; done = true; sc.style.opacity = 0; $('#scratch').classList.add('open'); $('#rev').hidden = true; setTimeout(() => sc.remove(), 900); }
  const at = (e) => { const r = sc.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  sc.onpointerdown = (e) => { prev = at(e); try { sc.setPointerCapture(e.pointerId); } catch (x) {} };
  sc.onpointermove = (e) => {
    if (!prev || done) return; const p = at(e); g.globalCompositeOperation = 'destination-out'; g.lineWidth = 44; g.lineCap = 'round'; g.beginPath(); g.moveTo(...prev); g.lineTo(...p); g.stroke(); prev = p;
    if (++moves % 8 === 0) { const d = g.getImageData(0, 0, sc.width, sc.height).data; let c = 0, n = 0; for (let i = 3; i < d.length; i += 4 * 97) { n++; if (d[i] < 40) c++; } if (c / n > .42) reveal(); }
  };
  sc.onpointerup = sc.onpointercancel = () => { prev = null; };
  $('#rev').onclick = reveal;

  if (Q.has('preview')) {
    const nav = document.createElement('nav'); nav.className = 'pick'; nav.setAttribute('aria-label', 'الستايل');
    [['champagne', 'دهبي'], ['pearl', 'لؤلؤي'], ['wine', 'نبيتي']].forEach(([k, l]) => { const a = document.createElement('a'); a.href = '?preview&v=' + k; a.textContent = l; if (k === theme) a.setAttribute('aria-current', 'page'); nav.append(a); });
    document.body.append(nav);
  }
})();
