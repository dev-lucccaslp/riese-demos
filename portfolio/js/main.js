// Portfólio "montado por agentes".
// Abertura: o time de agentes (os mesmos papéis do Orbion.ai) desenha o wireframe do hero, o Revisor aprova
// e uma linha de varredura troca o rascunho pelo site de verdade. Depois os agentes ficam na doca e voltam
// para "anotar" cada seção. Também: filtro de projetos, conversa de exemplo do Nexus e o fluxo de uma IA.
(function () {
  'use strict';
  window.__introOK = 1;
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const body = document.body, hero = $('.hero'), nav = $('.nav');
  const G = !!(window.gsap && window.ScrollTrigger);
  if (!G) { body.classList.remove('intro'); return; }
  gsap.registerPlugin(ScrollTrigger);
  const wait = ms => new Promise(r => setTimeout(r, ms));

  /* ---------- rolagem ---------- */
  let lenis = null;
  if (!RM && window.Lenis) {
    lenis = new Lenis({ duration: 1.05, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }
  const goTo = el => lenis ? lenis.scrollTo(el, { offset: el === hero ? 0 : -10, duration: 1.3 }) : el.scrollIntoView({ behavior: RM ? 'auto' : 'smooth' });
  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const id = a.getAttribute('href'), el = id.length > 1 && document.getElementById(id.slice(1));
    if (!el) return;
    e.preventDefault();
    if (!body.classList.contains('intro')) goTo(el);
  }));
  ScrollTrigger.create({ start: 60, end: 'max', onToggle: s => nav.classList.toggle('solid', s.isActive) });

  /* ---------- agentes ---------- */
  const AG = { receptor: ['Receptor', '#5B8CFF'], po: ['PO', '#B48CFF'], designer: ['Designer', '#FF6FAE'], dev: ['Dev', '#36D399'], revisor: ['Revisor', '#FFB020'] };
  const KEYS = Object.keys(AG);
  const ARROW = '<svg width="18" height="21" viewBox="0 0 18 21"><path d="M1.6 1.4v16.2l4.3-4.1 2.9 6.3 2.9-1.3-2.9-6.2 5.9-.2z" fill="currentColor" stroke="#0b0c0e" stroke-width="1.3" stroke-linejoin="round"/></svg>';
  function cursor(k, parent) {
    const el = document.createElement('div');
    el.className = 'cur';
    el.style.setProperty('--c', AG[k][1]);
    el.innerHTML = ARROW + '<span>' + AG[k][0] + '</span>';
    (parent || $('.cursors')).appendChild(el);
    return el;
  }
  const dots = $('.dk-dots'), say = $('.dk-say');
  KEYS.forEach(k => {
    const i = document.createElement('i');
    i.style.setProperty('--c', AG[k][1]); i.textContent = AG[k][0][0]; i.dataset.k = k;
    dots.appendChild(i);
  });
  function talk(k, txt) {
    if (txt) say.textContent = txt;
    const d = dots.querySelector('[data-k="' + k + '"]');
    if (d) { d.classList.remove('talk'); void d.offsetWidth; d.classList.add('talk'); }
  }

  /* ---------- abertura ---------- */
  let introDone = false;
  const heroImgs = $$('.h-ph img').filter(i => !i.closest('.h-lens'));
  let ready = false;
  const readyP = Promise.race([
    Promise.all(heroImgs.map(i => i.decode ? i.decode().catch(() => {}) : Promise.resolve())),
    wait(7000)
  ]).then(() => { ready = true; });

  // caixa do retrato (a pessoa, não a foto toda), calculada sobre o object-fit: cover
  function subjectBox() {
    const img = heroImgs[0], r = img.getBoundingClientRect(), hr = hero.getBoundingClientRect();
    const port = innerWidth / innerHeight < .9;
    const nw = img.naturalWidth || (port ? 1000 : 1920), nh = img.naturalHeight || (port ? 1206 : 1072);
    const s = Math.max(r.width / nw, r.height / nh), dw = nw * s, dh = nh * s;
    const [px, py] = getComputedStyle(img).objectPosition.split(' ').map(v => parseFloat(v) / 100);
    const ox = (r.width - dw) * (isNaN(px) ? .5 : px), oy = (r.height - dh) * (isNaN(py) ? .5 : py);
    const f = port ? [.08, .92, .06, 1] : [.4, .95, .06, 1];
    const x = Math.max(0, r.left - hr.left + ox + f[0] * dw), y = r.top - hr.top + oy + f[2] * dh;
    const w = Math.min(r.right - hr.left - 2, r.left - hr.left + ox + f[1] * dw) - x;
    const h = Math.min(r.bottom - hr.top - 2, r.top - hr.top + oy + f[3] * dh) - y;
    const el = $('.h-subj');
    Object.assign(el.style, { left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px' });
  }

  function buildWF() {
    const wf = $('.wf'), hr = hero.getBoundingClientRect(), out = {};
    wf.innerHTML = '';
    $$('[data-wf]').forEach(el => {
      const t = el.matches('.h-word') ? el.firstElementChild : el;
      const r = t.getBoundingClientRect();
      if (r.width < 4 || r.height < 4) return;
      const key = el.dataset.wf.split(' ')[0];
      const x = r.left - hr.left, y = r.top - hr.top, w = r.width, h = r.height;
      const b = document.createElement('div');
      b.className = 'wfb' + (y < 40 ? ' below' : '');
      Object.assign(b.style, { left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px' });
      b.innerHTML = '<i></i><i></i><i></i><i></i>';
      const lab = document.createElement('span');
      lab.className = 'wfl';
      lab.textContent = key + ' · ' + Math.round(w) + '×' + Math.round(h);
      b.appendChild(lab);
      const bar = (bx, by, bw, bh, rad) => {
        const s = document.createElement('span'); s.className = 'sk';
        Object.assign(s.style, { left: bx + 'px', top: by + 'px', width: Math.max(6, bw) + 'px', height: bh + 'px', borderRadius: (rad || 2) + 'px' });
        b.appendChild(s);
      };
      if (key === 'retrato.webp' || key === 'palavra') {
        b.insertAdjacentHTML('beforeend', '<svg><line x1="0" y1="0" x2="100%" y2="100%"/><line x1="100%" y1="0" x2="0" y2="100%"/></svg>');
      } else if (key === 'nav' || key === 'cta' || key === 'logo') {
        [...t.children].forEach(c => {
          const cr = c.getBoundingClientRect();
          if (cr.width < 2) return;
          bar(cr.left - r.left, cr.top - r.top + (key === 'cta' ? 0 : cr.height * .3), cr.width, key === 'cta' ? cr.height : cr.height * .4, key === 'cta' ? 4 : 2);
        });
        if (key === 'logo') bar(r.height + 6, r.height * .3, w - r.height - 8, r.height * .4);
      } else {
        const cs = getComputedStyle(t), lh = parseFloat(cs.lineHeight) || parseFloat(cs.fontSize) * 1.2;
        const n = Math.max(1, Math.round(h / lh)), th = Math.min(lh * .5, 34);
        for (let i = 0; i < n; i++) {
          const k = i === n - 1 && n > 1 ? .45 + Math.random() * .25 : .78 + Math.random() * .22;
          bar(0, i * (h / n) + (h / n - th) / 2, w * k, th);
        }
      }
      wf.appendChild(b);
      out[key] = { el: b, lab, x, y, w, h };
    });
    return out;
  }

  function finish() {
    body.classList.remove('intro');
    $('.cursors').innerHTML = '';
    gsap.set([nav, '.dock'], { clearProps: 'opacity' });
    hero.style.setProperty('--scan', '100%');
    lenis && lenis.start();
    introDone = true;
    ScrollTrigger.refresh();
  }

  function runIntro() {
    lenis && lenis.stop();
    scrollTo(0, 0);
    subjectBox();
    const B = buildWF();
    const W = innerWidth, H = innerHeight;
    const coarse = matchMedia('(pointer: coarse)').matches;
    $('.skip-intro').textContent = coarse ? 'toque para pular' : 'clique ou role para pular';
    const cur = {}, free = {};
    const from = { receptor: [-40, H * .3], po: [W * .3, -40], designer: [W + 40, H * .25], dev: [-40, H * .8], revisor: [W * .75, H + 40] };
    KEYS.forEach(k => { cur[k] = cursor(k); gsap.set(cur[k], { x: from[k][0], y: from[k][1] }); free[k] = 0; });
    const tl = gsap.timeline({ paused: true, onComplete: () => { finish(); talk('revisor', 'Revisor · aprovou o layout'); } });
    const plan = [['logo', 'receptor', .15], ['nav', 'receptor'], ['retrato.webp', 'designer', .25], ['palavra', 'designer'],
      ['eyebrow', 'po', .3], ['cta', 'po'], ['h1', 'dev', .4], ['p', 'dev']];
    plan.forEach(([key, k, t0]) => {
      const b = B[key];
      if (!b) return;
      let t = Math.max(free[k], t0 || 0);
      tl.to(cur[k], { x: b.x, y: b.y, duration: .38, ease: 'power2.inOut' }, t);
      t += .38;
      tl.set(b.el, { visibility: 'visible', width: 0, height: 0 }, t)
        .to(b.el, { width: b.w, height: b.h, duration: .42, ease: 'power2.out' }, t)
        .to(cur[k], { x: b.x + b.w, y: b.y + b.h, duration: .42, ease: 'power2.out' }, t)
        .set(b.lab, { visibility: 'visible' }, t + .28)
        .fromTo(b.el.querySelectorAll('.sk,svg'), { scaleX: 0, opacity: 0 }, { scaleX: 1, opacity: 1, duration: .3, stagger: .04, ease: 'power2.out' }, t + .3);
      free[k] = t + .46;
    });
    // o Revisor passeia pelo título e depois aprova
    const ap = $('.approve');
    const tr = Math.max(...Object.values(free)) - .1;
    tl.to(cur.revisor, { x: W * .5, y: H * .6, duration: .7, ease: 'power2.inOut' }, .5);
    if (B.h1) tl.to(cur.revisor, { x: B.h1.x + B.h1.w * .62, y: B.h1.y + B.h1.h + 10, duration: .7, ease: 'power2.inOut' }, 1.3);
    tl.fromTo(ap, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: .3 }, tr - .35);
    tl.to(cur.revisor, { x: () => { const r = ap.getBoundingClientRect(); return r.left + r.width * .55; }, y: () => { const r = ap.getBoundingClientRect(); return r.top + r.height * .45; }, duration: .5, ease: 'power2.inOut' }, tr);
    tl.to(ap, { scale: .94, duration: .08, yoyo: true, repeat: 1 }, tr + .52);
    tl.add(() => { ap.classList.add('ok'); ap.firstElementChild.textContent = 'Aprovado'; }, tr + .58);
    const ts = tr + .78;
    tl.add(() => { if (!ready) { tl.pause(); readyP.then(() => tl.play()); } }, ts - .01);
    tl.set('.scan', { opacity: 1 }, ts)
      .to(hero, { '--scan': '100%', duration: 1, ease: 'power2.inOut' }, ts)
      .to(nav, { opacity: 1, duration: .4 }, ts + .05)
      .set('.scan', { opacity: 0 }, ts + 1)
      .to('.dock', { opacity: 1, duration: .4 }, ts + .7);
    const kids = [...dots.children];
    KEYS.forEach((k, i) => {
      tl.to(cur[k], { x: () => kids[i].getBoundingClientRect().left + 4, y: () => kids[i].getBoundingClientRect().top + 2, duration: .65, ease: 'power3.inOut' }, ts + .55 + i * .05)
        .to(cur[k], { opacity: 0, scale: .5, duration: .25 }, ts + 1.1 + i * .05);
    });
    const skip = () => tl.timeScale(6);
    ['pointerdown', 'wheel', 'keydown', 'touchstart'].forEach(e => addEventListener(e, skip, { once: true, passive: true }));
    tl.play();
  }

  const skipIntro = RM || location.hash.length > 1 || scrollY > 40;
  if (skipIntro) {
    finish();
    if (location.hash.length > 1) { const el = document.getElementById(location.hash.slice(1)); el && setTimeout(() => el.scrollIntoView(), 60); }
  } else {
    Promise.race([document.fonts ? document.fonts.ready : Promise.resolve(), wait(1800)]).then(() => requestAnimationFrame(runIntro));
  }

  /* ---------- hero: profundidade no scroll (a palavra corre atrás de você) ---------- */
  if (!RM) {
    const st = { trigger: hero, start: 'top top', end: 'bottom top', scrub: true };
    gsap.to('.h-word', { yPercent: -26, ease: 'none', scrollTrigger: st });
    gsap.to('.h-ph', { yPercent: 7, scale: 1.05, ease: 'none', scrollTrigger: { ...st } });
    gsap.to('.h-copy > *', { y: -70, opacity: .15, ease: 'none', stagger: .02, scrollTrigger: { ...st } });
  }

  /* ---------- topo: o traje cobre o corpo, a teia aparece no fundo, a aranha anda na palavra ---------- */
  (function heroFx() {
    const hint = $('.lens-hint');
    if (!hint) return;
    const touch = matchMedia('(hover: none)').matches;
    hint.textContent = touch ? 'toque em mim' : 'passe o mouse em mim';
    const point = e => { const r = hero.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    const full = () => Math.hypot(hero.clientWidth, hero.clientHeight) * 1.08;
    const R = () => Math.round(Math.max(120, Math.min(210, Math.min(innerWidth, innerHeight * 1.6) * .14)));
    const WR = () => Math.round(Math.max(160, Math.min(300, Math.min(innerWidth, innerHeight * 1.6) * .2)));
    // S = lente do traje (segue o mouse em cima de você); W = teia (segue o mouse no fundo)
    const S = { x: -999, y: -999, tx: -999, ty: -999, r: 0, tr: 0 }, W = { x: -999, y: -999, tx: -999, ty: -999, r: 0, tr: 0 };
    const ring = $('.lens-ring');
    let used = false, sTimer = 0, wTimer = 0, spT = 0, over = '';
    const first = () => { if (!used) { used = true; hint.classList.add('gone'); } };

    // quem está debaixo do mouse: você (pelo recorte das duas fotos), a palavra ou o fundo
    const cutImgs = [...document.querySelectorAll('.h-unlens img, .h-lens.l-cut img')];
    let hitData = null, hitW = 0, hitH = 0;
    const hitCv = document.createElement('canvas');
    function buildHit() {
      const ims = cutImgs.filter(i => i.complete && i.naturalWidth);
      if (!ims.length) return;
      hitW = 320; hitH = Math.round(hitW * ims[0].naturalHeight / ims[0].naturalWidth);
      hitCv.width = hitW; hitCv.height = hitH;
      const c = hitCv.getContext('2d', { willReadFrequently: true });
      c.clearRect(0, 0, hitW, hitH);
      ims.forEach(i => c.drawImage(i, 0, 0, hitW, hitH));
      try { hitData = c.getImageData(0, 0, hitW, hitH).data; } catch (e) { hitData = null; }
    }
    cutImgs.forEach(i => { if (i.complete) buildHit(); i.addEventListener('load', buildHit); });
    function onPerson(x, y) {
      if (!hitData) return false;
      const img = cutImgs[0], r = img.getBoundingClientRect(), hr = hero.getBoundingClientRect();
      const nw = img.naturalWidth, nh = img.naturalHeight, s = Math.max(r.width / nw, r.height / nh);
      const [px, py] = getComputedStyle(img).objectPosition.split(' ').map(v => parseFloat(v) / 100);
      const ox = r.left - hr.left + (r.width - nw * s) * (isNaN(px) ? .5 : px), oy = r.top - hr.top + (r.height - nh * s) * (isNaN(py) ? .5 : py);
      const ix = Math.floor((x - ox) / (nw * s) * hitW), iy = Math.floor((y - oy) / (nh * s) * hitH);
      if (ix < 0 || iy < 0 || ix >= hitW || iy >= hitH) return false;
      return hitData[(iy * hitW + ix) * 4 + 3] > 110;
    }
    const wordEl = $('.h-word span');
    const onWord = (x, y) => {
      const r = wordEl.getBoundingClientRect(), hr = hero.getBoundingClientRect();
      return x > r.left - hr.left + 6 && x < r.right - hr.left - 6 && y > r.top - hr.top + r.height * .08 && y < r.bottom - hr.top - r.height * .06;
    };

    // aranha
    const spider = $('.h-spider');
    let sx = 0, sy = 0, stx = 0, sty = 0, ang = -Math.PI / 2, sOn = false, walking = false, fr = 0, lastFr = 0;
    const spImg = spider ? spider.firstElementChild : null;
    const spiderTo = (x, y) => { if (!spider) return; if (!sOn) { sx = x; sy = y; } stx = x; sty = y; sOn = true; spider.classList.add('on'); };
    const spiderOff = () => { if (spider && sOn) { sOn = false; spider.classList.remove('on'); } };

    function suitOn(x, y, k) { if (morph) return; S.tx = x; S.ty = y; if (S.r < 4) { S.x = x; S.y = y; } S.tr = R() * (k || 1); }
    function suitOff(x, y) { if (morph) return; if (x != null) { S.tx = x; S.ty = y; } S.tr = 0; }

    // aranha piscando no canto: clicou, o traje se espalha a partir dela e te cobre; depois a lente mostra você de camiseta
    const btn = $('.spider-btn');
    let inv = false, morph = false;
    if (btn) btn.addEventListener('click', e => {
      e.stopPropagation();
      if (morph) return;
      const r = btn.getBoundingClientRect(), hr = hero.getBoundingClientRect();
      morph = true;
      S.x = S.tx = r.left - hr.left + r.width / 2; S.y = S.ty = r.top - hr.top + r.height / 2;
      S.r = Math.max(S.r, 1); S.tr = full();
      first();
    });
    function morphDone() {
      inv = !inv;
      hero.classList.toggle('inv', inv);
      S.r = 0; S.tr = 0; morph = false;
      btn.setAttribute('aria-label', inv ? 'Tirar o traje do Homem-Aranha' : 'Vestir o traje do Homem-Aranha');
      btn.lastElementChild.textContent = inv ? 'tirar o traje' : 'vestir o traje';
      talk('designer', inv ? 'Designer · modo aranha ligado' : 'Designer · de volta à camiseta');
    }
    function webAt(x, y) { W.tx = x; W.ty = y; if (W.r < 4) { W.x = x; W.y = y; } W.tr = WR(); }

    function move(x, y) {
      if (onWord(x, y)) { over = 'word'; spiderTo(x, y); suitOff(x, y); W.tr = 0; return; }
      spiderOff();
      if (onPerson(x, y)) { suitOn(x, y); over = 'person'; W.tr = 0; first(); return; }
      over = 'bg'; suitOff(x, y); webAt(x, y); first();
    }
    if (!touch) {
      hero.addEventListener('pointermove', e => {
        if (body.classList.contains('intro') || e.pointerType === 'touch') return;
        const [x, y] = point(e); move(x, y);
      });
      hero.addEventListener('pointerleave', () => { over = ''; suitOff(); W.tr = 0; spiderOff(); });
    } else {
      // no celular, um toque faz o mesmo e volta sozinho depois de alguns segundos
      hero.addEventListener('pointerdown', e => {
        if (body.classList.contains('intro') || e.target.closest('a,button')) return;
        const [x, y] = point(e);
        clearTimeout(sTimer); clearTimeout(wTimer); clearTimeout(spT);
        if (onWord(x, y)) { const r = wordEl.getBoundingClientRect(), hr = hero.getBoundingClientRect(); if (!sOn) spiderTo(r.left - hr.left + 24, y); spiderTo(x, y); spT = setTimeout(spiderOff, 3000); return; }
        if (onPerson(x, y)) { suitOn(x, y, 1.1); first(); sTimer = setTimeout(() => suitOff(), 2800); return; }
        webAt(x, y); first(); wTimer = setTimeout(() => { W.tr = 0; }, 2600);
      });
    }

    const setV = (n, v) => hero.style.setProperty(n, v.toFixed(1) + 'px');
    gsap.ticker.add(() => {
      if (spider && sOn) {
        const dx = stx - sx, dy = sty - sy, d = Math.hypot(dx, dy);
        sx += dx * .09; sy += dy * .09;
        if (d > 2) { let t = Math.atan2(dy, dx) - ang; t = Math.atan2(Math.sin(t), Math.cos(t)); ang += t * .18; }
        const w = d > 2.5;
        if (w !== walking) { walking = w; spider.classList.toggle('walk', w); }
        // quadros do vídeo da aranha real: as patas só andam enquanto ela anda
        if (w) {
          fr = (fr + Math.min(.7, .25 + d / 60)) % 24;
          const f = Math.floor(fr);
          if (f !== lastFr) { lastFr = f; spImg.style.backgroundPosition = `${(f % 6) * 20}% ${Math.floor(f / 6) * (100 / 3)}%`; }
        }
        spider.style.transform = `translate(${sx.toFixed(1)}px,${sy.toFixed(1)}px) rotate(${(ang + Math.PI / 2).toFixed(3)}rad)`;
      }
      const fast = RM ? 1 : 0;
      S.x += (S.tx - S.x) * (fast || .2); S.y += (S.ty - S.y) * (fast || .2);
      S.r += (S.tr - S.r) * (fast || .14);
      if (morph && S.r > S.tr * .985) morphDone();
      if (S.tr === 0 && S.r < .6) S.r = 0;
      W.x += (W.tx - W.x) * (fast || .22); W.y += (W.ty - W.y) * (fast || .22);
      W.r += (W.tr - W.r) * (fast || .12);
      if (W.tr === 0 && W.r < .6) W.r = 0;
      setV('--sx', S.x); setV('--sy', S.y); setV('--sr', S.r);
      setV('--wx', W.x); setV('--wy', W.y); setV('--wr', W.r);
      if (ring) ring.style.opacity = S.r > 1 ? 1 : 0;
    });
  })();

  /* ---------- "Quem monta": o simbionte sobe do peito, cobre o corpo e fecha a máscara conforme a página rola ---------- */
  (function symbiote() {
    const fig = $('.ab-ph'), cv = $('.ab-seq');
    if (!fig || !cv || !cv.dataset.map) return;
    const srcs = [cv.dataset.base, cv.dataset.ven, cv.dataset.map];
    let px = null, p = 0, lastP = -1, started = false, W = 0, H = 0, ctx = null, out = null, raf = 0;
    function start() {
      if (started) return; started = true;
      Promise.all(srcs.map(s => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = s; })))
        .then(([b, v, m]) => {
          W = m.naturalWidth; H = m.naturalHeight; cv.width = W; cv.height = H;
          const oc = document.createElement('canvas'); oc.width = W; oc.height = H;
          const o = oc.getContext('2d', { willReadFrequently: true });
          const get = im => { o.clearRect(0, 0, W, H); o.drawImage(im, 0, 0, W, H); return o.getImageData(0, 0, W, H).data; };
          px = { b: get(b), v: get(v), m: get(m) };
          ctx = cv.getContext('2d'); out = ctx.createImageData(W, H);
          render(true); fig.classList.add('seq-on');
        }).catch(() => {});
    }
    // mapa: 0 = primeiro a ser coberto, 252 = centro do rosto (o último), 255 = nunca (fundo)
    function render(force) {
      if (!px || (!force && Math.abs(p - lastP) < .0015)) return;
      lastP = p;
      const thr = p * 262, B = px.b, V = px.v, Mp = px.m, O = out.data;
      for (let i = 0, n = W * H * 4; i < n; i += 4) {
        const t = Mp[i];
        let e = (thr - t) / 8;
        if (t === 255 || e <= 0) { O[i] = B[i]; O[i + 1] = B[i + 1]; O[i + 2] = B[i + 2]; O[i + 3] = 255; continue; }
        if (e >= 1) { O[i] = V[i]; O[i + 1] = V[i + 1]; O[i + 2] = V[i + 2]; O[i + 3] = 255; continue; }
        e = e * e * (3 - 2 * e);
        // a frente do simbionte é escura e tem uma linha de brilho, como líquido escorrendo por cima
        const f = 1 - Math.sin(Math.PI * e) * .45, k = 1 - e, d = e - .38, h = Math.exp(-(d * d) / .012) * 60;
        O[i] = (B[i] * k + V[i] * e) * f + h; O[i + 1] = (B[i + 1] * k + V[i + 1] * e) * f + h; O[i + 2] = (B[i + 2] * k + V[i + 2] * e) * f + h * 1.08; O[i + 3] = 255;
      }
      ctx.putImageData(out, 0, 0);
    }
    const req = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; render(); }); };
    new IntersectionObserver((es, ob) => { if (es[0].isIntersecting) { start(); ob.disconnect(); } }, { rootMargin: '120% 0px' }).observe(fig);
    // botão da aranha na foto (igual ao do topo): veste ou tira o simbionte inteiro; enquanto vale o clique, o scroll não mexe
    let manual = false, tw = null;
    const sb = fig.querySelector('.spider-btn');
    if (sb) sb.addEventListener('click', e => {
      e.stopPropagation(); start(); manual = true;
      const on = p < .5, o = { v: p };
      tw && tw.kill();
      tw = gsap.to(o, { v: on ? 1 : 0, duration: RM ? .01 : 2.4, ease: 'power1.inOut', onUpdate: () => { p = o.v; req(); } });
      sb.lastElementChild.textContent = on ? 'tirar o simbionte' : 'vestir o simbionte';
      sb.setAttribute('aria-label', on ? 'Tirar o simbionte' : 'Vestir o simbionte');
      talk('designer', on ? 'Designer · simbionte ligado' : 'Designer · simbionte desligado');
    });
    if (!RM) ScrollTrigger.create({ trigger: fig, start: 'top 88%', end: 'top 12%', onUpdate: s => { if (!manual) { p = s.progress; req(); } }, onToggle: s => { if (!s.isActive && !(tw && tw.isActive())) manual = false; } });
  })();

  /* ---------- agentes anotando as seções ---------- */
  function annotate(h) {
    const k = h.dataset.agent;
    talk(k, h.dataset.say);
    if (RM || !introDone) return;
    const sec = h.closest('.sec'), sr = sec.getBoundingClientRect();
    const rg = document.createRange(); rg.selectNodeContents(h);
    const tr = rg.getBoundingClientRect();
    const x = tr.left - sr.left - 10, y = tr.top - sr.top - 8, w = tr.width + 20, hh = tr.height + 16;
    const dk = dots.querySelector('[data-k="' + k + '"]').getBoundingClientRect();
    const c = cursor(k, sec);
    gsap.set(c, { x: dk.left - sr.left, y: dk.top - sr.top, opacity: 0 });
    const b = document.createElement('div');
    b.className = 'wfb';
    b.innerHTML = '<i></i><i></i><i></i><i></i><span class="wfl">h2 · ' + Math.round(w) + '×' + Math.round(hh) + '</span>';
    Object.assign(b.style, { left: x + 'px', top: y + 'px', width: '0px', height: '0px' });
    sec.appendChild(b);
    const back = () => { const d = dots.querySelector('[data-k="' + k + '"]').getBoundingClientRect(), s = sec.getBoundingClientRect(); return { x: d.left - s.left, y: d.top - s.top }; };
    gsap.timeline({ onComplete: () => { c.remove(); b.remove(); } })
      .to(c, { opacity: 1, duration: .15 })
      .to(c, { x, y, duration: .75, ease: 'power3.inOut' }, 0)
      .to(b, { width: w, height: hh, duration: .5, ease: 'power2.out' }, .75)
      .to(c, { x: x + w, y: y + hh, duration: .5, ease: 'power2.out' }, .75)
      .set(b.querySelector('.wfl'), { visibility: 'visible' }, 1.05)
      .to(b, { opacity: 0, duration: .6 }, 2.2)
      .to(c, { x: () => back().x, y: () => back().y, duration: .8, ease: 'power2.in' }, 2.1)
      .to(c, { opacity: 0, duration: .2 }, 2.75);
  }
  $$('[data-agent]').forEach(h => ScrollTrigger.create({ trigger: h, start: 'top 78%', once: true, onEnter: () => annotate(h) }));

  /* ---------- números ---------- */
  $$('[data-count]').forEach(el => {
    const n = +el.dataset.count;
    if (RM) return;
    el.textContent = '0';
    ScrollTrigger.create({ trigger: el, start: 'top 92%', once: true, onEnter: () => {
      const o = { v: 0 };
      gsap.to(o, { v: n, duration: 1.4, ease: 'power2.out', onUpdate: () => { el.textContent = Math.round(o.v); } });
    } });
  });

  /* ---------- entrada suave dos blocos ---------- */
  if (!RM) {
    ScrollTrigger.batch('.sk-list li, .num, .stack div', { start: 'top 92%', once: true,
      onEnter: els => gsap.from(els, { opacity: 0, y: 26, duration: .7, stagger: .06, ease: 'power3.out' }) });
  }

  /* ---------- projetos: carrossel que anda para os lados + filtro ----------
     Abre nos principais; a aba troca a categoria. A faixa anda arrastando (mouse ou dedo), com a rolagem
     lateral do trackpad, as setas, o trilho ou o teclado. Rolagem vertical nunca é presa. */
  {
  const car = $('.car'), track = $('.car .grid'), cards = $$('.car .card'), tabs = $$('.tabs button');
  const ui = { n: $('.car-count b'), tot: $('.car-count span'), name: $('.car-count em'), ticks: $('.car-ticks'),
    win: $('.car-win'), rail: $('.car-rail'), prev: $('.car-prev'), next: $('.car-next'), cur: $('.car-cursor') };
  const has = (c, f) => f === 'todos' || c.dataset.tags.split(' ').includes(f);
  const pad2 = n => String(n).padStart(2, '0');
  cards.forEach(c => {
    const n = c.querySelector('.c-meta span'); if (n) c.dataset.n = n.textContent;
    if (!c.querySelector('.c-media')) c.classList.add('plain');
    c.querySelectorAll('img, a').forEach(e => { e.draggable = false; });
  });
  let vis = [], stops = [0], max = 0, view = 0, x = 0, tx = 0, cur = -1, dragging = false, skew = 0, dirty = true;
  const clamp = v => Math.max(0, Math.min(max, v));
  function measure() {
    vis = cards.filter(c => !c.hidden);
    const cs = getComputedStyle(car), pl = parseFloat(cs.paddingLeft), pr = parseFloat(cs.paddingRight);
    view = car.clientWidth - pl - pr;
    const tw = track.scrollWidth;
    max = Math.max(0, tw - view);
    stops = [];
    vis.forEach(c => {
      const v = Math.min(max, c.offsetLeft), l = stops.length - 1;
      if (l < 0 || v - stops[l] > 140) stops.push(v);
      else if (v === max && l > 0) stops[l] = max;   // último passo curto demais: vira o fim da faixa
    });
    if (!stops.length) stops = [0];
    ui.ticks.textContent = '';
    vis.forEach(c => { const t = document.createElement('b'); t.style.left = (c.offsetLeft / tw * 100) + '%'; ui.ticks.appendChild(t); });
    ui.win.style.width = Math.min(100, view / tw * 100) + '%';
    ui.tot.textContent = '/ ' + pad2(vis.length);
    tx = clamp(tx); x = clamp(x); cur = -1; dirty = true;
  }
  const nearest = v => stops.reduce((bi, s, i) => Math.abs(s - v) < Math.abs(stops[bi] - v) ? i : bi, 0);
  const goStop = i => { tx = stops[Math.max(0, Math.min(stops.length - 1, i))]; };
  const step = d => goStop(nearest(tx) + d);

  // desenho: a faixa persegue o alvo com inércia, inclina um pouco na velocidade e apaga o que está saindo da tela
  const ease = (k, f) => 1 - Math.pow(1 - k, f);   // mesma velocidade em qualquer taxa de quadros
  gsap.ticker.add((t, dms) => {
    const f = Math.min(6, (dms || 16.7) / 16.7), px = x;
    x = RM ? tx : x + (tx - x) * ease(dragging ? .4 : .11, f);
    if (Math.abs(tx - x) < .05) x = tx;
    const v = (x - px) / f;
    skew += ((RM ? 0 : Math.max(-5, Math.min(5, -v * .16))) - skew) * ease(.18, f);
    if (Math.abs(skew) < .005) skew = 0;
    if (!dirty && Math.abs(v) < .01 && skew === 0) return;
    dirty = false;
    track.style.transform = `translate3d(${(-x).toFixed(2)}px,0,0) skewX(${skew.toFixed(2)}deg)`;
    const W = car.clientWidth, pl = (W - view) / 2;
    vis.forEach(c => {
      const l = pl + c.offsetLeft - x, w = c.offsetWidth;
      const seen = Math.max(0, Math.min(l + w, W) - Math.max(l, 0)) / w;
      c.style.setProperty('--vis', (.28 + .72 * Math.min(1, seen * 1.15)).toFixed(3));
      if (!RM && c.classList.contains('pic')) c.style.setProperty('--px', ((l + w / 2 - W / 2) / W * -34).toFixed(1) + 'px');
    });
    // trilho e contador
    const k = max ? x / max : 0, ww = parseFloat(ui.win.style.width) || 100;
    ui.win.style.left = (k * (100 - ww)) + '%';
    let a = 0;
    vis.forEach((c, i) => { if (Math.abs(c.offsetLeft - x) < Math.abs(vis[a].offsetLeft - x)) a = i; });
    if (vis[a] && vis[a].offsetLeft > x + 40 && a > 0) a--;
    if (max > 0 && x >= max - 12) a = vis.length - 1;   // no fim da faixa, o contador mostra o último
    if (a !== cur && vis[a]) {
      cur = a; ui.n.textContent = pad2(a + 1); ui.name.textContent = vis[a].querySelector('h3').textContent;
      [...ui.ticks.children].forEach((t, i) => t.classList.toggle('on', i === a));
    }
    ui.prev.disabled = tx <= 1; ui.next.disabled = tx >= max - 1;
  });

  // arrastar (o clique num link só vale se não arrastou)
  let pid = null, sx = 0, sv = 0, moved = 0, lx = 0, lt = 0, vel = 0;
  const rubber = v => v < 0 ? v * .3 : v > max ? max + (v - max) * .3 : v;
  car.addEventListener('pointerdown', e => {
    if (e.button !== 0) return;
    pid = e.pointerId; sx = lx = e.clientX; sv = tx; moved = 0; vel = 0; lt = performance.now(); dragging = true;
    ui.cur.classList.add('down');
  });
  window.addEventListener('pointermove', e => {
    if (!dragging || e.pointerId !== pid) return;
    const dx = e.clientX - sx; moved = Math.max(moved, Math.abs(dx));
    if (moved > 6 && !car.hasPointerCapture(pid)) { car.setPointerCapture(pid); car.classList.add('grab'); }
    tx = rubber(sv - dx);
    const now = performance.now(), dt = Math.max(1, now - lt);
    vel = vel * .6 + ((e.clientX - lx) / dt) * .4; lx = e.clientX; lt = now;
  });
  const release = e => {
    if (!dragging || (e && e.pointerId !== pid)) return;
    dragging = false; car.classList.remove('grab'); ui.cur.classList.remove('down');
    if (moved > 6) goStop(nearest(clamp(tx - vel * 260))); else tx = clamp(tx);
  };
  window.addEventListener('pointerup', release);
  window.addEventListener('pointercancel', release);
  car.addEventListener('click', e => { if (moved > 6) { e.preventDefault(); e.stopPropagation(); moved = 0; } }, true);
  car.addEventListener('dragstart', e => e.preventDefault());

  // trackpad: só o movimento lateral mexe na faixa; o vertical segue para a página
  let wt = 0;
  car.addEventListener('wheel', e => {
    if (Math.abs(e.deltaX) <= Math.abs(e.deltaY) * 1.1) return;
    e.preventDefault(); tx = clamp(tx + e.deltaX);
    clearTimeout(wt); wt = setTimeout(() => goStop(nearest(tx)), 170);
  }, { passive: false });

  car.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight') { step(1); e.preventDefault(); }
    else if (e.key === 'ArrowLeft') { step(-1); e.preventDefault(); }
    else if (e.key === 'Home') { goStop(0); e.preventDefault(); }
    else if (e.key === 'End') { goStop(stops.length - 1); e.preventDefault(); }
  });
  ui.prev.addEventListener('click', () => step(-1));
  ui.next.addEventListener('click', () => step(1));

  // trilho: clicar ou arrastar leva a faixa até ali
  const railTo = e => { const r = ui.rail.getBoundingClientRect(); tx = clamp(((e.clientX - r.left) / r.width - .02) / .96 * max); };
  ui.rail.addEventListener('pointerdown', e => {
    ui.rail.setPointerCapture(e.pointerId); railTo(e);
    const mv = ev => railTo(ev);
    const up = () => { ui.rail.removeEventListener('pointermove', mv); goStop(nearest(tx)); };
    ui.rail.addEventListener('pointermove', mv); ui.rail.addEventListener('pointerup', up, { once: true });
  });

  // cursor "arraste" (só com mouse); vira "abrir" em cima de link
  if (matchMedia('(hover: hover) and (pointer: fine)').matches && !RM) {
    car.classList.add('drag-ok');
    const lab = ui.cur.querySelector('span');
    let mx = 0, my = 0, cx = 0, cy = 0, inC = false;
    car.addEventListener('pointerenter', e => { inC = true; cx = mx = e.clientX; cy = my = e.clientY; ui.cur.classList.add('on'); });
    car.addEventListener('pointerleave', () => { inC = false; ui.cur.classList.remove('on', 'down'); });
    car.addEventListener('pointermove', e => {
      mx = e.clientX; my = e.clientY;
      const link = !!e.target.closest('a') && !(dragging && moved > 6);
      if (link !== ui.cur.classList.contains('link')) { ui.cur.classList.toggle('link', link); lab.textContent = link ? 'Abrir' : 'Arraste'; }
    });
    gsap.ticker.add((t, dms) => { if (!inC) return; const k = ease(.3, Math.min(6, (dms || 16.7) / 16.7)); cx += (mx - cx) * k; cy += (my - cy) * k; ui.cur.style.translate = `${cx.toFixed(1)}px ${cy.toFixed(1)}px`; });
  }

  function filtrar(f, anim) {
    tabs.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.f === f)));
    cards.forEach(c => { c.hidden = !has(c, f); });
    x = tx = 0; measure();
    if (anim && !RM) gsap.fromTo(vis.slice(0, 4), { x: 70, opacity: 0 }, { x: 0, opacity: 1, duration: .6, stagger: .06, ease: 'power3.out', clearProps: 'transform,opacity' });
    ScrollTrigger.refresh();
  }
  tabs.forEach(b => {
    b.querySelector('i').textContent = cards.filter(c => has(c, b.dataset.f)).length;
    b.addEventListener('click', () => {
      filtrar(b.dataset.f, true);
      talk('dev', 'Dev · ' + vis.length + ' em ' + b.firstChild.textContent.trim().toLowerCase());
    });
  });
  filtrar('principais', false);
  let rz = 0;
  addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(measure, 120); });
  addEventListener('load', measure);
  if (document.fonts) document.fonts.ready.then(measure);
  if (!RM) ScrollTrigger.create({ trigger: car, start: 'top 88%', once: true,
    onEnter: () => gsap.fromTo(vis.slice(0, 4), { x: 120, opacity: 0 }, { x: 0, opacity: 1, duration: .9, stagger: .08, ease: 'power3.out', clearProps: 'transform,opacity' }) });
  }

  /* ---------- conversa de exemplo do Nexus ---------- */
  const chat = $('.chat-body');
  const SCRIPT = [
    ['in', 'Oi! O SUV híbrido ainda tem pra pronta entrega?', 1200],
    ['sys', 'roteador → especialista de entrada', 900],
    ['tool', 'estoque.consultar("SUV híbrido")', '2 unidades', 1100],
    ['out', 'Tem sim! São duas, uma azul e uma branca. Quer ver de perto? Consigo um test drive amanhã às 10h.', 1900],
    ['in', 'Pode ser às 11?', 1300],
    ['tool', 'crm.agendar_visita("amanhã 11:00")', 'criada ✓', 1100],
    ['out', 'Fechado, amanhã às 11h. Vou te mandar um áudio com o endereço da loja.', 1300],
    ['voice', '0:07', 2600]
  ];
  function msg(type, a, b) {
    const el = document.createElement('div');
    if (type === 'in' || type === 'out') { el.className = 'm ' + type; el.textContent = a; }
    else if (type === 'sys') { el.className = 'm sys'; el.textContent = '↳ ' + a; }
    else if (type === 'tool') { el.className = 'm sys tool'; el.textContent = 'mcp · ' + a; const e = document.createElement('em'); e.textContent = '→ ' + b; el.appendChild(e); }
    else if (type === 'typing') { el.className = 'm out typing'; el.innerHTML = '<i></i><i></i><i></i>'; }
    else if (type === 'voice') {
      el.className = 'm out voice';
      let w = '<span class="wave">';
      for (let i = 0; i < 26; i++) w += '<i style="height:' + (4 + Math.round(Math.abs(Math.sin(i * 1.7) * 14 + Math.sin(i * .6) * 4))) + 'px"></i>';
      el.innerHTML = w + '</span><small>' + a + ' · voz da persona</small>';
    }
    chat.appendChild(el);
    while (chat.children.length > 9) chat.firstElementChild.remove();
    if (!RM) gsap.from(el, { opacity: 0, y: 10, duration: .35, ease: 'power2.out' });
    return el;
  }
  let chatOn = false, chatRun = 0;
  async function chatLoop(id) {
    const alive = () => chatOn && id === chatRun;
    while (alive()) {
      chat.innerHTML = '';
      await wait(500);
      for (const s of SCRIPT) {
        if (!alive()) return;
        if (s[0] === 'out' || s[0] === 'voice') { const t = msg('typing'); await wait(950); t.remove(); if (!alive()) return; }
        msg(s[0], s[1], s[2]);
        await wait(s[s.length - 1]);
      }
      await wait(1800);
      if (alive()) { gsap.to(chat.children, { opacity: 0, duration: .4 }); await wait(450); }
    }
  }
  if (RM) SCRIPT.forEach(s => msg(s[0], s[1], s[2]));
  else new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting && !chatOn) { chatOn = true; chatLoop(++chatRun); }
    else if (!e.isIntersecting) chatOn = false;
  }), { threshold: .25 }).observe($('.chat'));

  /* ---------- vídeo do Orbion só toca na tela ---------- */
  const vid = $('.vid video');
  if (vid) {
    if (RM) vid.controls = true;
    else new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { if (vid.preload === 'none') vid.preload = 'auto'; vid.play().catch(() => {}); }
      else vid.pause();
    }), { threshold: .2 }).observe(vid);
  }

  /* ---------- barras do texto-para-SQL ---------- */
  const bars = $$('.bars span');
  if (!RM && bars.length) {
    bars.forEach(s => s.style.setProperty('--k', 0));
    ScrollTrigger.create({ trigger: '.bars', start: 'top 85%', once: true, onEnter: () => bars.forEach((s, i) => setTimeout(() => s.style.setProperty('--k', 1), i * 120)) });
  }

  /* ---------- fluxo: a mensagem anda pelo desenho conforme os passos ---------- */
  const steps = $$('.fl-steps li'), pk = $('.packet');
  const NODES = [[260, 52], [260, 176], [110, 296], [260, 418], [260, 534], [470, 616]];
  const WAY = [null,
    [[260, 78], [260, 150], [260, 176]],
    [[260, 202], [260, 236], [110, 236], [110, 270], [110, 296]],
    [[110, 322], [110, 356], [260, 356], [260, 392], [260, 418]],
    [[260, 444], [260, 508], [260, 534]],
    [[330, 534], [470, 534], [470, 590], [470, 616]]];
  let step = 0, pkTl = null;
  function marks(i) {
    steps.forEach((s, j) => s.classList.toggle('on', j === i));
    $$('.fl-svg .n[data-s]').forEach(n => { const s = +n.dataset.s; n.classList.toggle('on', s === i); n.classList.toggle('done', s < i); });
    $$('.fl-svg .w[data-s]').forEach(w => w.classList.toggle('on', +w.dataset.s <= i));
  }
  function setStep(i) {
    if (i === step) return;
    marks(i);
    const pts = [];
    if (i > step) for (let k = step + 1; k <= i; k++) pts.push(...WAY[k]);
    else for (let k = step; k > i; k--) pts.push(...WAY[k].slice(0, -1).reverse(), NODES[k - 1]);
    step = i;
    if (RM) { gsap.set(pk, { attr: { cx: NODES[i][0], cy: NODES[i][1] } }); return; }
    pkTl && pkTl.kill();
    pkTl = gsap.timeline();
    let prev = [+pk.getAttribute('cx'), +pk.getAttribute('cy')];
    pts.forEach(p => { const d = Math.hypot(p[0] - prev[0], p[1] - prev[1]); if (d < 1) return; pkTl.to(pk, { attr: { cx: p[0], cy: p[1] }, duration: Math.max(.06, d / 480), ease: 'none' }); prev = p; });
  }
  marks(0);
  steps.forEach((s, i) => ScrollTrigger.create({ trigger: s, start: 'top 60%', end: 'bottom 60%', onToggle: t => { if (t.isActive) setStep(i); } }));
})();
