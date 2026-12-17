/* ECOREX. Sin librerías. Todo el contenido se ve aunque este archivo no cargue. */
(function () {
  'use strict';
  document.documentElement.classList.add('con-js');
  var d = document, WA = '573155202090';
  var $ = function (s, r) { return (r || d).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || d).querySelectorAll(s)); };

  /* Menú de celular y panel de productos */
  var abrir = $('.abrir'), menu = $('.menu'), bp = $('[aria-controls=panel-productos]'), panel = $('#panel-productos');
  function verMenu(v) { menu.classList.toggle('abierto', v); abrir.setAttribute('aria-expanded', v); abrir.setAttribute('aria-label', v ? 'Cerrar menú' : 'Abrir menú'); d.body.style.overflow = v ? 'hidden' : ''; }
  function verPanel(v) { if (!panel) return; panel.classList.toggle('abierto', v); bp.setAttribute('aria-expanded', v); }
  if (abrir) abrir.addEventListener('click', function () { verMenu(!menu.classList.contains('abierto')); });
  if (bp) bp.addEventListener('click', function (e) { e.stopPropagation(); verPanel(!panel.classList.contains('abierto')); });
  d.addEventListener('click', function (e) { if (panel && !panel.contains(e.target)) verPanel(false); });
  d.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    if (panel && panel.classList.contains('abierto')) { verPanel(false); bp.focus(); }
    else if (menu && menu.classList.contains('abierto')) { verMenu(false); abrir.focus(); }
  });
  if (menu) $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { if (menu.classList.contains('abierto')) verMenu(false); }); });

  /* Rutas: la vía se tiende una sola vez */
  var rutas = $$('.ruta');
  rutas.forEach(function (r) { $$('.parada', r).forEach(function (p, i) { p.style.setProperty('--n', i); }); });
  if ('IntersectionObserver' in window) {
    var ob = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('lista'); ob.unobserve(e.target); } }); }, { threshold: .15 });
    rutas.forEach(function (r) { ob.observe(r); });
  } else rutas.forEach(function (r) { r.classList.add('lista'); });

  /* Retratos con video: ponga la dirección (.mp4 o YouTube) en data-video y aparece el botón */
  $$('.retrato[data-video]').forEach(function (f) {
    var v = f.dataset.video; if (!v) return;
    var b = d.createElement('button'); b.type = 'button'; b.className = 'ver'; b.textContent = 'Ver la historia'; f.appendChild(b);
    b.addEventListener('click', function () {
      var yt = v.match(/(?:youtu\.be\/|v=|shorts\/|embed\/)([\w-]{11})/), m = d.createElement(yt ? 'iframe' : 'video');
      if (yt) { m.src = 'https://www.youtube-nocookie.com/embed/' + yt[1] + '?autoplay=1&rel=0'; m.allow = 'autoplay; fullscreen'; m.title = 'Historia en video'; }
      else { m.src = v; m.controls = true; m.autoplay = true; m.playsInline = true; }
      f.classList.add('en-video'); $('img', f).replaceWith(m); m.focus();
    });
  });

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

  /* Landing: ?tema=facturas abre la pestaña y la opción del formulario que corresponden al anuncio */
  var tema = new URLSearchParams(location.search).get('tema');
  if (tema && /^[a-z-]+$/.test(tema)) {
    var tb = $('[role=tab][data-tema="' + tema + '"]');
    if (tb) { elegir($$('[role=tab]', tb.parentNode), tb); $$('select[data-temas] option').forEach(function (o) { if (o.dataset.tema === tema) o.selected = true; }); }
  }

  /* Botón fijo de la landing en celular: aparece cuando el formulario sale de pantalla */
  var fijo = $('.fijo'), ag = $('#agendar');
  if (fijo && ag && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (es) { var e = es[0]; fijo.classList.toggle('visible', !e.isIntersecting && e.boundingClientRect.top < 0); }).observe(ag);
  }

  /* Formulario demostrativo: no envía datos. Arma el mensaje para que la persona lo mande por WhatsApp */
  $$('form[data-demo]').forEach(function (f) {
    f.noValidate = true;
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var mal = null;
      $$('[required]', f).forEach(function (c) {
        var m = $('#' + c.id + '-error'), ok = c.value.trim() !== '' && c.checkValidity();
        c.setAttribute('aria-invalid', !ok); m.textContent = ok ? '' : c.dataset.error;
        if (!ok && !mal) mal = c;
      });
      if (mal) { mal.focus(); return; }
      var t = 'Hola, quiero agendar una demostración de ECOREX.';
      $$('input,select,textarea', f).forEach(function (c) { if (c.value.trim()) t += '\n' + $('label[for=' + c.id + ']').textContent.replace(' (opcional)', '') + ': ' + c.value.trim(); });
      var r = $('.respuesta', f);
      $('a', r).href = 'https://wa.me/' + WA + '?text=' + encodeURIComponent(t);
      r.hidden = false; r.focus();
    });
  });
})();
