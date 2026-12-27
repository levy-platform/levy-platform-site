/* Levy Platform v10: everything that moves on the site. No libraries, no build step.
   The page is complete without this file. Nothing is hidden before it runs, and it hides
   only things that are still below the screen. With "reduce motion" on, the scenes stay plain lists. */
(function () {
  'use strict';
  var root = document.documentElement;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var wide = matchMedia('(min-width: 62.5em) and (min-height: 37.5em)'); /* in em, so it follows the reader's text size */
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return [].slice.call((c || document).querySelectorAll(s)); };
  var el = function (html) { var t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstChild; };
  var clamp = function (n) { return n < 0 ? 0 : n > 1 ? 1 : n; };
  var ease = function (n) { return n < 0.5 ? 2 * n * n : 1 - Math.pow(2 - 2 * n, 2) / 2; };
  root.classList.add('js');

  /* links glide to their place, but only once the page has been touched: a page that is opened or reloaded further down starts right there */
  ['pointerdown', 'keydown'].forEach(function (e) { addEventListener(e, function () { root.classList.add('glide'); }, { once: true, capture: true }); });

  /* ---------- menu on phones: a native dialog, so Esc, focus and screen readers work by themselves ---------- */
  var menu = $('.menu'), burger = $('.burger');
  if (menu && burger && menu.showModal) {
    burger.addEventListener('click', function () { menu.showModal(); });
    menu.addEventListener('click', function (e) { if (e.target.closest('a, .menu-x')) menu.close(); });
    menu.addEventListener('close', function () { spot = null; wake(); }); /* the reader's place (below) is noted afresh. An old one would stop the link that was just tapped */
  } else if (burger) burger.hidden = true;

  /* ---------- headlines: split by word, never by letter (Hebrew), and lift each word out of its mask ---------- */
  function split(h) {
    h.plain = h.innerHTML; /* put back once the words are up, so the page never keeps the headline twice */
    var label = h.innerHTML.replace(/<br\s*\/?>/gi, ' ').replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
    var n = 0, texts = [], walk = document.createTreeWalker(h, NodeFilter.SHOW_TEXT);
    while (walk.nextNode()) if (walk.currentNode.nodeValue.trim() && !walk.currentNode.parentNode.closest('.dot')) texts.push(walk.currentNode);
    texts.forEach(function (t) {
      var frag = document.createDocumentFragment();
      t.nodeValue.split(/(\s+)/).forEach(function (part) {
        if (!part) return;
        if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
        var w = el('<span class="w" aria-hidden="true"><span class="wi"></span></span>');
        w.firstChild.textContent = part; w.firstChild.style.setProperty('--i', n++);
        frag.appendChild(w);
      });
      t.parentNode.replaceChild(frag, t);
    });
    $$('.dot', h).forEach(function (d) { /* keep the full stop on the line of its word */
      d.setAttribute('aria-hidden', 'true');
      var w = d.previousSibling;
      if (!w || !w.classList || !w.classList.contains('w')) return;
      var keep = el('<span class="nb"></span>');
      w.parentNode.insertBefore(keep, w); keep.appendChild(w); keep.appendChild(d);
    });
    h.style.setProperty('--n', n);
    var sr = el('<span class="sr"></span>'); sr.textContent = label;
    h.insertBefore(sr, h.firstChild);
  }
  if (!reduce && 'IntersectionObserver' in window) {
    var arrive = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        var t = e.target;
        arrive.unobserve(t); t.classList.add('in'); t.classList.remove('wait');
        if (t.plain) setTimeout(function () { if ($('.w', t)) { t.innerHTML = t.plain; t.classList.remove('in'); } }, 2000);
      });
    }, { rootMargin: '0px 0px -10% 0px' });
    $$('[data-split], .bar, .desk').forEach(function (h) {
      if (h.getBoundingClientRect().top < innerHeight) return; /* already on screen: leave it alone */
      if (h.hasAttribute('data-split')) split(h);
      h.classList.add('wait'); arrive.observe(h);
    });
  }

  /* ---------- films: play while on screen, captions follow, and the button always wins ---------- */
  $$('video[data-film]').forEach(function (film) {
    var box = film.closest('.hv'), btn = $('.film-btn', box), caps = $$('[data-at]', box);
    var save = navigator.connection && navigator.connection.saveData, stopped = reduce || save, seen = false;
    function state() {
      btn.classList.toggle('is-paused', film.paused);
      btn.setAttribute('aria-label', btn.dataset[film.paused ? 'play' : 'pause']);
    }
    function play() { var go = film.play(); if (go) go.catch(state); }
    film.removeAttribute('controls'); film.removeAttribute('poster'); /* both are for a page without this script; the still under the film is enough here */
    btn.hidden = false; state();
    film.addEventListener('play', state);
    film.addEventListener('pause', state);
    film.addEventListener('error', function () { btn.hidden = true; }); /* no film: its still stays, without a button that does nothing */
    film.addEventListener('timeupdate', function () {
      var on = 0;
      caps.forEach(function (c, k) { if (film.currentTime >= +c.dataset.at) on = k; });
      caps.forEach(function (c, k) { c.classList.toggle('show', k === on); });
    });
    btn.addEventListener('click', function () { stopped = !film.paused; if (stopped) film.pause(); else play(); });
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) {
      seen = es[es.length - 1].isIntersecting;
      if (!seen) film.pause(); else if (!stopped) play();
    }, { threshold: 0.2 }).observe(film);
    /* phones freeze the film when the visitor goes to WhatsApp; carry on when they come back */
    function back() { if (!document.hidden && seen && !stopped && film.paused) play(); }
    document.addEventListener('visibilitychange', back);
    addEventListener('pageshow', back);
  });

  /* ---------- a phone without a film walks through the app's screens (used on /en/); they are copied from the day section ---------- */
  $$('[data-cycle]').forEach(function (box) {
    var host = $('.ip-in', box), btn = $('.film-btn', box), caps = $$('.cap-steps li', box), src = $$('.day .scr');
    if (!src.length || !('IntersectionObserver' in window)) return;
    var n = 0, timer = 0, seen = false, stopped = reduce;
    host.textContent = '';
    src.forEach(function (s) { host.appendChild(s.cloneNode(true)); });
    host.classList.add('live', 'cycle');
    function show(i) {
      n = i;
      [].forEach.call(host.children, function (s, k) { s.classList.toggle('is-on', k === i); });
      caps.forEach(function (c, k) { c.classList.toggle('show', k === i); });
    }
    function run() {
      clearInterval(timer);
      if (seen && !stopped) timer = setInterval(function () { show((n + 1) % src.length); }, 4600);
      btn.classList.toggle('is-paused', stopped);
      btn.setAttribute('aria-label', btn.dataset[stopped ? 'play' : 'pause']);
    }
    btn.hidden = false;
    btn.addEventListener('click', function () { stopped = !stopped; if (!stopped) show((n + 1) % src.length); run(); });
    new IntersectionObserver(function (es) { seen = es[es.length - 1].isIntersecting; run(); }, { threshold: 0.2 }).observe(host);
    requestAnimationFrame(function () { show(0); });
  });

  /* ---------- the scroll loop: runs only while something is still moving ----------
     read() says where a scene should be (0 to 1, or null when it is off); write() draws it, a little behind the finger */
  var scenes = [], running = false, last = 0, watch = [];
  function tick(now) {
    var k = 1 - Math.exp(-Math.min(60, Math.max(8, now - last)) / 95), busy = false;
    last = now;
    watch.forEach(function (f) { f(); });
    scenes.forEach(function (s) {
      var t = s.read();
      if (t === null) { s.v = null; return; }
      if (s.v == null) s.v = t; else s.v += (t - s.v) * k;
      if (Math.abs(t - s.v) < 0.0008) s.v = t; else busy = true;
      if (s.v !== s.drawn) { s.drawn = s.v; s.write(s.v); }
    });
    if (busy) requestAnimationFrame(tick); else running = false;
  }
  function wake() { if (!running) { running = true; last = performance.now(); requestAnimationFrame(tick); } }
  addEventListener('scroll', wake, { passive: true });
  addEventListener('resize', wake);
  addEventListener('load', wake);

  /* the reader's place. When a tablet is turned, or a window is put on half the screen, the page becomes several screens longer or shorter.
     What was in the middle of the window goes back there. On touch screens the height does not count: the browser's own bar changes it all the time */
  var mouse = matchMedia('(hover: hover)').matches, spot = null, paper = false, settled = false;
  addEventListener('load', function () { setTimeout(function () { settled = true; }, 600); }); /* until then the browser may still be looking for the place itself */
  function box(x) { /* from where to where it is read; a pinned scene starts and ends when it fills the window */
    var r = x.getBoundingClientRect(), half = x.matches('.pin > .mess-run, .pin > .day-run') ? innerHeight / 2 : 0;
    return { top: r.top + half, height: r.height - 2 * half, pin: half };
  }
  watch.push(function () {
    if (paper) return;
    var w = root.clientWidth, m = innerHeight / 2, shape = [w, wide.matches, mouse && root.clientHeight].join(); /* not innerHeight: in Safari zooming with two fingers changes it */
    if (settled && spot && spot.shape !== shape && scrollY > 99) spot.at.some(function (a) {
      var r = box(a[0]);
      if (r.height) scrollBy({ top: r.top + r.height * (r.pin ? a[1] : clamp(a[1])) - (w === spot.w ? spot.m : m), behavior: 'instant' });
      return r.height; /* something that is not shown any more: then its section */
    });
    var e = document.elementFromPoint(w / 2, m);
    if (!e || e === root || e.closest('dialog')) return; /* the menu is open, and the page behind it stands still */
    e = e.closest('.mess-run, .day-run') || e;
    for (var x = e; x; x = x.parentElement) if (/sticky|fixed/.test(getComputedStyle(x).position)) e = x.parentElement;
    spot = { w: w, m: m, shape: shape, at: [e, e.closest('section') || e].map(function (x) { var r = box(x); return [x, (m - r.top) / r.height]; }) };
  });

  /* the menu bar, and the browser's own bar, take the colour of the section under them */
  var nav = $('.nav'), darks = $$('.dark').filter(function (d) { return !d.closest('.menu'); }), theme = $('meta[name=theme-color]'), light = theme && theme.content;
  if (nav) watch.push(function () {
    nav.classList.toggle('scrolled', scrollY > 10);
    var on = darks.some(function (d) { var r = d.getBoundingClientRect(); return r.top <= 32 && r.bottom > 32; });
    if (nav.classList.contains('on-dark') === on) return;
    nav.classList.toggle('on-dark', on);
    if (theme) theme.content = on ? '#12100D' : light;
  });

  /* a pinned scene has to fit its window. With larger text, or wider spacing set by the reader, it may not: then it is a plain list, and nothing is cut */
  var room = function (pin) { return pin.clientHeight - parseFloat(getComputedStyle(pin).paddingTop); };
  var resized = function (e, fn) { if (window.ResizeObserver) new ResizeObserver(fn).observe(e); else if (document.fonts) document.fonts.ready.then(fn); };

  /* ---------- from mess to order ---------- */
  var mess = $('.mess');
  if (mess && !reduce) (function () {
    var cards = $$('.mz', mess), run = $('.mess-run', mess), pin = $('.mess-pin', mess), all = $('.mess-grid', mess), w = false; /* w: pinned */
    /* where each thing lies on the desk before it is tidied: x, y, degrees, and what is on top of what */
    var DESK = [[-66, 10, -8, 6], [12, -12, 4, 3], [72, 2, 9, 5], [-52, -4, 6, 4], [-14, 20, -5, 1], [62, -12, -9, 2]], dir = root.dir === 'rtl' ? 1 : -1;
    function put(c, p, f) {
      c.style.setProperty('--p', p.toFixed(4)); c.style.setProperty('--f', f.toFixed(4));
      c.classList.toggle('turned', f > 0.5);
    }
    function lay() {
      w = wide.matches;
      mess.classList.toggle('pin', w);
      if (w && Math.max($('h2', pin).offsetHeight, $('.mess-a', pin).offsetHeight) + parseFloat(getComputedStyle(pin).rowGap) + all.offsetHeight > room(pin)) { w = false; mess.classList.remove('pin'); }
      mess.classList.remove('tidy');
      /* things pile up towards the middle. In a low window they spread less downwards, so the last captions stay on screen */
      var z = cards[cards.length - 1], ky = clamp((z.offsetParent.clientHeight - z.offsetTop - z.offsetHeight - 8) / 20), size = parseFloat(getComputedStyle(z).getPropertyValue('--z')) || 1;
      cards.forEach(function (c, i) {
        var d = DESK[i];
        c.style.setProperty('--x', w ? d[0] * dir * size : 0); c.style.setProperty('--y', w ? d[1] * size * (d[1] > 0 ? ky : 1) : 0);
        c.style.setProperty('--r', w ? d[2] : d[2] * 0.6); c.style.zIndex = w ? d[3] : '';
      });
      scenes.forEach(function (s) { s.drawn = s.v = null; });
      wake();
    }
    mess.classList.add('live');
    scenes.push({
      read: function () { if (!w) return null; var r = run.getBoundingClientRect(); return clamp(-r.top / (r.height - innerHeight)); },
      write: function (p) {
        cards.forEach(function (c, i) { var at = 0.07 + i * 0.085; put(c, ease(clamp((p - at) / 0.3)), ease(clamp((p - at - 0.03) / 0.24))); });
        mess.classList.toggle('tidy', p > 0.62);
      }
    });
    cards.forEach(function (c) {
      var card = $('.mz-z', c);
      scenes.push({
        read: function () { if (w) return null; var r = card.parentNode.parentNode.getBoundingClientRect(); return clamp((innerHeight * 0.76 - r.top - r.height / 2) / (innerHeight * 0.26)); },
        write: function (p) { put(c, ease(clamp(p / 0.8)), ease(p)); }
      });
    });
    wide.addEventListener('change', lay);
    /* only when the width changes: on phones the address bar changes the height all the time */
    var seen = innerWidth;
    addEventListener('resize', function () { if (wide.matches || innerWidth !== seen) { seen = innerWidth; lay(); } });
    lay(); resized(all, lay);
  })();

  /* ---------- one working day ---------- */
  var day = $('.day');
  if (day && !reduce) (function () {
    var steps = $$('.day-step', day), grid = $('.day-g', day), run = $('.day-run', day), list = $('.day-steps', day), pin = $('.day-pin', day), inner = $('.day-in', day), w = null; /* w: pinned */
    var crops = steps.map(function (s) { return $('.day-crop .ip-in', s); }), screens = steps.map(function (s) { return $('.scr', s); });
    var strip = '<i><b>' + '0123456789'.replace(/./g, '<span>$&</span>') + '</b></i>', cur = -1;
    var clk = el('<div class="clk" aria-hidden="true"><span class="clk-h">' + strip + strip + '</span><span class="clk-c"></span><span class="clk-m">' + strip + strip + '</span></div>');
    var phone = el('<div class="iphone day-phone" aria-hidden="true" data-nosnippet><div class="ip-screen"><div class="ip-in"></div><span class="ip-island"></span><span class="ip-home"></span></div></div>');
    var when = steps.map(function (s) { return { t: $('time', s).textContent.trim(), d: $('.day-when span', s).textContent.trim(), h: $('h3', s).textContent.trim() }; });
    var name = el('<span class="day-name" aria-hidden="true"></span>');
    var line = el('<div class="day-nav"><div class="day-dots"></div></div>'), dots = line.firstChild;
    when.forEach(function (w, i) {
      var b = el('<button type="button"></button>'); b.textContent = w.t; b.setAttribute('aria-label', w.t + ', ' + w.h);
      b.addEventListener('click', function () { var r = run.getBoundingClientRect(); scrollTo({ top: scrollY + r.top + (r.height - innerHeight) * (i + 0.5) / steps.length, behavior: 'smooth' }); });
      dots.appendChild(b);
    });
    grid.insertBefore(clk, list); grid.appendChild(phone); grid.appendChild(line);
    var digits = $$('.clk b', day);

    function show(i) {
      if (i === cur) return;
      cur = i;
      steps.forEach(function (s, k) { s.classList.toggle('is-on', k === i); });
      screens.forEach(function (s, k) { s.classList.toggle('is-on', k === i || (!w && (k < i || s.classList.contains('is-on')))); });
      [].forEach.call(dots.children, function (b, k) { if (k === i) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); });
      when[i].t.replace(':', '').split('').forEach(function (n, k) { digits[k].style.setProperty('--d', n); });
      name.textContent = when[i].d;
    }
    function mode(on) { day.classList.toggle('pin', on); day.classList.toggle('flow', !on); return on; }
    function lay() {
      var was = w;
      w = mode(wide.matches);
      if (w && inner.offsetHeight > room(pin)) w = mode(false);
      if (w === was) return;
      screens.forEach(function (s, k) { (w ? $('.ip-in', phone) : crops[k]).appendChild(s); s.classList.remove('is-on'); });
      (w ? line : clk).insertBefore(name, w ? dots : null);
      cur = -1; wake();
    }
    day.classList.add('live');
    wide.addEventListener('change', lay);
    addEventListener('resize', function () { if (wide.matches) lay(); });
    lay(); resized(list, lay);
    watch.push(function () {
      if (w) {
        var r = run.getBoundingClientRect(), at = clamp(-r.top / (r.height - innerHeight)) * steps.length, early = r.top > innerHeight * 0.15;
        show(Math.min(steps.length - 1, Math.floor(at)));
        dots.style.setProperty('--p', Math.min(steps.length - 1, at).toFixed(3)); /* the line between the times */
        day.classList.toggle('early', early); /* the first scene waits until the phone is in place */
        if (cur === 0) screens[0].classList.toggle('is-on', !early);
        return;
      }
      var on = 0;
      steps.forEach(function (s, k) { if (s.getBoundingClientRect().top < innerHeight * 0.54) on = k; });
      show(on);
      screens[0].classList.toggle('is-on', on > 0 || steps[0].getBoundingClientRect().top < innerHeight * 0.54); /* the first scene waits until it is seen */
    });
  })();

  /* ---------- the project list: the window beside it shows the system that is being read about ---------- */
  var cards = $$('.idx-w .n'), rows = $$('.idx-show ul > li');
  if (cards.length) {
    var pick = function (i) { [cards, rows].forEach(function (l) { l.forEach(function (x, k) { x.classList.toggle('is-on', k === i); }); }); };
    rows.forEach(function (r, i) { ['pointerenter', 'focusin'].forEach(function (e) { r.addEventListener(e, function () { pick(i); }); }); });
    watch.push(function () {
      var n = 0;
      rows.forEach(function (r, i) { if (r.getBoundingClientRect().top < innerHeight * 0.5) n = i; });
      if (mouse) rows.forEach(function (r, i) { if (r.matches(':hover')) n = i; }); /* the row under the mouse wins, also while the page scrolls */
      pick(n);
    });
  }

  /* ---------- the website service proves itself: how long this very page took to appear for this visitor ---------- */
  var speed = $('[data-speed]');
  if (speed && window.PerformanceObserver) try {
    new PerformanceObserver(function (list, me) {
      var paint = list.getEntriesByName('first-contentful-paint')[0], nav = performance.getEntriesByType('navigation')[0];
      if (!paint) return;
      me.disconnect();
      var s = (paint.startTime - (nav && nav.activationStart || 0)) / 1000;
      if (s < 0.05 || s > 1.5 || location.hash) return; /* opened in the background, on a slow connection, or at a place further down, which the new line would push */
      $('b', speed).textContent = Math.max(0.1, s).toFixed(1); speed.hidden = false;
    }).observe({ type: 'paint', buffered: true });
  } catch (e) { /* an old browser: the line stays hidden */ }

  /* ---------- "ready-made or your own?": ticks move the dot, and the answer under it changes ---------- */
  $$('[data-check]').forEach(function (form) {
    var beam = $('.beam', form), go = $('[data-check-go]', form), link = go.href.split('?text='), says = $$('[data-v]', form);
    function look() {
      var on = $$('input:checked', form), own = on.filter(function (i) { return i.name === 'own'; }).length, ready = on.length - own;
      var v = !on.length ? 'none' : own > ready ? 'own' : ready > own ? 'ready' : 'tie';
      beam.style.setProperty('--t', on.length ? ((own - ready) / Math.max(own, ready)).toFixed(2) : 0);
      says.forEach(function (p) { p.hidden = p.dataset.v !== v; });
      go.hidden = !on.length;
      go.href = link[0] + '?text=' + link[1] + encodeURIComponent('\n\nמה שנכון אצלנו:' + on.map(function (i) { return '\n• ' + (i.dataset.say || i.nextElementSibling.textContent); }).join(''));
    }
    form.addEventListener('change', look);
    form.addEventListener('submit', function (e) { e.preventDefault(); });
    look(); addEventListener('pageshow', look); /* a page that comes back from the browser's history can already have ticks */
  });

  /* ---------- the process line fills up as it is read ---------- */
  $$('.steps').forEach(function (box) {
    var li = $$('li', box);
    if (reduce) { box.style.setProperty('--p', 1); li.forEach(function (x) { x.classList.add('on'); }); return; }
    scenes.push({
      read: function () { var r = box.getBoundingClientRect(); return clamp((innerHeight * 0.6 - r.top) / r.height); },
      write: function (p) {
        box.style.setProperty('--p', p.toFixed(4));
        li.forEach(function (x) { x.classList.toggle('on', p * box.offsetHeight >= x.offsetTop + 18); });
      }
    });
  });

  /* on paper every answer is open. Afterwards the page is as it was, at the same place */
  var opened = [];
  addEventListener('beforeprint', function () { paper = true; root.classList.add('printing'); opened = $$('details:not([open])'); opened.forEach(function (d) { d.open = true; }); });
  addEventListener('afterprint', function () { opened.forEach(function (d) { d.open = false; }); setTimeout(function () { paper = false; root.classList.remove('printing'); if (spot) spot.shape = ''; wake(); }, 500); /* they close slowly */ });

  wake();
})();
