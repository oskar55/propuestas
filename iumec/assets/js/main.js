/* IUMEC — Propuesta de home por CUARSA.
   Este JS solo simula la demo. En WordPress, cada función la resuelve Elementor Pro o WooCommerce:
   menú móvil (Off-Canvas), pestañas (Tabs), búsqueda de iglesias (Search + Loop Grid),
   filtro de recursos (Taxonomy Filter) y donación (Add To Cart de WooCommerce). */
(function () {
  'use strict';
  document.documentElement.classList.add('js');

  /* Header con sombra al hacer scroll */
  var header = document.getElementById('header');
  var onScroll = function () { header.classList.toggle('is-scrolled', window.scrollY > 8); };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* Menú móvil (Off-Canvas) */
  var drawer = document.getElementById('drawer');
  var burger = document.getElementById('burger');
  var lastFocus = null;
  function openDrawer() {
    lastFocus = document.activeElement;
    drawer.hidden = false;
    requestAnimationFrame(function () { drawer.classList.add('is-open'); });
    burger.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
    document.getElementById('drawerClose').focus();
  }
  function closeDrawer() {
    drawer.classList.remove('is-open');
    burger.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
    setTimeout(function () { drawer.hidden = true; }, 320);
    if (lastFocus) lastFocus.focus();
  }
  burger.addEventListener('click', openDrawer);
  document.getElementById('drawerClose').addEventListener('click', closeDrawer);
  document.getElementById('drawerVeil').addEventListener('click', closeDrawer);
  drawer.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', closeDrawer); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !drawer.hidden) closeDrawer(); });

  /* Menú activo según la sección visible */
  var links = document.querySelectorAll('.nav__list a');
  if ('IntersectionObserver' in window) {
    var map = {};
    links.forEach(function (a) { map[a.getAttribute('href').slice(1)] = a; });
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting && map[en.target.id]) {
          links.forEach(function (a) { a.classList.remove('is-active'); });
          map[en.target.id].classList.add('is-active');
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    Object.keys(map).forEach(function (id) { var s = document.getElementById(id); if (s) spy.observe(s); });
  }

  /* Línea de tiempo: la línea se completa al entrar en pantalla */
  var tl = document.getElementById('timeline');
  if (tl) {
    if ('IntersectionObserver' in window) {
      var tlo = new IntersectionObserver(function (entries) {
        if (entries[0].isIntersecting) {
          tl.style.setProperty('--progress', '1');
          tl.classList.add('is-visible');
          tlo.disconnect();
        }
      }, { threshold: 0.35 });
      tlo.observe(tl);
    } else {
      tl.style.setProperty('--progress', '1');
    }
  }

  /* Pestañas de distritos */
  var tabs = document.getElementById('districtTabs');
  var tabBtns = Array.prototype.slice.call(tabs.querySelectorAll('[role="tab"]'));
  var panels = Array.prototype.slice.call(tabs.querySelectorAll('[role="tabpanel"]'));
  function selectTab(btn, focus) {
    tabBtns.forEach(function (b) {
      var on = b === btn;
      b.setAttribute('aria-selected', on ? 'true' : 'false');
      b.tabIndex = on ? 0 : -1;
      document.getElementById(b.getAttribute('aria-controls')).hidden = !on;
    });
    if (focus) btn.focus();
  }
  tabBtns.forEach(function (b, i) {
    b.addEventListener('click', function () { selectTab(b); });
    b.addEventListener('keydown', function (e) {
      var n = null;
      if (e.key === 'ArrowRight') n = tabBtns[(i + 1) % tabBtns.length];
      if (e.key === 'ArrowLeft') n = tabBtns[(i - 1 + tabBtns.length) % tabBtns.length];
      if (n) { e.preventDefault(); selectTab(n, true); }
    });
  });
  panels.forEach(function (p) {
    var label = document.createElement('p');
    label.className = 'district-label';
    label.textContent = p.getAttribute('data-district');
    p.insertBefore(label, p.firstChild);
  });

  /* Búsqueda de iglesias por ciudad */
  var q = document.getElementById('q');
  var empty = document.getElementById('searchEmpty');
  var norm = function (s) { return s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').trim(); };
  q.addEventListener('input', function () {
    var term = norm(q.value);
    var total = 0;
    tabs.classList.toggle('is-searching', term.length > 0);
    panels.forEach(function (p) {
      var hits = 0;
      p.querySelectorAll('.churches li').forEach(function (li) {
        var match = !term || norm(li.textContent).indexOf(term) !== -1;
        li.hidden = !match;
        if (match) hits++;
      });
      p.classList.toggle('is-empty', term.length > 0 && hits === 0);
      total += hits;
    });
    if (!term) {
      var current = tabBtns.filter(function (b) { return b.getAttribute('aria-selected') === 'true'; })[0];
      selectTab(current);
    }
    if (term && total === 0) {
      empty.textContent = 'No encontramos iglesias en "' + q.value.trim() + '". Escríbenos por WhatsApp y te ayudamos a encontrar la más cercana.';
      empty.hidden = false;
    } else {
      empty.hidden = true;
    }
  });

  /* Filtro de recursos */
  var filterBtns = document.querySelectorAll('#resFilters button');
  var items = document.querySelectorAll('#shelf li');
  filterBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var f = btn.getAttribute('data-filter');
      filterBtns.forEach(function (b) { b.setAttribute('aria-pressed', b === btn ? 'true' : 'false'); });
      items.forEach(function (li) { li.classList.toggle('is-hidden', f !== 'todos' && li.getAttribute('data-cat') !== f); });
    });
  });

  /* Donación (simulada) */
  var donateBtn = document.getElementById('donateBtn');
  var status = document.getElementById('donateStatus');
  var fmt = function (n) { return '$' + Number(n).toLocaleString('es-CO'); };
  document.querySelectorAll('input[name="monto"]').forEach(function (r) {
    r.addEventListener('change', function () { donateBtn.textContent = 'Donar ' + fmt(r.value); status.textContent = ''; });
  });
  donateBtn.addEventListener('click', function () {
    var sel = document.querySelector('input[name="monto"]:checked');
    status.textContent = 'Demo: en el sitio, este botón agrega la donación de ' + fmt(sel.value) + ' al carrito y lleva al pago.';
  });
})();
