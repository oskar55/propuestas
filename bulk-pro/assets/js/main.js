/* BULK PRO — Landing de lanzamiento · CUARSA
   JavaScript nativo, sin dependencias. */
(function () {
  'use strict';

  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasIO = 'IntersectionObserver' in window;

  /* =====================================================
     Analítica: dataLayer + track()
     Con data-analytics-id vacío, los eventos quedan en
     window.dataLayer y no se envían a ningún servicio.
     ===================================================== */
  window.dataLayer = window.dataLayer || [];
  var analyticsId = (document.body.getAttribute('data-analytics-id') || '').trim();

  function loadScript(src) {
    var s = document.createElement('script');
    s.async = true; s.src = src;
    document.head.appendChild(s);
  }

  if (/^G-/i.test(analyticsId)) {
    // Google Analytics 4
    loadScript('https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(analyticsId));
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', analyticsId);
  } else if (/^\d{6,}$/.test(analyticsId)) {
    // Meta Pixel
    /* eslint-disable */
    !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');
    /* eslint-enable */
    window.fbq('init', analyticsId);
    window.fbq('track', 'PageView');
  }

  function track(event, params) {
    var data = params || {};
    window.dataLayer.push(Object.assign({ event: event }, data));
    if (window.gtag && /^G-/i.test(analyticsId)) window.gtag('event', event, data);
    if (window.fbq) window.fbq('trackCustom', event, data);
  }
  window.track = track;

  /* =====================================================
     Google Form embebido
     ===================================================== */
  var iframe = $('.gform');
  var pending = $('.form-pending');
  var fallbackWrap = $('.form-fallback');
  var fallbackLink = $('[data-form-fallback]');
  var formUrl = iframe ? (iframe.getAttribute('data-form-url') || '').trim() : '';
  var entryOrigen = iframe ? (iframe.getAttribute('data-entry-origen') || '').trim() : '';
  var entryNivel = iframe ? (iframe.getAttribute('data-entry-nivel') || '').trim() : '';

  var utmSource = '';
  try { utmSource = new URLSearchParams(window.location.search).get('utm_source') || ''; } catch (e) { /* sin URLSearchParams */ }

  function buildFormUrl(opts) {
    var u;
    try { u = new URL(formUrl); } catch (e) { return ''; }
    if (opts.embedded) u.searchParams.set('embedded', 'true');
    else u.searchParams.delete('embedded');
    if (entryOrigen && utmSource) u.searchParams.set('entry.' + entryOrigen, utmSource);
    if (opts.coach && entryNivel) u.searchParams.set('entry.' + entryNivel, 'Soy coach');
    return u.toString();
  }

  if (iframe && formUrl) {
    iframe.src = buildFormUrl({ embedded: true });
    iframe.hidden = false;
    if (pending) pending.hidden = true;
    if (fallbackWrap && fallbackLink) {
      fallbackLink.href = buildFormUrl({ embedded: false });
      fallbackWrap.hidden = false;
    }
  }

  if (fallbackLink) {
    fallbackLink.addEventListener('click', function () { track('form_fallback_click'); });
  }

  /* =====================================================
     CTA: seguimiento de clics + botón de coaches
     ===================================================== */
  $$('[data-cta]').forEach(function (el) {
    el.addEventListener('click', function () {
      track('cta_click', { cta_location: el.getAttribute('data-cta') });
    });
  });

  $$('[data-coach]').forEach(function (el) {
    el.addEventListener('click', function () {
      if (iframe && formUrl && entryNivel) {
        iframe.src = buildFormUrl({ embedded: true, coach: true });
        if (fallbackLink) fallbackLink.href = buildFormUrl({ embedded: false, coach: true });
      }
      // el ancla #inscripcion hace el scroll
    });
  });

  // Enlaces del pie aún sin destino
  $$('[data-pendiente]').forEach(function (el) {
    el.addEventListener('click', function (e) { e.preventDefault(); });
  });

  /* =====================================================
     Llegada a la sección del formulario + barra móvil
     ===================================================== */
  var formSection = $('#inscripcion');
  var hero = $('.hero');
  var mbar = $('.mbar');
  var heroOut = false;
  var formIn = false;

  function updateBar() {
    if (!mbar) return;
    var on = heroOut && !formIn;
    mbar.classList.toggle('is-on', on);
    mbar.setAttribute('aria-hidden', on ? 'false' : 'true');
    var a = $('a', mbar);
    if (a) a.tabIndex = on ? 0 : -1;
  }

  if (hasIO && formSection) {
    var formSeen = false;
    new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        formIn = en.isIntersecting;
        if (en.isIntersecting && !formSeen) {
          formSeen = true;
          track('form_section_view');
        }
      });
      updateBar();
    }, { threshold: 0.15 }).observe(formSection);
  }

  if (hasIO && hero) {
    new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { heroOut = !en.isIntersecting; });
      updateBar();
    }, { threshold: 0 }).observe(hero);
  }

  /* =====================================================
     Aparición suave al hacer scroll (una sola vez)
     ===================================================== */
  var reveals = $$('.reveal');
  if (!hasIO || reduceMotion) {
    reveals.forEach(function (el) { el.classList.add('is-in'); });
  } else {
    var ro = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add('is-in');
          obs.unobserve(en.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    reveals.forEach(function (el) { ro.observe(el); });
  }

  /* =====================================================
     Temporizador del mockup (01:30 → 00:00 en bucle)
     ===================================================== */
  var timerEl = $('[data-hero-timer]');
  var ringBar = $('.ring__bar');
  var REST = 90;
  var CIRC = 2 * Math.PI * 52;

  function fmt(n) { return (n < 10 ? '0' : '') + n; }
  function paintTimer(left) {
    if (timerEl) timerEl.textContent = fmt(Math.floor(left / 60)) + ':' + fmt(left % 60);
    if (ringBar) ringBar.style.strokeDashoffset = (CIRC * (1 - left / REST)).toFixed(2);
  }

  if (timerEl) {
    if (reduceMotion) {
      paintTimer(72);
    } else {
      var left = REST;
      paintTimer(left);
      setInterval(function () {
        left = left <= 0 ? REST : left - 1;
        if (left === REST && ringBar) {
          // reinicio sin animar el regreso del anillo
          ringBar.style.transition = 'none';
          paintTimer(left);
          void ringBar.getBoundingClientRect();
          ringBar.style.transition = '';
        } else {
          paintTimer(left);
        }
      }, 1000);
    }
  }

  /* =====================================================
     Cuenta regresiva al inicio de la beta
     ===================================================== */
  var cd = $('[data-countdown]');
  if (cd) {
    var target = new Date(cd.getAttribute('data-countdown')).getTime();
    var grid = $('.countdown__grid', cd);
    var done = $('.countdown__done', cd);
    var parts = {
      d: $('[data-cd="d"]', cd), h: $('[data-cd="h"]', cd),
      m: $('[data-cd="m"]', cd), s: $('[data-cd="s"]', cd)
    };
    var cdTimer = null;

    var tick = function () {
      var diff = target - Date.now();
      if (!(diff > 0)) {
        if (grid) grid.hidden = true;
        if (done) done.hidden = false;
        if (cdTimer) clearInterval(cdTimer);
        return;
      }
      var sec = Math.floor(diff / 1000);
      parts.d.textContent = Math.floor(sec / 86400);
      parts.h.textContent = fmt(Math.floor((sec % 86400) / 3600));
      parts.m.textContent = fmt(Math.floor((sec % 3600) / 60));
      parts.s.textContent = fmt(sec % 60);
    };
    tick();
    cdTimer = setInterval(tick, 1000);
  }
})();
