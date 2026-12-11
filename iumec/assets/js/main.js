/* IUMEC — Propuesta de sitio por CUARSA.
   Este JS solo simula la demo. En WordPress lo resuelven Elementor Pro y WooCommerce:
   menú móvil (Off-Canvas), pestañas (Tabs), búsqueda (Search + Loop Grid),
   filtros (Taxonomy Filter), formularios (Form) y donación (Add To Cart). */
(function () {
  'use strict';
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var norm = function (s) { return s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').trim(); };
  var fmt = function (n) { return '$' + Number(n).toLocaleString('es-CO'); };

  /* Header con sombra al hacer scroll */
  var header = $('#header');
  var onScroll = function () { header.classList.toggle('is-scrolled', window.scrollY > 8); };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* Menú móvil */
  var drawer = $('#drawer'), burger = $('#burger'), lastFocus = null;
  function openDrawer() {
    lastFocus = document.activeElement;
    drawer.hidden = false;
    requestAnimationFrame(function () { drawer.classList.add('is-open'); });
    burger.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
    $('#drawerClose').focus();
  }
  function closeDrawer() {
    drawer.classList.remove('is-open');
    burger.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
    setTimeout(function () { drawer.hidden = true; }, 320);
    if (lastFocus) lastFocus.focus();
  }
  burger.addEventListener('click', openDrawer);
  $('#drawerClose').addEventListener('click', closeDrawer);
  $('#drawerVeil').addEventListener('click', closeDrawer);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !drawer.hidden) closeDrawer(); });
  $$('.drawer__toggle').forEach(function (t) {
    t.addEventListener('click', function () {
      var open = t.getAttribute('aria-expanded') === 'true';
      t.setAttribute('aria-expanded', open ? 'false' : 'true');
      document.getElementById(t.getAttribute('aria-controls')).hidden = open;
    });
  });

  /* Línea de tiempo */
  $$('.timeline').forEach(function (tl) {
    if (!('IntersectionObserver' in window)) { tl.style.setProperty('--progress', '1'); return; }
    var io = new IntersectionObserver(function (en) {
      if (en[0].isIntersecting) { tl.style.setProperty('--progress', '1'); tl.classList.add('is-visible'); io.disconnect(); }
    }, { threshold: 0.35 });
    io.observe(tl);
  });

  /* Pestañas + búsqueda por ciudad (distritos) */
  $$('.tabs').forEach(function (tabs) {
    var btns = $$('[role="tab"]', tabs), panels = $$('[role="tabpanel"]', tabs);
    function select(btn, focus) {
      btns.forEach(function (b) {
        var on = b === btn;
        b.setAttribute('aria-selected', on ? 'true' : 'false');
        b.tabIndex = on ? 0 : -1;
        document.getElementById(b.getAttribute('aria-controls')).hidden = !on;
      });
      if (focus) btn.focus();
    }
    btns.forEach(function (b, i) {
      b.addEventListener('click', function () { select(b); });
      b.addEventListener('keydown', function (e) {
        var n = null;
        if (e.key === 'ArrowRight') n = btns[(i + 1) % btns.length];
        if (e.key === 'ArrowLeft') n = btns[(i - 1 + btns.length) % btns.length];
        if (n) { e.preventDefault(); select(n, true); }
      });
    });
    panels.forEach(function (p) {
      var label = document.createElement('p');
      label.className = 'district-label';
      label.textContent = p.getAttribute('data-district');
      p.insertBefore(label, p.firstChild);
    });
    var input = document.getElementById(tabs.getAttribute('data-search'));
    var empty = $('.districts__empty', tabs);
    if (!input) return;
    input.addEventListener('input', function () {
      var term = norm(input.value), total = 0;
      tabs.classList.toggle('is-searching', term.length > 0);
      panels.forEach(function (p) {
        var hits = 0;
        $$('.churches li, .dir-table tbody tr', p).forEach(function (row) {
          var ok = !term || norm(row.textContent).indexOf(term) !== -1;
          row.hidden = !ok;
          if (ok) hits++;
        });
        p.classList.toggle('is-empty', term.length > 0 && hits === 0);
        total += hits;
      });
      if (!term) select(btns.filter(function (b) { return b.getAttribute('aria-selected') === 'true'; })[0]);
      if (empty) {
        empty.hidden = !(term && total === 0);
        if (!empty.hidden) empty.textContent = 'No encontramos iglesias ni pastores para "' + input.value.trim() + '". Escríbenos por WhatsApp y te ayudamos a encontrar la iglesia más cercana.';
      }
    });
  });

  /* Filtros por categoría (recursos, blog) */
  $$('.filters[data-target]').forEach(function (group) {
    var items = $$(group.getAttribute('data-target') + ' > li');
    $$('button', group).forEach(function (btn) {
      btn.addEventListener('click', function () {
        var f = btn.getAttribute('data-filter');
        $$('button', group).forEach(function (b) { b.setAttribute('aria-pressed', b === btn ? 'true' : 'false'); });
        items.forEach(function (li) { li.classList.toggle('is-hidden', f !== 'todos' && li.getAttribute('data-cat') !== f); });
      });
    });
  });

  /* Donación simulada */
  $$('.donate').forEach(function (box) {
    var btn = $('.donate__btn', box), status = $('.donate__status', box);
    if (!btn) return;
    $$('input[type="radio"]', box).forEach(function (r) {
      r.addEventListener('change', function () { btn.textContent = 'Donar ' + fmt(r.value); status.textContent = ''; });
    });
    btn.addEventListener('click', function () {
      var sel = $('input[type="radio"]:checked', box);
      status.textContent = 'Demo: en el sitio, este botón agrega la donación de ' + fmt(sel.value) + ' al carrito y lleva al pago.';
    });
  });

  /* Formularios de demostración: no envían datos */
  $$('form.form').forEach(function (f) {
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var s = $('.form__status', f);
      if (s) s.textContent = 'Demo: este formulario no envía datos. En el sitio, Elementor lo envía al correo de la sede.';
    });
  });
})();
