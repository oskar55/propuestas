/* Escuela Choy Li Fut Palmira. Propuesta de diseño por CUARSA */
(function () {
  'use strict';
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hayGsap = !!(window.gsap && window.ScrollTrigger);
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
  let yAnt = 0;
  const alScroll = () => {
    const y = scrollY, h = hero.offsetHeight;
    if (Math.abs(y - yAnt) > 6) { cab.classList.toggle('oculta', y > yAnt && y > 300); yAnt = y; }
    flota.classList.toggle('ve', y > h * .8 && contacto.getBoundingClientRect().top > innerHeight * .8);
  };
  addEventListener('scroll', alScroll, { passive: true }); alScroll();

  /* Grados: fajas colgadas de la viga */
  const N = [
    ['Principiantes', 'La base: posturas, desplazamientos y técnicas de mano.', [['Blanco', '#F4F1E8'], ['Amarillo', '#EFC21C'], ['Naranja', '#E0701A']]],
    ['Iniciados', 'Formas de mano vacía, armas y defensa personal, de acuerdo con el nivel de cada alumno.', [['Verde', '#24803F'], ['Azul', '#2B55AE'], ['Morado', '#6A3191']]],
    ['Avanzados', 'Después del rojo, el marrón se recorre en cinco pasos, del I al V.', [['Rojo', '#B3151B'], ['Marrón I', '#7A4722', 'I'], ['Marrón II', '#7A4722', 'II'], ['Marrón III', '#7A4722', 'III'], ['Marrón IV', '#7A4722', 'IV'], ['Marrón V', '#7A4722', 'V']]],
    ['Experto', 'María del Carmen Rodríguez llegó aquí en 2024. Fue la primera de la escuela.', [['Negro', '#1C1614']]]
  ];
  const viga = $('#viga'), sel = $('#gr-sel');
  const mecer = (el, g) => hayGsap && !quieto && gsap.fromTo(el, { rotation: g }, { rotation: 0, duration: 2.2, ease: 'elastic.out(1,.28)', overwrite: true });
  N.forEach(n => {
    const d = document.createElement('div'); d.className = 'niv'; d.innerHTML = '<div></div><h3>' + n[0] + '</h3>';
    n[2].forEach(g => {
      const b = document.createElement('button'); b.className = 'faja'; b.type = 'button'; b.style.setProperty('--c', g[1]); b.setAttribute('aria-label', g[0]); b.setAttribute('aria-pressed', 'false'); b.textContent = g[2] || '';
      b.addEventListener('click', () => { $$('.faja').forEach(x => x.setAttribute('aria-pressed', x === b)); sel.innerHTML = '<b>' + g[0] + '</b>' + n[1]; mecer(b, 5); });
      b.addEventListener('pointerenter', e => e.pointerType === 'mouse' && mecer(b, 3)); d.firstChild.append(b);
    }); viga.append(d);
  });
  $('.faja').setAttribute('aria-pressed', 'true'); sel.innerHTML = '<b>Blanco</b>' + N[0][1];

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
  vb.forEach(b => b.addEventListener('click', () => { vb.forEach(x => x.setAttribute('aria-pressed', x === b)); mecer(b, 7); }));

  /* Respiración */
  const aire = $('#aire'), at = $('#aire-t'); let resp = false;
  aire.addEventListener('click', () => {
    if (resp) return; resp = true; const circ = $('i', aire); let n = 0;
    const fase = (txt, esc, s) => new Promise(ok => { at.textContent = txt; circ.style.transition = quieto ? 'none' : `transform ${s}s ease-in-out`; circ.style.transform = `scale(${esc})`; setTimeout(ok, s * 1000); });
    (async () => { while (n++ < 3) { await fase('Inhala', .92, 4); await fase('Exhala', .5, 5); } await fase('Otra vez', .66, 1); resp = false; })();
  });

  /* Medallas */
  $$('.med').forEach(m => m.dataset.m.split(',').forEach((n, i) => { for (let k = 0; k < n; k++) { const e = document.createElement('i'); e.style.setProperty('--c', ['#C98A12', '#8F9291', '#8F4A1E'][i]); m.append(e); } }));

  /* Formulario demostrativo */
  $('#form').addEventListener('submit', e => {
    e.preventDefault(); const f = e.target, est = $('#form-est'), mal = [f.nombre, f.tel].filter(c => { const v = !c.value.trim(); c.setAttribute('aria-invalid', v); return v; });
    if (mal.length) { est.textContent = 'Escribe tu ' + mal.map(c => c === f.nombre ? 'nombre' : 'teléfono').join(' y tu ') + ' para continuar.'; mal[0].focus(); return; }
    est.textContent = 'Este formulario es una demostración: no se envió ningún dato.'; f.reset();
  });

  const paisaje = () => $$('.gen').forEach(g => g.style.setProperty('--x', -g.offsetLeft + 'px')); paisaje(); addEventListener('resize', paisaje);

  if (!hayGsap || quieto) { document.documentElement.classList.remove('js'); return; }

  /* ---------- Animaciones con GSAP ---------- */
  /* Las puertas del salón se abren al llegar */
  const enlaza = location.hash && location.hash !== '#inicio';
  if (enlaza) $('.puertas').remove();
  else gsap.timeline({ defaults: { ease: 'power2.inOut' } })
    .to('.puerta--i', { rotationY: -104, duration: 1.7 }, .45).to('.puerta--d', { rotationY: 104, duration: 1.7 }, .45)
    .from('.hero__fig', { scale: .94, transformOrigin: '50% 100%', duration: 1.9, ease: 'power2.out' }, .45)
    .from('.altar__tira', { clipPath: 'inset(0 -20% 100% -20%)', duration: 1.1, stagger: .15 }, 1.1)
    .from('.hero__txt > *', { opacity: 0, duration: .8, stagger: .12 }, 1.3)
    .add(() => $('.puertas').remove());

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
  ScrollTrigger.create({ trigger: viga, start: 'top 75%', once: true, onEnter: () => $$('.faja').forEach((f, i) => gsap.fromTo(f, { rotation: 7 }, { rotation: 0, duration: 2.6, delay: i * .06, ease: 'elastic.out(1,.25)' })) });
  ScrollTrigger.create({ trigger: '#tablillas', start: 'top 75%', once: true, onEnter: () => vb.forEach((f, i) => gsap.fromTo(f, { rotation: -5 }, { rotation: 0, duration: 2.4, delay: i * .08, ease: 'elastic.out(1,.25)' })) });
  gsap.from('.ninos__masc', { scale: .6, duration: 1.5, ease: 'power3.out', scrollTrigger: { trigger: '.ninos__foto', start: 'top 72%' } });
  gsap.from('.ninos__masc img', { scale: 1.4, duration: 1.5, ease: 'power3.out', scrollTrigger: { trigger: '.ninos__foto', start: 'top 72%' } });
  gsap.from('.ninos__flor circle', { scale: 0, transformOrigin: '50% 50%', duration: 1, stagger: .1, ease: 'back.out(1.4)', scrollTrigger: { trigger: '.ninos__foto', start: 'top 65%' } });
  $$('.med').forEach(m => gsap.from($$('i', m), { scale: 0, rotation: -140, duration: .5, stagger: .025, ease: 'back.out(2)', scrollTrigger: { trigger: m, start: 'top 85%' } }));
  addEventListener('load', () => ScrollTrigger.refresh());
  if (document.fonts) document.fonts.ready.then(() => ScrollTrigger.refresh());
})();
