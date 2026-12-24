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

  // Con Google Form enlazado, los CTA vuelven a llevar al formulario en vez de a WhatsApp
  if (formUrl) {
    $$('[data-wa]').forEach(function (a) {
      a.href = '#inscripcion';
      a.removeAttribute('target');
      a.removeAttribute('rel');
    });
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
     Parallax, texto que se ilumina y titular que crece
     (todo desactivado con "reducir movimiento")
     ===================================================== */
  if (!reduceMotion) {
    var vh = window.innerHeight;
    var desktop = window.matchMedia('(min-width: 900px) and (pointer: fine)').matches;
    var amp = desktop ? 1 : 0.55;
    var plx = $$('[data-parallax]').map(function (el) {
      return { el: el, k: parseFloat(el.getAttribute('data-parallax')) || 0, m: parseFloat(el.getAttribute('data-mouse') || '0') };
    });
    var slides = $$('[data-slide]').map(function (el) { return { el: el, k: parseFloat(el.getAttribute('data-slide')) }; });
    var grow = $('[data-grow]');
    var mx = 0, my = 0, tmx = 0, tmy = 0;

    // Palabras del problema: se iluminan según avanza el scroll
    var words = [];
    $$('[data-words]').forEach(function (p) {
      var parts = p.textContent.trim().split(/\s+/);
      p.textContent = '';
      parts.forEach(function (w, i) {
        var sp = document.createElement('span'); sp.className = 'w'; sp.textContent = w;
        p.appendChild(sp); if (i < parts.length - 1) p.appendChild(document.createTextNode(' '));
        words.push(sp);
      });
    });
    var wordsBox = $('[data-words]');

    if (desktop) {
      window.addEventListener('mousemove', function (e) {
        tmx = (e.clientX / window.innerWidth - 0.5) * 2;
        tmy = (e.clientY / window.innerHeight - 0.5) * 2;
      }, { passive: true });
    }
    window.addEventListener('resize', function () { vh = window.innerHeight; }, { passive: true });

    var frame = function () {
      mx += (tmx - mx) * 0.08; my += (tmy - my) * 0.08;
      plx.forEach(function (p) {
        var r = p.el.getBoundingClientRect();
        if (r.bottom < -200 || r.top > vh + 200) return;
        var off = (r.top + r.height / 2 - vh / 2) * p.k * amp;
        p.el.style.translate = (mx * p.m).toFixed(1) + 'px ' + (off + my * p.m * 0.6).toFixed(1) + 'px';
      });
      slides.forEach(function (sl) {
        var r = sl.el.parentNode.getBoundingClientRect();
        if (r.bottom < 0 || r.top > vh) return;
        sl.el.style.translate = ((r.top - vh / 2) * sl.k).toFixed(1) + 'px 0';
      });
      if (wordsBox && words.length) {
        var r = wordsBox.getBoundingClientRect();
        var prog = Math.min(1, Math.max(0, (vh * 0.85 - r.top) / (vh * 0.5)));
        var lit = Math.round(prog * words.length);
        for (var i = 0; i < words.length; i++) words[i].classList.toggle('on', i < lit);
      }
      if (grow) {
        var g = grow.getBoundingClientRect();
        var q = Math.min(1, Math.max(0, (vh - g.top) / (vh * 0.6)));
        grow.style.scale = (0.86 + 0.14 * q).toFixed(3);
      }
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  }

  /* =====================================================
     Cuenta regresiva al inicio de la beta
     ===================================================== */
  function fmt(n) { return (n < 10 ? '0' : '') + n; }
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
      if (!reduceMotion) { parts.s.classList.remove('tick'); void parts.s.offsetWidth; parts.s.classList.add('tick'); }
    };
    tick();
    cdTimer = setInterval(tick, 1000);
  }
})();
