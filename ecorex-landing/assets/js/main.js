/* ECOREX. Sin librerías. Todo el contenido se ve aunque este archivo no cargue. */
(function () {
  'use strict';
  var d = document, WA = '573155202090';
  var $ = function (s, r) { return (r || d).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || d).querySelectorAll(s)); };
  var quieto = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  d.documentElement.classList.add('con-js');

  /* Tema del anuncio: ?tema=pedidos | facturas | compras | mensajes */
  var tema = new URLSearchParams(location.search).get('tema');
  if (!/^(pedidos|facturas|compras|mensajes)$/.test(tema || '')) tema = null;

  /* Medición sin credenciales: dataLayer (GTM), gtag (GA4) y fbq (Meta Pixel) si están en la página */
  function medir(nombre, datos) {
    datos = datos || {}; datos.tema = tema || 'ninguno';
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push(Object.assign({ event: nombre }, datos));
    if (typeof window.gtag === 'function') window.gtag('event', nombre, datos);
    if (typeof window.fbq === 'function') {
      if (nombre === 'enviar_formulario_demo') window.fbq('track', 'Lead', datos);
      else window.fbq('trackCustom', 'AgendarDemostracionClic', datos);
    }
  }
  d.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('[data-evento=agendar]');
    if (a) medir('clic_agendar_demostracion', { ubicacion: a.dataset.ubicacion || '' });
  });

  /* Menú de celular y panel de productos */
  var abrir = $('.abrir'), menu = $('.menu'), bp = $('[aria-controls=panel-productos]'), panel = $('#panel-productos');
  function verMenu(v) { menu.classList.toggle('abierto', v); abrir.setAttribute('aria-expanded', v); abrir.setAttribute('aria-label', v ? 'Cerrar menú' : 'Abrir menú'); d.body.style.overflow = v ? 'hidden' : ''; }
  function verPanel(v) { if (!panel) return; panel.classList.toggle('abierto', v); bp.setAttribute('aria-expanded', v); }
  if (abrir) abrir.addEventListener('click', function () { verMenu(!menu.classList.contains('abierto')); });
  if (bp) bp.addEventListener('click', function (e) { e.stopPropagation(); verPanel(!panel.classList.contains('abierto')); });
  d.addEventListener('click', function (e) { if (panel && !panel.contains(e.target) && e.target !== bp) verPanel(false); });
  d.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    if (panel && panel.classList.contains('abierto')) { verPanel(false); bp.focus(); }
    else if (menu && menu.classList.contains('abierto')) { verMenu(false); abrir.focus(); }
  });
  if (menu) $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { if (menu.classList.contains('abierto')) verMenu(false); }); });

  /* Diagrama de flujo: los pasos se completan en orden una sola vez, al entrar en pantalla */
  var ob = ('IntersectionObserver' in window && !quieto) ? new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('lista'); ob.unobserve(e.target); } });
  }, { threshold: .25 }) : null;
  function animar(r) { $$('.flujo', r).forEach(function (f) { if (ob) ob.observe(f); else f.classList.add('lista'); }); }
  animar(d);

  /* Retratos con video: ponga la dirección (.mp4 o YouTube) en data-video y aparece el botón */
  function videos(r) {
    $$('.retrato[data-video]', r).forEach(function (f) {
      var v = f.dataset.video; if (!v || $('.ver', f)) return;
      var b = d.createElement('button'); b.type = 'button'; b.className = 'ver'; b.textContent = 'Ver la historia'; f.appendChild(b);
      b.addEventListener('click', function () {
        var yt = v.match(/(?:youtu\.be\/|v=|shorts\/|embed\/)([\w-]{11})/), m = d.createElement(yt ? 'iframe' : 'video');
        if (yt) { m.src = 'https://www.youtube-nocookie.com/embed/' + yt[1] + '?autoplay=1&rel=0'; m.allow = 'autoplay; fullscreen'; m.title = 'Historia en video'; }
        else { m.src = v; m.controls = true; m.autoplay = true; m.playsInline = true; }
        f.classList.add('en-video'); $('img', f).replaceWith(m); m.focus();
      });
    });
  }
  videos(d);

  /* Pestañas con teclado */
  function elegir(tabs, t, foco) {
    tabs.forEach(function (x) { var s = x === t; x.setAttribute('aria-selected', s); x.tabIndex = s ? 0 : -1; $('#' + x.getAttribute('aria-controls')).hidden = !s; });
    if (foco) t.focus();
  }
  $$('[role=tablist]').forEach(function (l) {
    var tabs = $$('[role=tab]', l);
    elegir(tabs, tabs[0]);
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { elegir(tabs, t); });
      t.addEventListener('keydown', function (e) {
        var k = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
        if (k) { e.preventDefault(); elegir(tabs, tabs[(i + k + tabs.length) % tabs.length], true); }
      });
    });
  });

  /* Landing: el inicio y "Cómo funciona" cambian según el problema (plantillas <template data-tema>) */
  function ponerTema(t, partes) {
    (partes || ['inicio', 'como']).forEach(function (p) {
      var dest = $('[data-variable=' + p + ']'), pl = $('template[data-tema="' + t + '"][data-parte="' + p + '"]');
      if (!dest || !pl) return;
      dest.innerHTML = pl.innerHTML; animar(dest); videos(dest);
    });
    $$('.problema').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.tema === t); });
    $$('select[data-temas] option').forEach(function (o) { o.selected = o.dataset.tema === t; });
  }
  if (tema && $('[data-variable]')) ponerTema(tema);
  $$('.problema').forEach(function (b) {
    b.addEventListener('click', function () {
      tema = b.dataset.tema; ponerTema(tema, ['como']);
      try { history.replaceState(null, '', '?tema=' + tema + location.hash); } catch (e) {}
      medir('elegir_problema', { problema: tema });
    });
  });

  /* Botón fijo de la landing en celular: aparece cuando el inicio sale de pantalla y se esconde en el formulario */
  var fijo = $('.fijo'), ini = $('#inicio'), ag = $('#agendar');
  if (fijo && ini && ag && 'IntersectionObserver' in window) {
    var vIni = true, vAg = false, poner = function () { fijo.classList.toggle('visible', !vIni && !vAg); };
    new IntersectionObserver(function (es) { vIni = es[0].isIntersecting; poner(); }).observe(ini);
    new IntersectionObserver(function (es) { vAg = es[0].isIntersecting; poner(); }).observe(ag);
  }

  /* Formulario demostrativo: no envía datos. Arma el mensaje para que la persona lo mande por WhatsApp */
  $$('form[data-demo]').forEach(function (f) {
    f.noValidate = true;
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var mal = null;
      $$('[required]', f).forEach(function (c) {
        var m = $('#' + c.id + '-error'), ok = c.type === 'checkbox' ? c.checked : (c.value.trim() !== '' && c.checkValidity());
        c.setAttribute('aria-invalid', !ok); m.textContent = ok ? '' : c.dataset.error;
        if (!ok && !mal) mal = c;
      });
      if (mal) { mal.focus(); return; }
      var t = 'Hola, quiero agendar una demostración de ECOREX.';
      $$('input:not([type=checkbox]),select,textarea', f).forEach(function (c) { if (c.value.trim()) t += '\n' + $('label[for=' + c.id + ']').textContent.replace(' (opcional)', '') + ': ' + c.value.trim(); });
      var r = $('.respuesta', f), sel = $('select', f), op = sel && sel.options[sel.selectedIndex];
      $('a', r).href = 'https://wa.me/' + WA + '?text=' + encodeURIComponent(t);
      r.hidden = false; r.focus();
      medir('enviar_formulario_demo', { proceso: op ? (op.dataset.tema || op.textContent) : '' });
    });
  });
})();
