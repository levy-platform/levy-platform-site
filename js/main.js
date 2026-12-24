/* Levy Platform v9: motion + small interactions. One IIFE, no build step.
   Content is fully visible without JS; hidden start-states apply only under html.anim. */
(function(){
  var root = document.documentElement;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = matchMedia('(pointer: fine)').matches;
  var narrow = matchMedia('(max-width: 900px)');
  var $ = function(s, c){ return (c || document).querySelector(s); };
  var $$ = function(s, c){ return [].slice.call((c || document).querySelectorAll(s)); };

  /* ---- split headlines into masked words (by word, never by letter: Hebrew-safe) ---- */
  function splitWords(el){
    $$('*', el).concat([el]).forEach(function(node){
      [].slice.call(node.childNodes).forEach(function(t){
        if (t.nodeType !== 3 || !t.nodeValue.trim()) return;
        var frag = document.createDocumentFragment();
        t.nodeValue.split(/(\s+)/).forEach(function(part){
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
          var w = document.createElement('span'); w.className = 'w';
          var i = document.createElement('span'); i.className = 'wi'; i.textContent = part;
          w.appendChild(i); frag.appendChild(w);
        });
        node.replaceChild(frag, t);
      });
    });
    el.setAttribute('aria-label', el.textContent.replace(/\s+/g, ' ').trim());
    $$('.w', el).forEach(function(w){ w.setAttribute('aria-hidden', 'true'); });
  }
  $$('[data-split]').forEach(splitWords);

  /* ---- nav border after scrolling ---- */
  var nav = $('.nav');
  function onScroll(){ nav.classList.toggle('scrolled', scrollY > 10); }
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* ---- courier app story: active step drives the phone screen ---- */
  var steps = $$('.sstep'), screens = $$('.scr'), cycle = null, current = 0;
  function setStep(i){
    current = i;
    steps.forEach(function(s, k){ s.classList.toggle('is-on', k === i); });
    screens.forEach(function(s, k){ s.classList.toggle('is-on', k === i); });
  }
  /* desktop: the active step is the last one whose top has passed the middle of the screen */
  var stepTick = false;
  function syncStep(){
    stepTick = false;
    if (narrow.matches || !steps.length) return;
    var mid = innerHeight * 0.55, active = 0;
    steps.forEach(function(s, k){ if (s.getBoundingClientRect().top < mid) active = k; });
    if (active !== current) setStep(active);
  }
  function queueStep(){ if (!stepTick) { stepTick = true; requestAnimationFrame(syncStep); } }
  addEventListener('scroll', queueStep, { passive: true });
  addEventListener('resize', queueStep);
  syncStep();
  /* on phones there is no sticky stage: cycle the screens while the story is on screen */
  var storyIO = new IntersectionObserver(function(entries){
    var visible = entries[0].isIntersecting;
    clearInterval(cycle); cycle = null;
    if (visible && narrow.matches && !reduce) {
      cycle = setInterval(function(){ setStep((current + 1) % steps.length); }, 3200);
    }
  });
  if ($('.story')) storyIO.observe($('.story'));

  /* ---- hero film: plays while on screen, and the captions follow it ---- */
  var film = $('#film'), filmBtn = $('.film-btn'), toasts = $$('.toast'), stopped = reduce;
  function filmState(){
    filmBtn.classList.toggle('is-paused', film.paused);
    filmBtn.setAttribute('aria-label', film.paused ? 'הפעלת הסרטון' : 'השהיית הסרטון');
  }
  function playFilm(){ var go = film.play(); if (go) go.catch(filmState); }
  if (film) {
    filmBtn.hidden = false; filmState();
    film.addEventListener('play', filmState);
    film.addEventListener('pause', filmState);
    film.addEventListener('timeupdate', function(){
      var on = 0;
      toasts.forEach(function(t, k){ if (film.currentTime >= +t.dataset.at) on = k; });
      toasts.forEach(function(t, k){ t.classList.toggle('show', k === on); });
    });
    filmBtn.addEventListener('click', function(){
      stopped = !film.paused;
      if (stopped) film.pause(); else playFilm();
    });
    new IntersectionObserver(function(entries){
      if (!entries[entries.length - 1].isIntersecting) film.pause();
      else if (!stopped) playFilm();
    }, { threshold: 0.2 }).observe(film);
  }

  /* ---- everything below needs GSAP; without it the page stays static and complete ---- */
  if (reduce || !window.gsap || !window.ScrollTrigger) return;
  root.classList.add('anim');
  gsap.registerPlugin(ScrollTrigger);

  /* smooth scroll on mouse/trackpad only; touch keeps native scrolling */
  var lenis = null;
  if (window.Lenis && finePointer) {
    lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(function(t){ lenis.raf(t * 1000); });
    gsap.ticker.lagSmoothing(0);
  }
  /* in-page links: let Lenis glide, offset by the sticky nav */
  document.addEventListener('click', function(e){
    var a = e.target.closest && e.target.closest('a[href^="#"]');
    if (!a) return;
    var id = a.getAttribute('href'), target = id.length > 1 ? $(id) : null;
    if (!target || !lenis) return;
    e.preventDefault();
    lenis.scrollTo(target, { offset: -72, duration: 1.4 });
  });

  var EASE = 'expo.out';

  /* hero plays on load, not on scroll */
  var hero = $('.hero');
  var tl = gsap.timeline({ delay: 0.15 });
  tl.to($$('[data-split] .wi', hero), { y: 0, duration: 1.1, ease: EASE, stagger: 0.07 })
    .to($$('[data-reveal]', hero), { opacity: 1, y: 0, duration: 1, ease: EASE, stagger: 0.1 }, '-=0.8');
  gsap.to('.hv', { y: -10, duration: 3.2, ease: 'sine.inOut', yoyo: true, repeat: -1 });
  gsap.to('.hero .iphone', { y: -30, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } });

  /* section headlines: words rise out of their masks */
  $$('[data-split]').forEach(function(h){
    if (hero.contains(h)) return;
    gsap.to($$('.wi', h), { y: 0, duration: 1.1, ease: EASE, stagger: 0.06,
      scrollTrigger: { trigger: h, start: 'top 86%', once: true } });
  });

  /* everything else fades up in small batches */
  ScrollTrigger.batch($$('[data-reveal]').filter(function(el){ return !hero.contains(el); }), {
    start: 'top 90%', once: true,
    onEnter: function(batch){ gsap.to(batch, { opacity: 1, y: 0, duration: 1, ease: EASE, stagger: 0.08, overwrite: true }); }
  });

  /* stats count up from zero */
  $$('[data-count]').forEach(function(el){
    var end = +el.dataset.count, o = { v: 0 };
    el.textContent = '0';
    gsap.to(o, { v: end, duration: 1.6, ease: 'power3.out', onUpdate: function(){ el.textContent = Math.round(o.v); },
      scrollTrigger: { trigger: el, start: 'top 92%', once: true } });
  });

  /* thin reading-progress bar and the process timeline fill */
  gsap.to('.progress', { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: 0.3 } });
  if ($('.line i')) gsap.to('.line i', { scaleX: 1, ease: 'none',
    scrollTrigger: { trigger: '.steps', start: 'top 75%', end: 'bottom 60%', scrub: 0.6 } });

  /* positions shift once the web fonts land */
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ ScrollTrigger.refresh(); });
})();
