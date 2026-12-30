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
  matchMedia('(min-width:1241px)').addEventListener('change', e => e.matches && menu(false));
  let yAnt = 0, viento = 0;
  const alScroll = () => {
    const y = scrollY, h = hero.offsetHeight;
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
  /* Grados: la faja de seda se tiñe y las fajas de la viga marcan el avance */
  const G = [['Blanco', '#F7F4EA'], ['Amarillo', '#EFC21C'], ['Naranja', '#E0701A'], ['Verde', '#24803F'], ['Azul', '#2B55AE'], ['Morado', '#6A3191'], ['Rojo', '#B3151B'], ['Marrón I', '#8A5530'], ['Marrón II', '#7D4A28'], ['Marrón III', '#704021'], ['Marrón IV', '#62361B'], ['Marrón V', '#542C15'], ['Negro', '#1C1614']];
  const N = [[0, 'Principiantes', 'La base: posturas, desplazamientos y técnicas de mano.'], [3, 'Iniciados', 'Formas de mano vacía, armas y defensa personal, de acuerdo con el nivel de cada alumno.'], [6, 'Avanzados', 'Después del rojo, el marrón se recorre en cinco pasos, del I al V.'], [12, 'Experto', 'María del Carmen Rodríguez llegó aquí en 2024. Fue la primera de la escuela.']];
  const mecer = (el, g) => hayGsap && !quieto && gsap.fromTo(el, { rotation: g }, { rotation: 0, duration: 2.2, ease: 'elastic.out(1,.28)', overwrite: true });
  const gc = G.map(g => hex(g[1])), gr = $('#grados'), viga = $('#viga'); let gv = 0, act = -1;
  const irGrado = i => scrollTo({ top: scrollY + gr.getBoundingClientRect().top + (gr.offsetHeight - innerHeight) * ((i + .3) / G.length), behavior: quieto ? 'auto' : 'smooth' });
  G.forEach((g, i) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'faja'; b.title = g[0]; b.setAttribute('aria-label', g[0]); b.style.setProperty('--c', g[1]); b.addEventListener('click', () => irGrado(i)); viga.append(b); });
  const fajas = $$('.faja');
  if (hayGsap) gsap.set('#gr-nom', { yPercent: -50, y: 0 });
  const ponGrado = i => {
    if (i === act) return; act = i; const n = [...N].reverse().find(x => i >= x[0]);
    $('#gr-nom').textContent = G[i][0]; $('#gr-niv').textContent = n[1]; $('#gr-txt').textContent = n[2];
    fajas.forEach((b, j) => j === i ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current')); mecer(fajas[i], 6);
    if (hayGsap && !quieto) gsap.fromTo('#gr-nom', { opacity: .15, yPercent: -40 }, { opacity: 1, yPercent: -50, duration: .5, ease: 'power3.out', overwrite: true });
  };
  const colorEn = s => { const i = clamp(gv | 0, 0, 12), f = gv - i, k = suave(.6, 1, f) * 1.25; return i < 12 ? mez(gc[i], gc[i + 1], suave(s - .06, s + .06, k - .12)) : gc[12]; };
  const fg = new Faja([$('#faja')], {
    camino: (s, W, H) => W > 860 ? curva([[-.06, .4], [.08, .55], [.25, .61], [.45, .55], [.64, .63], [.82, .54], [.94, .32], [1.08, .16]])(s, W, H) : curva([[-.15, .4], [.25, .47], [.8, .43], [.9, .5], [.45, .53], [.1, .57], [.5, .6], [1.15, .56]])(s, W, H),
    ancho: W => clamp(W * .037, 21, 54), onda: (W, H) => H * .022, color: colorEn, oscuro: s => mez(colorEn(s), [24, 10, 6], .62), sombra: 'rgba(60,30,10,.16)'
  });
  gr.addEventListener('pointermove', e => { const r = fg.c[0].getBoundingClientRect(); fg.p.x = e.clientX - r.left; fg.p.y = e.clientY - r.top; fg.p.f = Math.min(1, fg.p.f + .09); }, { passive: true });
  const avGrado = () => { const r = gr.getBoundingClientRect(); gv = clamp(-r.top / (gr.offsetHeight - innerHeight), 0, 1) * 13; gv = Math.min(12.999, gv); ponGrado(gv | 0); if (quieto && r.top < innerHeight && r.bottom > 0) fg.pintar(); };
  addEventListener('scroll', avGrado, { passive: true }); avGrado();

  /* Próxima clase, según la hora de Colombia */
  const clases = [...[1, 3, 5].flatMap(d => [[d, 1080, 'Kung Fu adolescentes'], [d, 1170, 'Kung Fu adultos']]), ...[2, 4].flatMap(d => [[d, 1020, 'Kung Fu niños'], [d, 1110, 'Kung Fu niños'], [d, 1180, 'Tai Chi']])];
  /* Festivos de Colombia entre semana: actualizar cada año */
  const festivos = ['2027-01-01', '2027-01-11', '2027-03-22', '2027-03-25', '2027-03-26', '2027-05-10', '2027-05-31', '2027-06-07', '2027-07-05', '2027-07-20', '2027-08-16', '2027-10-18', '2027-11-01', '2027-11-15', '2027-12-08'];
  const ahora = new Date(Date.now() - 5 * 3600e3), min = ahora.getUTCHours() * 60 + ahora.getUTCMinutes();
  let sig, dif = -1, f;
  while (!sig && ++dif < 21) {
    f = new Date(ahora.getTime() + dif * 864e5);
    if (!festivos.includes(f.toISOString().slice(0, 10))) { const c = clases.filter(c => c[0] === f.getUTCDay() && (dif || c[1] > min)).sort((a, b) => a[1] - b[1])[0]; if (c) sig = { c }; }
  }
  const dia = dif === 0 ? 'Hoy' : dif === 1 ? 'Mañana' : ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'][sig.c[0]] + (dif > 6 ? ' ' + f.getUTCDate() : '');
  const hora = `${sig.c[1] / 60 % 12 | 0}:${String(sig.c[1] % 60).padStart(2, '0')} p. m.`, pon = (k, v) => $$(`[data-prox="${k}"]`).forEach(e => { e.textContent = v; });
  pon('t', sig.c[2]); pon('h', `${dia}, ${hora}`); pon('hora', hora); pon('dia', dia);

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

  /* Entrenamiento */
  const eb = $$('#entreno button'), ef = $$('#entreno-fotos img');
  eb.forEach((b, i) => b.addEventListener('click', () => { if (ef[i].classList.contains('on')) return; eb.forEach(x => x.setAttribute('aria-pressed', x === b)); ef.forEach(f => f.classList.remove('on')); ef[i].classList.add('on'); }));

  /* Tablillas de los gritos */
  const vb = $$('#tablillas button');
  vb.forEach(b => b.addEventListener('click', () => { 
    vb.forEach(x => x.setAttribute('aria-pressed', x === b)); if (!hayGsap || quieto) return;
    gsap.fromTo(b, { rotationY: -180 }, { rotationY: 0, duration: .55, ease: 'power3.out' });
    gsap.fromTo($('em', b), { scale: 3.4, opacity: 0, rotation: -14 }, { scale: 1, opacity: 1, rotation: 0, duration: .3, delay: .3, ease: 'power4.in' });
    gsap.fromTo('#tablillas', { x: -8 }, { x: 0, duration: .55, delay: .58, ease: 'elastic.out(1.4,.18)', clearProps: 'transform' });
  }));

  /* Respiración */
  const aire = $('#aire'), at = $('#aire-t'); let resp = false;
  aire.addEventListener('click', () => {
    if (resp) return; resp = true; const circ = $('i', aire); let n = 0;
    const fase = (txt, esc, s) => new Promise(ok => { at.textContent = txt; circ.style.transition = quieto ? 'none' : `transform ${s}s ease-in-out`; circ.style.transform = `scale(${esc})`; setTimeout(ok, s * 1000); });
    (async () => { while (n++ < 3) { await fase('Inhala', .92, 4); await fase('Exhala', .5, 5); } await fase('Otra vez', .66, 1); resp = false; })();
  });

  /* Medallas */
  $$('.med').forEach(m => m.dataset.m.split(',').forEach((n, i) => { for (let k = 0; k < n; k++) { const e = document.createElement('i'); e.style.setProperty('--c', ['#F5CB5C', '#E9E6DC', '#D08A55'][i]); m.append(e); } }));

  /* Formulario demostrativo */
  $('#form').addEventListener('submit', e => {
    e.preventDefault(); const f = e.target, est = $('#form-est'), mal = [f.nombre, f.tel].filter(c => { const v = !c.value.trim(); c.setAttribute('aria-invalid', v); return v; });
    if (mal.length) { est.textContent = 'Escribe tu ' + mal.map(c => c === f.nombre ? 'nombre' : 'teléfono').join(' y tu ') + ' para continuar.'; mal[0].focus(); return; }
    est.textContent = 'Este formulario es una demostración: no se envió ningún dato.'; f.reset();
  });

  const paisaje = () => $$('.gen').forEach(g => g.style.setProperty('--x', -g.offsetLeft + 'px')); paisaje(); addEventListener('resize', paisaje);

  if (!hayGsap || quieto) { document.documentElement.classList.remove('js'); return; }

  /* ---------- Animaciones con GSAP ---------- */
  const mm = gsap.matchMedia();
  mm.add('(min-width:861px)', () => {
    const pista = $('#rollo-pista'), li = $('#linaje'), dist = () => Math.max(0, pista.scrollWidth - innerWidth);
    const alto = () => li.style.setProperty('--alto', dist() + innerHeight + 'px'); alto(); ScrollTrigger.addEventListener('refreshInit', alto);
    gsap.to(pista, { x: () => -dist(), ease: 'none', scrollTrigger: { trigger: li, start: 'top top', end: 'bottom bottom', scrub: .6, invalidateOnRefresh: true } });
    return () => { ScrollTrigger.removeEventListener('refreshInit', alto); li.style.removeProperty('--alto'); };
  });
  /* El paisaje de tinta continúa de un panel al otro */
  ScrollTrigger.addEventListener('refreshInit', paisaje);

  $$('.verso').forEach((v, i) => gsap.from($('.verso__tira', v), { clipPath: 'inset(-5% -20% 100% -20%)', duration: 1.4, delay: i * .25, ease: 'power2.inOut', clearProps: 'clipPath', scrollTrigger: { trigger: '.versos', start: 'top 70%' } }));
  const luna = $('.luna__fijo'), r0 = () => innerWidth > 860 ? Math.min(innerWidth * .16, innerHeight * .3) : Math.min(innerWidth * .33, innerHeight * .16);
  const abrir = p => {
    const e = suave(.08, .85, p), R = Math.hypot(innerWidth, innerHeight) / 2 + 30, rr = r0() + (R - r0()) * e, g = innerWidth > 860;
    luna.style.setProperty('--r', rr + 'px'); luna.style.setProperty('--z', 1.65 - .65 * e); luna.style.setProperty('--tx', (g ? -13 : 0) * (1 - e) + '%');
    luna.style.setProperty('--ty', clamp(Math.min((g ? 31 : 22) * (1 - e), 49 - rr / innerHeight * 100 + 7.8 * (1 - e)), 0, 40) + '%');
  };
  ScrollTrigger.create({ trigger: '#luna', start: 'top top', end: 'bottom bottom', onUpdate: s => abrir(s.progress), onRefresh: s => abrir(s.progress) });
  $$('.sec>.pincel').forEach(p => gsap.fromTo(p, { yPercent: 14 }, { yPercent: -10, ease: 'none', scrollTrigger: { trigger: p.parentNode, start: 'top bottom', end: 'bottom top', scrub: true } }));
  ScrollTrigger.create({ trigger: '#tablillas', start: 'top 75%', once: true, onEnter: () => vb.forEach((f, i) => gsap.fromTo(f, { rotation: -5 }, { rotation: 0, duration: 2.4, delay: i * .08, ease: 'elastic.out(1,.25)' })) });
  gsap.from('.ninos__masc', { scale: .6, duration: 1.5, ease: 'power3.out', scrollTrigger: { trigger: '.ninos__foto', start: 'top 72%' } });
  gsap.from('.ninos__masc img', { scale: 1.4, duration: 1.5, ease: 'power3.out', scrollTrigger: { trigger: '.ninos__foto', start: 'top 72%' } });
  gsap.from('.ninos__flor circle', { scale: 0, transformOrigin: '50% 50%', duration: 1, stagger: .1, ease: 'back.out(1.4)', scrollTrigger: { trigger: '.ninos__foto', start: 'top 65%' } });
  $$('.med').forEach(m => gsap.from($$('i', m), { scale: 0, rotation: -140, duration: .5, stagger: .025, ease: 'back.out(2)', scrollTrigger: { trigger: m, start: 'top 85%' } }));
  addEventListener('load', () => ScrollTrigger.refresh());
  if (document.fonts) document.fonts.ready.then(() => ScrollTrigger.refresh());
})();
