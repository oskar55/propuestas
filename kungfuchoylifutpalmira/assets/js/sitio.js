/* Común a todas las páginas. Escuela Choy Li Fut Palmira. Propuesta de diseño por CUARSA */
(function () {
  'use strict';
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const conGsap = () => !!window.gsap && !quieto;
  const pesos = n => '$' + n.toLocaleString('es-CO').replace(/,/g, '.');

  /* WhatsApp */
  const wa = t => 'https://wa.me/573178049531?text=' + encodeURIComponent(t);
  $$('[data-wa]').forEach(a => { a.href = wa(a.dataset.wa); a.target = '_blank'; a.rel = 'noopener'; });

  /* Cabecera, menú y submenús */
  const cab = $('#cab'), bm = $('.cab__menu'), flota = $('#flota'), ancho = matchMedia('(min-width:1241px)');
  const subs = $$('.sub'), abreSub = (s, v) => { s.classList.toggle('ab', v); $('button', s).setAttribute('aria-expanded', v); };
  const menu = v => { cab.classList.toggle('abierta', v); bm.setAttribute('aria-expanded', v); $('.cab__menu-txt').textContent = v ? 'Cerrar' : 'Menú'; document.body.style.overflow = v ? 'hidden' : ''; };
  bm.addEventListener('click', () => menu(!cab.classList.contains('abierta')));
  $$('.nav a').forEach(a => a.addEventListener('click', () => { menu(false); subs.forEach(s => abreSub(s, false)); }));
  subs.forEach(s => {
    $('button', s).addEventListener('click', e => { const v = !s.classList.contains('ab') || (ancho.matches && e.detail && s.matches(':hover') && s.dataset.h); s.dataset.h = ''; subs.forEach(x => abreSub(x, x === s && !!v)); });
    s.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse' && ancho.matches) { s.dataset.h = '1'; subs.forEach(x => abreSub(x, x === s)); } });
    s.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse' && ancho.matches) abreSub(s, false); });
    s.addEventListener('focusout', e => { if (ancho.matches && e.relatedTarget && !s.contains(e.relatedTarget)) abreSub(s, false); });
  });
  addEventListener('click', e => { if (!e.target.closest('.sub')) subs.forEach(s => abreSub(s, false)); });
  addEventListener('keydown', e => {
    if (e.key !== 'Escape') return; const s = subs.find(x => x.classList.contains('ab'));
    if (s) { abreSub(s, false); $('button', s).focus(); } else if (cab.classList.contains('abierta')) { menu(false); bm.focus(); }
  });
  ancho.addEventListener('change', () => { menu(false); subs.forEach(s => abreSub(s, false)); });
  let yAnt = scrollY; const pie = $('.pie');
  const alScroll = () => {
    const y = scrollY;
    if (Math.abs(y - yAnt) > 6) { cab.classList.toggle('oculta', y > yAnt && y > 300); if (y > yAnt) subs.forEach(s => ancho.matches && abreSub(s, false)); yAnt = y; }
    if (flota) flota.classList.toggle('ve', y > innerHeight * .7 && pie.getBoundingClientRect().top > innerHeight * .9);
  };
  addEventListener('scroll', alScroll, { passive: true }); alScroll();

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

  /* Tablillas de los gritos */
  const vb = $$('#tablillas button');
  vb.forEach(b => b.addEventListener('click', () => {
    vb.forEach(x => x.setAttribute('aria-pressed', x === b)); if (!conGsap()) return;
    gsap.fromTo(b, { rotationY: -180 }, { rotationY: 0, duration: .55, ease: 'power3.out' });
    gsap.fromTo($('em', b), { scale: 3.4, opacity: 0, rotation: -14 }, { scale: 1, opacity: 1, rotation: 0, duration: .3, delay: .3, ease: 'power4.in' });
    gsap.fromTo('#tablillas', { x: -8 }, { x: 0, duration: .55, delay: .58, ease: 'elastic.out(1.4,.18)', clearProps: 'transform' });
  }));

  /* Formularios demostrativos */
  $$('form.form').forEach(f => f.addEventListener('submit', e => {
    e.preventDefault(); const est = $('.form__est', f), mal = $$('[required]', f).filter(c => { const v = !c.value.trim(); c.setAttribute('aria-invalid', v); return v; });
    if (mal.length) { est.textContent = 'Falta: ' + mal.map(c => c.dataset.n).join(', ') + '.'; mal[0].focus(); return; }
    est.textContent = 'Este formulario es una demostración: no se envió ningún dato.'; f.reset(); f.dispatchEvent(new Event('change'));
  }));

  /* Horario semanal: resaltar un grupo */
  const fh = $$('[data-fgrupo]');
  const filtra = g => { fh.forEach(b => b.setAttribute('aria-pressed', b.dataset.fgrupo === g)); $$('.bloque').forEach(b => b.classList.toggle('apaga', g !== 'todos' && b.dataset.g !== g)); };
  fh.forEach(b => b.addEventListener('click', () => filtra(b.dataset.fgrupo)));

  /* Inscripción: cuánto se paga el primer mes */
  const fi = $('#inscribir'); if (fi) {
    const cal = () => { const m = +fi.grupo.selectedOptions[0].dataset.m; $('#cal-mes').textContent = pesos(m); $('#cal-tot').textContent = pesos(m + 50000); };
    fi.addEventListener('change', cal); cal();
    $$('[data-plan]').forEach(a => a.addEventListener('click', () => { fi.grupo.value = a.dataset.plan; cal(); }));
  }

  /* Filtros de blog y tienda */
  $$('[data-filtros]').forEach(c => { const bs = $$('button', c), it = $$(c.dataset.filtros); bs.forEach(b => b.addEventListener('click', () => { bs.forEach(x => x.setAttribute('aria-pressed', x === b)); it.forEach(x => { x.hidden = b.dataset.f !== 'todo' && x.dataset.c !== b.dataset.f; }); })); });

  /* Galería ampliable */
  const gs = $$('.gal2 button'); if (gs.length) {
    const d = document.createElement('dialog'); d.className = 'visor'; d.setAttribute('aria-label', 'Foto ampliada');
    d.innerHTML = '<img alt=""><p></p><div><button type="button" data-v="-1">Anterior</button><button type="button" data-v="x">Cerrar</button><button type="button" data-v="1">Siguiente</button></div>'; document.body.append(d);
    let n = 0; const pon = i => { n = (i + gs.length) % gs.length; const im = $('img', gs[n]); $('img', d).src = im.src; $('img', d).alt = im.alt; $('p', d).textContent = `Foto ${n + 1} de ${gs.length}`; };
    gs.forEach((b, i) => b.addEventListener('click', () => { pon(i); d.showModal(); }));
    d.addEventListener('click', e => { const v = e.target.dataset.v; if (v === 'x' || e.target === d) d.close(); else if (v) pon(n + +v); });
    d.addEventListener('keydown', e => { if (e.key === 'ArrowRight') pon(n + 1); if (e.key === 'ArrowLeft') pon(n - 1); });
    d.addEventListener('close', () => gs[n].focus());
  }

  /* Videos: se cargan solo al pedirlos */
  $$('.video').forEach(v => v.addEventListener('click', e => { if (!/^http/.test(location.protocol)) return; e.preventDefault(); const f = document.createElement('iframe'); f.src = `https://www.youtube-nocookie.com/embed/${v.dataset.yt}?autoplay=1`; f.title = v.dataset.t; f.allow = 'autoplay; encrypted-media; picture-in-picture'; f.allowFullscreen = true; f.className = 'video__f'; v.replaceWith(f); f.focus(); }));

  /* Tienda y carrito */
  const P = window.PRODUCTOS || {}; let car = {};
  try { car = JSON.parse(localStorage.getItem('clf-carrito')) || {}; } catch (e) { car = {}; }
  Object.keys(car).forEach(k => { if (!P[k] || !(car[k] > 0)) delete car[k]; });
  const cuenta = () => Object.values(car).reduce((a, b) => a + b, 0), total = () => Object.entries(car).reduce((a, [k, n]) => a + P[k].p * n, 0);
  const caja = $('#carrito'), aviso = $('#aviso');
  const guarda = () => {
    try { localStorage.setItem('clf-carrito', JSON.stringify(car)); } catch (e) { /* sin almacenamiento: dura lo que la página */ }
    $$('[data-cuenta]').forEach(e => { e.textContent = cuenta(); e.parentNode.setAttribute('aria-label', `Carrito, ${cuenta()} productos`); }); if (caja) pinta();
  };
  $$('[data-agrega]').forEach(b => b.addEventListener('click', () => { const k = b.dataset.agrega; car[k] = (car[k] || 0) + 1; guarda(); if (aviso) { aviso.firstElementChild.textContent = `Agregaste: ${P[k].n}`; aviso.classList.add('ve'); clearTimeout(aviso.t); aviso.t = setTimeout(() => aviso.classList.remove('ve'), 4500); } }));
  function pinta() {
    const ks = Object.keys(car); $('#car-vacio').hidden = ks.length > 0; $('#car-lleno').hidden = !ks.length;
    $('#car-filas').innerHTML = ks.map(k => `<li><img src="assets/img/${P[k].i}" alt="" width="96" height="117"><div><h3>${P[k].n}</h3><p>${pesos(P[k].p)}</p><div class="cant"><button type="button" data-q="-1" data-k="${k}" aria-label="Quitar uno de ${P[k].n}">−</button><span>${car[k]}</span><button type="button" data-q="1" data-k="${k}" aria-label="Agregar uno de ${P[k].n}">+</button><button type="button" class="quita" data-q="0" data-k="${k}">Eliminar</button></div></div><strong>${pesos(P[k].p * car[k])}</strong></li>`).join('');
    $('#car-total').textContent = pesos(total());
    $('#car-wa').href = wa('Hola, quiero hacer este pedido:\n' + ks.map(k => `${car[k]} x ${P[k].n} (${pesos(P[k].p * car[k])})`).join('\n') + `\nTotal: ${pesos(total())}`);
  }
  if (caja) $('#car-filas').addEventListener('click', e => { const b = e.target.closest('[data-q]'); if (!b) return; const k = b.dataset.k, q = +b.dataset.q; if (!q || car[k] + q < 1) delete car[k]; else car[k] += q; guarda(); const f = $(`[data-k="${k}"][data-q="${q}"]`) || $('#car-lleno h2') || caja; f.focus && f.focus(); });
  guarda();
})();
