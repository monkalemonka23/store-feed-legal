/* Zwijanie sekcji z wyliczeniami po przewinieciu (2026-12-16, poprawki
   2026-12-17). Punkt, ktory wyjechal nad gorna czesc ekranu, chowa swoj
   opis, a jego numer zamienia sie w zielona buzke. Przewiniecie w gore
   cofa to.

   Dwie rzeczy, ktore trzeba tu obsluzyc:

   1. Zwiniecie skraca strone, wiec wszystko ponizej podjezdza w gore.
      Przy zwyklym przewijaniu przesuwamy o te sama wysokosc przewiniecie,
      zeby widok stal w miejscu.
   2. Skok po kotwicy (klikniecie w menu) jedzie plynnie przez strone.
      Gdyby po drodze zwijac punkty, kompensacja bilaby sie z animacja
      przewijania: strona pelzla przez sekcje z buzkami, zamiast dojechac
      do celu (zgloszone 2026-12-17). Dlatego na czas skoku zwijanie jest
      wstrzymane, a po zatrzymaniu sie strony stany sa ustawiane naraz,
      bez kompensacji, i widok jest dociagany do celu kotwicy.

   Bez JavaScriptu i bez IntersectionObserver wszystko zostaje rozwiniete. */
(function () {
  'use strict';
  var steps = document.querySelectorAll('.step');
  if (!steps.length) return;

  var LINE = 0.26;          /* linia zwijania: 26% wysokosci okna */
  var jumping = false, target = null, timer = null, guard = null;

  function isAbove(el) {
    return el.getBoundingClientRect().bottom <= window.innerHeight * LINE;
  }

  /* ustawienie stanow naraz, bez przesuwania przewiniecia */
  function paintAll() {
    for (var i = 0; i < steps.length; i++) {
      steps[i].classList.toggle('is-done', isAbove(steps[i]));
    }
  }

  /* pojedyncza zmiana przy zwyklym przewijaniu, z kompensacja wysokosci */
  function setDone(el, done) {
    if (el.classList.contains('is-done') === done) return;
    var before = el.getBoundingClientRect().height;
    el.classList.toggle('is-done', done);
    var delta = el.getBoundingClientRect().height - before;
    if (!delta) return;
    try { window.scrollBy({ top: delta, left: 0, behavior: 'instant' }); }
    catch (e) { window.scrollBy(0, delta); }
  }

  function settle() {
    clearInterval(timer); clearTimeout(guard);
    jumping = false;
    paintAll();
    if (target) {
      try { target.scrollIntoView({ block: 'start', behavior: 'instant' }); }
      catch (e) { target.scrollIntoView(true); }
      target = null;
    }
  }

  /* czekamy, az strona przestanie sie przewijac (0,24 s bez zmiany) */
  function startJump(el) {
    target = el || null;
    jumping = true;
    clearInterval(timer); clearTimeout(guard);
    var last = -1, same = 0;
    timer = setInterval(function () {
      var y = window.pageYOffset;
      if (y === last) { if (++same >= 3) { settle(); } }
      else { same = 0; last = y; }
    }, 80);
    guard = setTimeout(settle, 3000);
  }

  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
    if (!a) return;
    var href = a.getAttribute('href') || '';
    var hash = href.indexOf('#');
    if (hash < 0) return;
    var path = href.slice(0, hash);
    if (path && path !== location.pathname) return;   /* link na inna strone */
    var id = href.slice(hash + 1);
    if (id) startJump(document.getElementById(id));
  }, true);

  window.addEventListener('hashchange', function () {
    startJump(location.hash ? document.getElementById(location.hash.slice(1)) : null);
  });

  /* wlasne przewiniecie w trakcie skoku: nie dociagamy juz do celu */
  ['wheel', 'touchstart', 'keydown'].forEach(function (ev) {
    window.addEventListener(ev, function () { if (jumping) target = null; }, { passive: true });
  });

  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      if (jumping) return;
      entries.forEach(function (e) {
        var line = e.rootBounds ? e.rootBounds.top : 0;
        setDone(e.target, !e.isIntersecting && e.boundingClientRect.bottom <= line);
      });
    }, { rootMargin: '-26% 0px 0px 0px', threshold: 0 });
    for (var i = 0; i < steps.length; i++) io.observe(steps[i]);
  }
}());
