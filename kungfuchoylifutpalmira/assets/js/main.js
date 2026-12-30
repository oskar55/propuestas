/* Escuela Choy Li Fut Palmira. Propuesta de diseño por CUARSA */
(function () {
  'use strict';
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hayGsap = !!(window.gsap && window.ScrollTrigger);
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const suave = (a, b, v) => { v = clamp((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); };
  if (hayGsap) gsap.registerPlugin(ScrollTrigger);

  /* WhatsApp */
  const wa = t => 'https://wa.me/573178049531?text=' + encodeURIComponent(t);
  $$('[data-wa]').forEach(a => { a.href = wa(a.dataset.wa); a.target = '_blank'; a.rel = 'noopener'; });

  /* Cabecera y menú */
  const cab = $('#cab'), bm = $('.cab__menu'), flota = $('#flota'), hero = $('.hero'), contacto = $('#contacto');
  const menu = v => {
    cab.classList.toggle('abierta', v); bm.setAttribute('aria-expanded', v);
    $('.cab__menu-txt').textContent = v ? 'Cerrar' : 'Menú';
    document.body.style.overflow = v ? 'hidden' : '';
  };
  bm.addEventListener('click', () => menu(!cab.classList.contains('abierta')));
  $$('.nav a').forEach(a => a.addEventListener('click', () => menu(false)));
  addEventListener('keydown', e => { if (e.key === 'Escape' && cab.classList.contains('abierta')) { menu(false); bm.focus(); } });
  matchMedia('(min-width:1081px)').addEventListener('change', e => e.matches && menu(false));
  let yAnt = 0, viento = 0;
  const alScroll = () => {
    const y = scrollY, h = hero.offsetHeight;
    cab.classList.toggle('solida', y > h - 80);
    if (Math.abs(y - yAnt) > 6) { cab.classList.toggle('oculta', y > yAnt && y > 300); viento = clamp(viento + (y - yAnt) * .004, -1.2, 1.2); yAnt = y; }
    flota.classList.toggle('ve', y > h * .8 && contacto.getBoundingClientRect().top > innerHeight * .8);
  };
  addEventListener('scroll', alScroll, { passive: true }); alScroll();

  /* ---------- Faja de seda ----------
     Cinta calculada punto a punto: una línea central con ondas y un ángulo
     de torsión que define ancho visible, brillo y cara de la tela. */
  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const mez = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
  class Faja {
    constructor(lienzos, o) {
      this.c = lienzos; this.x = lienzos.map(c => c.getContext('2d')); this.o = o; this.n = 200; this.activa = false; this.t = Math.random() * 9 + 4;
      this.p = { x: -9999, y: -9999, f: 0 };
      new ResizeObserver(() => { this.medir(); this.pintar(); }).observe(lienzos[0]);
      new IntersectionObserver(e => { this.activa = e[0].isIntersecting; if (this.activa && !quieto) this.ciclo(); }).observe(lienzos[0]);
      this.medir();
    }
    medir() {
      const d = Math.min(devicePixelRatio || 1, 1.6); this.W = this.c[0].clientWidth; this.H = this.c[0].clientHeight;
      this.c.forEach(c => { c.width = this.W * d; c.height = this.H * d; }); this.x.forEach(x => x.setTransform(d, 0, 0, d, 0, 0));
    }
    ciclo() {
      if (this.corre) return; this.corre = true; let ant = performance.now();
      const f = a => {
        if (!this.activa) { this.corre = false; return; }
        const dt = Math.min(.05, (a - ant) / 1000); ant = a; viento *= .94; this.t += dt * (1 + Math.abs(viento) * 2.4); this.p.f *= .96;
        this.pintar(); requestAnimationFrame(f);
      }; requestAnimationFrame(f);
    }
    pintar() {
      const { W, H, n, t, o } = this; if (!W) return;
      const ancho = o.ancho(W, H), P = [], hasta = o.largo ? o.largo() : 1;
      for (let i = 0; i <= n; i++) {
        const s = i / n * hasta, b = o.camino(s, W, H), A = o.onda(W, H);
        let x = b[0] + Math.cos(s * 7 - t * .8) * A * .35, y = b[1] + Math.sin(s * 9 - t * 1.15) * A + Math.sin(s * 17 - t * 1.7) * A * .28 - viento * 26 * Math.sin(s * 6);
        const dx = x - this.p.x, dy = y - this.p.y, q = Math.exp(-(dx * dx + dy * dy) / 26000) * this.p.f;
        y += (dy >= 0 ? 1 : -1) * q * 62; x += Math.sign(dx) * q * 16;
        P.push([x, y, s]);
      }
      this.x.forEach(x => x.clearRect(0, 0, W, H));
      const L = [];
      for (let i = 0; i <= n; i++) {
        const a = P[Math.max(0, i - 1)], b = P[Math.min(n, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, s = P[i][2];
        const th = Math.sin(s * 8.5 - t * .55) * 1.15 + Math.sin(s * 3.7 + t * .3) * .75;
        const m = ancho * Math.cos(th), e = ancho * .42 * Math.sin(th);
        const ox = -dy / l * m + dx / l * e, oy = dx / l * m + dy / l * e;
        L.push({ a: [P[i][0] + ox, P[i][1] + oy], b: [P[i][0] - ox, P[i][1] - oy], th, s, o: [ox, oy], c: P[i] });
      }
      const sombra = o.sombra;
      const tramo = (ctx, i0, i1) => {
        if (i1 <= i0) return;
        if (sombra) {
          ctx.save(); ctx.translate(0, ancho * .5); ctx.fillStyle = sombra; ctx.beginPath();
          for (let i = i0; i <= i1; i++) ctx.lineTo(...L[i].a); for (let i = i1; i >= i0; i--) ctx.lineTo(...L[i].b);
          ctx.fill(); ctx.restore();
        }
        for (let i = i0; i < i1; i++) {
          const p = L[i], q = L[Math.min(i1, i + 2)], cara = Math.cos(p.th) >= 0;
          const luz = clamp(.5 + .5 * Math.sin(p.th * 1.7 + p.s * 11 - t * .5), 0, 1), base = o.color(p.s);
          let col = mez(mez(base, o.oscuro ? o.oscuro(p.s) : [0, 0, 0], cara ? .3 : .5), base, luz);
          col = mez(col, [255, 255, 255], Math.pow(luz, 7) * .32);
          ctx.fillStyle = `rgb(${col.map(v => Math.round(v))})`;
          ctx.beginPath(); ctx.moveTo(...p.a); ctx.lineTo(...q.a); ctx.lineTo(...q.b); ctx.lineTo(...p.b); ctx.closePath(); ctx.fill();
        }
        ctx.lineWidth = 1;
        [-.82, -.4, .15, .55, .86].forEach((k, j) => {
          ctx.strokeStyle = j % 2 ? 'rgba(255,255,255,.17)' : 'rgba(0,0,0,.13)'; ctx.beginPath();
          for (let i = i0; i <= i1; i++) ctx.lineTo(L[i].c[0] + L[i].o[0] * k, L[i].c[1] + L[i].o[1] * k); ctx.stroke();
        });
      };
      const corte = this.x.length > 1 ? L.findIndex(p => p.s >= o.corte) : -1;
      if (this.x.length > 1) { const k = corte < 0 ? n : corte; tramo(this.x[0], 0, k); if (corte >= 0) tramo(this.x[1], k, n); } else tramo(this.x[0], 0, n);
    }
  }
  /* curva suave que pasa por puntos dados en fracción del lienzo */
  const curva = pts => (s, W, H) => {
    const m = pts.length - 1, u = clamp(s, 0, 1) * m, i = Math.min(m - 1, u | 0), k = u - i, g = j => pts[clamp(j, 0, m)];
    const cr = d => { const a = g(i - 1)[d], b = g(i)[d], c = g(i + 1)[d], e = g(i + 2)[d]; return .5 * (2 * b + (c - a) * k + (2 * a - 5 * b + 4 * c - e) * k * k + (3 * b - a - 3 * c + e) * k * k * k); };
    return [cr(0) * W, cr(1) * H];
  };
  const ancha = curva([[-.08, .16], [.13, .3], [.33, .2], [.52, .3], [.66, .47], [.83, .4], [.9, .6], [.76, .7], [.66, .82], [.82, .93], [1.08, .8]]);
  const alta = curva([[-.15, .12], [.2, .2], [.6, .13], [.95, .24], [.86, .36], [.45, .37], [.05, .43], [.2, .53], [.7, .5], [1.2, .56]]);
  const intro = { l: quieto || !hayGsap ? 1 : 0 };
  const fh = new Faja([$('#faja-atras'), $('#faja-frente')], {
    camino: (s, W, H) => (W > 860 ? ancha : alta)(s, W, H),
    ancho: W => clamp(W * .026, 17, 40), onda: (W, H) => H * .017, corte: innerWidth > 860 ? .56 : .42,
    largo: () => Math.max(.02, intro.l), color: () => [255, 255, 255], oscuro: () => [150, 128, 132], sombra: 'rgba(70,0,6,.22)'
  });
  const puntero = (f, el) => el.addEventListener('pointermove', e => { const r = f.c[0].getBoundingClientRect(); f.p.x = e.clientX - r.left; f.p.y = e.clientY - r.top; f.p.f = Math.min(1, f.p.f + .09); }, { passive: true });
  puntero(fh, hero);

  /* Grados */
  const G = [['Blanco', '#F7F6F3'], ['Amarillo', '#FFD91A'], ['Naranja', '#F57C14'], ['Verde', '#1F9E4B'], ['Azul', '#2F62D9'], ['Morado', '#7D35B0'], ['Rojo', '#C4141B'], ['Marrón I', '#8F5428'], ['Marrón II', '#814A22'], ['Marrón III', '#73401C'], ['Marrón IV', '#653717'], ['Marrón V', '#562D12'], ['Negro', '#1B1715']];
  const N = [[0, 'Principiantes', 'Posturas, desplazamientos y técnicas de mano: la base de todo lo demás.'], [3, 'Iniciados', 'Formas de mano vacía, armas y defensa personal, de acuerdo con el nivel de cada alumno.'], [6, 'Avanzados', 'Después del rojo, el marrón se recorre en cinco pasos, del I al V.'], [12, 'Experto', 'María del Carmen Rodríguez llegó aquí en 2024. Fue la primera de la escuela.']];
  const gc = G.map(g => hex(g[1])), gr = $('#grados'), pasos = $('#gr-pasos'); let gv = 0, act = -1;
  G.forEach((g, i) => { const b = document.createElement('button'); b.style.setProperty('--c', g[1]); b.setAttribute('aria-label', g[0]); b.title = g[0]; b.addEventListener('click', () => irGrado(i)); pasos.append(b); });
  const irGrado = i => { const r = gr.getBoundingClientRect(), rec = gr.offsetHeight - innerHeight; scrollTo({ top: scrollY + r.top + rec * ((i + .5) / G.length), behavior: quieto ? 'auto' : 'smooth' }); };
  const ponGrado = i => {
    if (i === act) return; act = i; const nom = $('#gr-nom'), nv = [...N].reverse().find(x => i >= x[0]);
    nom.textContent = G[i][0]; $$('button', pasos).forEach((b, j) => b.toggleAttribute('aria-current', false) || (j === i && b.setAttribute('aria-current', 'true')));
    $('#gr-niv').textContent = nv[1]; $('#gr-txt').textContent = nv[2];
    if (hayGsap && !quieto) gsap.fromTo(nom, { scaleX: .86, yPercent: -44, opacity: .3 }, { scaleX: 1, yPercent: -50, opacity: 1, duration: .45, ease: 'power3.out', overwrite: true });
  };
  if (hayGsap) gsap.set('#gr-nom', { yPercent: -50, y: 0 });
  const colorEn = s => { const i = clamp(gv | 0, 0, 12), f = gv - i, k = suave(.62, 1, f) * 1.25; return i < 12 ? mez(gc[i], gc[i + 1], suave(s - .06, s + .06, k - .12)) : gc[12]; };
  const fg = new Faja([$('#faja-grados')], {
    camino: (s, W, H) => W > 860 ? curva([[-.06, .5], [.08, .62], [.25, .66], [.45, .6], [.64, .68], [.82, .6], [.94, .36], [1.08, .2]])(s, W, H) : curva([[-.15, .41], [.25, .48], [.8, .43], [.9, .51], [.45, .54], [.1, .59], [.5, .62], [1.15, .57]])(s, W, H),
    ancho: (W, H) => clamp(W * .04, 24, 58), onda: (W, H) => H * .024, color: colorEn, oscuro: s => mez(colorEn(s), [10, 8, 12], .62), sombra: 'rgba(22,18,15,.13)'
  });
  puntero(fg, gr);
  const avGrado = () => { const r = gr.getBoundingClientRect(), p = clamp(-r.top / (gr.offsetHeight - innerHeight), 0, 1); gv = Math.min(12.999, p * 13); ponGrado(gv | 0); if (quieto && r.top < innerHeight && r.bottom > 0) fg.pintar(); };
  addEventListener('scroll', avGrado, { passive: true }); avGrado();

  /* Selector de clases */
  const C = {
    ninos: ['Kung Fu niños', 'Desde los 7 años. Si empieza de cero, entra al grupo de principiantes.', '$100.000', [1, 3], [['Principiantes', '6:30 a 7:30 p. m.'], ['Intermedios y avanzados', '5:00 a 6:00 p. m.']], 'Hola, quiero una clase de cortesía de Kung Fu para mi hijo o hija.'],
    adol: ['Kung Fu adolescentes', 'De 12 a 15 años. Una disciplina sana que da enfoque, amigos y buenos hábitos.', '$110.000', [0, 2, 4], [['Todos los niveles', '6:00 a 7:00 p. m.']], 'Hola, quiero una clase de cortesía de Kung Fu para adolescentes.'],
    adultos: ['Kung Fu adultos', 'Después del trabajo, tres noches por semana. Nunca es tarde para empezar.', '$110.000', [0, 2, 4], [['Todos los niveles', '7:30 a 8:30 p. m.']], 'Hola, quiero una clase de cortesía de Kung Fu para adultos.'],
    taichi: ['Tai Chi Chuan estilo Yang', 'Estiramiento, Chi Kung, formas y meditación en una misma clase.', '$80.000', [1, 3], [['Todos los niveles', '7:40 a 8:40 p. m.']], 'Hola, quiero una clase de cortesía de Tai Chi.']
  };
  const tabs = $$('.clases__tabs [role=tab]');
  const grupo = b => {
    const d = C[b.dataset.g]; tabs.forEach(t => { const s = t === b; t.setAttribute('aria-selected', s); t.tabIndex = s ? 0 : -1; });
    $('#panel').setAttribute('aria-labelledby', b.id); $('#p-nombre').textContent = d[0]; $('#p-desc').textContent = d[1]; $('#p-mes').textContent = d[2];
    $$('#p-dias li').forEach((l, i) => { l.style.setProperty('--i', i); l.classList.toggle('on', d[3].includes(i)); l.setAttribute('aria-label', ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes'][i] + (d[3].includes(i) ? ', hay clase' : ', sin clase')); });
    $('#p-horas').innerHTML = d[4].map(h => `<p><span>${h[0]}</span><strong>${h[1]}</strong></p>`).join(''); $('#p-wa').href = wa(d[5]);
    if (hayGsap && !quieto) gsap.from('#p-horas strong', { clipPath: 'inset(0 100% 0 0)', duration: .6, stagger: .08, ease: 'power3.out', clearProps: 'clipPath' });
  };
  tabs.forEach((b, i) => { b.addEventListener('click', () => grupo(b)); b.addEventListener('keydown', e => { const k = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (k) { const s = tabs[(i + k + tabs.length) % tabs.length]; s.focus(); grupo(s); } }); });
  $('#p-wa').target = '_blank'; $('#p-wa').rel = 'noopener'; grupo(tabs[0]);

  /* Biombo */
  const hojas = $$('.hoja'), abrir = h => hojas.forEach(x => { const s = x === h; x.classList.toggle('ab', s); x.setAttribute('aria-expanded', s); });
  hojas.forEach(h => { h.addEventListener('click', () => abrir(h)); h.addEventListener('pointerenter', e => e.pointerType === 'mouse' && innerWidth > 860 && abrir(h)); }); abrir(hojas[0]);

  /* Entrenamiento */
  const eb = $$('#entreno button'), ef = $$('#entreno-fotos img');
  eb.forEach((b, i) => b.addEventListener('click', () => { if (ef[i].classList.contains('on')) return; eb.forEach(x => x.setAttribute('aria-pressed', x === b)); ef.forEach(f => { f.classList.toggle('prev', f.classList.contains('on')); f.classList.remove('on'); }); ef[i].classList.add('on'); }));

  /* Voces */
  const vb = $$('#voz-bot button'), vc = $('.voz__car'), vs = $('#voz-esc strong');
  const golpe = b => {
    vb.forEach(x => x.setAttribute('aria-pressed', x === b)); vc.textContent = b.dataset.c; vs.textContent = b.dataset.s;
    if (hayGsap && !quieto) {
      gsap.fromTo(vc, { scale: 1.7, opacity: 0, rotation: 7 }, { scale: 1, opacity: 1, rotation: 0, duration: .26, ease: 'power4.in', overwrite: true });
      gsap.fromTo(vs, { scale: .3, opacity: 0, rotation: -16 }, { scale: 1, opacity: 1, rotation: -5, duration: .5, delay: .22, ease: 'back.out(3)', overwrite: true });
      gsap.fromTo('.voz__in', { x: -9 }, { x: 0, duration: .5, delay: .25, ease: 'elastic.out(1.4,.18)', overwrite: true, clearProps: 'transform' });
    }
  };
  vb.forEach(b => b.addEventListener('click', () => golpe(b)));

  /* Respiración */
  const aire = $('#aire'), at = $('#aire-t'); let resp = false;
  aire.addEventListener('click', () => {
    if (resp) return; resp = true; const circ = $('i', aire); let n = 0;
    const fase = (txt, esc, s) => new Promise(ok => { at.textContent = txt; circ.style.transition = quieto ? 'none' : `transform ${s}s ease-in-out`; circ.style.transform = `scale(${esc})`; setTimeout(ok, s * 1000); });
    (async () => { while (n++ < 3) { await fase('Inhala', .95, 4); await fase('Exhala', .5, 5); } await fase('Otra vez', .62, 1); resp = false; })();
  });

  /* Medallas */
  $$('.med').forEach(m => m.dataset.m.split(',').forEach((n, i) => { for (let k = 0; k < n; k++) { const e = document.createElement('i'); e.style.setProperty('--c', ['#D99A0B', '#A3A9AB', '#A65F2B'][i]); m.append(e); } }));

  /* Formulario demostrativo */
  $('#form').addEventListener('submit', e => {
    e.preventDefault(); const f = e.target, est = $('#form-est'), mal = [f.nombre, f.tel].filter(c => { const v = !c.value.trim(); c.setAttribute('aria-invalid', v); return v; });
    if (mal.length) { est.textContent = 'Escribe tu ' + mal.map(c => c === f.nombre ? 'nombre' : 'teléfono').join(' y tu ') + ' para continuar.'; mal[0].focus(); return; }
    est.textContent = 'Este formulario es una demostración: no se envió ningún dato.'; f.reset();
  });

  const paisaje = () => $$('.gen').forEach(g => g.style.setProperty('--x', -g.offsetLeft + 'px')); paisaje(); addEventListener('resize', paisaje);

  if (!hayGsap || quieto) { document.documentElement.classList.toggle('js', false); if (quieto) $('#luna-puerta').style.setProperty('--r', '34vmin'); return; }

  /* ---------- Animaciones con GSAP ---------- */
  gsap.timeline({ defaults: { ease: 'power3.out' } })
    .from('.hero__cali span', { clipPath: 'inset(0 0 100% 0)', duration: 1, stagger: .16, ease: 'power2.inOut' }, 0)
    .from('#hero-fig', { x: 120, opacity: 0, duration: 1, clearProps: 'x,opacity' }, .35)
    .to(intro, { l: 1, duration: 2.1, ease: 'power2.inOut' }, .55)
    .from('.hero__txt > *', { y: 26, opacity: 0, duration: .7, stagger: .1 }, .5);
  gsap.to('.hero__cali', { yPercent: 14, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } });

  const mm = gsap.matchMedia();
  mm.add('(min-width:861px)', () => {
    hojas.forEach((h, i) => gsap.fromTo(h, { rotationY: i % 2 ? 62 : -62, transformOrigin: i % 2 ? '100% 50%' : '0% 50%' }, { rotationY: 0, ease: 'none', scrollTrigger: { trigger: '#biombo', start: 'top 95%', end: 'top 30%', scrub: .5 } }));
    const pista = $('#rollo-pista'), li = $('#linaje'), dist = () => Math.max(0, pista.scrollWidth - innerWidth);
    const alto = () => li.style.setProperty('--alto', dist() + innerHeight + 'px'); alto(); ScrollTrigger.addEventListener('refreshInit', alto);
    gsap.to(pista, { x: () => -dist(), ease: 'none', scrollTrigger: { trigger: li, start: 'top top', end: 'bottom bottom', scrub: .6, invalidateOnRefresh: true } });
    return () => { ScrollTrigger.removeEventListener('refreshInit', alto); li.style.removeProperty('--alto'); };
  });
  /* El paisaje de tinta continúa de un panel al otro */
  ScrollTrigger.addEventListener('refreshInit', paisaje);

  const puerta = $('#luna-puerta'), r0 = () => innerWidth > 860 ? innerWidth * .145 : Math.min(innerWidth * .32, innerHeight * .15);
  ScrollTrigger.create({ trigger: '#luna', start: 'top top', end: 'bottom bottom', scrub: true, onUpdate: s => pt(s.progress), onRefresh: s => pt(s.progress) });
  function pt(p) { const e = suave(.08, .85, p), R = Math.hypot(innerWidth, innerHeight) / 2 + 10, rr = r0() + (R - r0()) * e; puerta.style.setProperty('--r', rr + 'px'); puerta.style.setProperty('--z', 1.65 - .65 * e); const g = innerWidth > 860; puerta.style.setProperty('--tx', (g ? -13 : 0) * (1 - e) + '%'); puerta.style.setProperty('--ty', clamp(Math.min((g ? 31 : 22) * (1 - e), 49 - rr / innerHeight * 100 + 7.8 * (1 - e)), 0, 40) + '%'); }
  gsap.fromTo('.luna__pal span:first-child', { xPercent: -30 }, { xPercent: 0, ease: 'none', scrollTrigger: { trigger: '#luna', start: 'top bottom', end: 'top top', scrub: true } });
  gsap.fromTo('.luna__pal span:last-child', { xPercent: 30 }, { xPercent: 0, ease: 'none', scrollTrigger: { trigger: '#luna', start: 'top bottom', end: 'top top', scrub: true } });

  gsap.from('.ninos__masc', { scale: .35, rotation: -72, duration: 1.5, ease: 'power3.out', scrollTrigger: { trigger: '.ninos__foto', start: 'top 72%' } });
  gsap.from('.ninos__masc img', { rotation: 72, scale: 1.6, duration: 1.5, ease: 'power3.out', scrollTrigger: { trigger: '.ninos__foto', start: 'top 72%' } });
  gsap.from('.ninos__flor circle', { scale: 0, transformOrigin: '50% 50%', duration: 1, stagger: .1, ease: 'back.out(1.4)', scrollTrigger: { trigger: '.ninos__foto', start: 'top 65%' } });
  gsap.from('.eq__fig', { xPercent: 14, ease: 'none', scrollTrigger: { trigger: '.eq__sifu', start: 'top 90%', end: 'bottom bottom', scrub: .6 } });
  $$('.med').forEach(m => gsap.from($$('i', m), { scale: 0, rotation: -140, duration: .5, stagger: .025, ease: 'back.out(2)', scrollTrigger: { trigger: m, start: 'top 85%' } }));
  ScrollTrigger.create({ trigger: '#voz', start: 'top 55%', once: true, onEnter: () => golpe(vb[0]) });
  addEventListener('load', () => ScrollTrigger.refresh());
  if (document.fonts) document.fonts.ready.then(() => ScrollTrigger.refresh());
})();
