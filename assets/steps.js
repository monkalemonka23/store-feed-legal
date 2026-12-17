/* Zwijanie sekcji z wyliczeniami po przewinieciu (2026-12-16, poprawione
   2026-12-17). Punkt, ktory wyjechal nad gorna czesc ekranu, chowa swoj
   opis, a jego numer zamienia sie w zielona buzke "tym zajmuje sie Store
   Feed". Przewiniecie w gore cofa to.

   Zwiniecie skraca strone, wiec wszystko ponizej podjezdza w gore - przez
   to kotwice ladowaly w zlym miejscu, a naglowki chowaly sie pod paskiem.
   Dlatego o tyle samo przesuwamy przewiniecie: widok stoi w miejscu.
   Z tego samego powodu zwijanie jest natychmiastowe, bez animacji
   wysokosci - inaczej nie da sie zmierzyc roznicy w chwili zmiany.

   Bez JavaScriptu i bez IntersectionObserver wszystko zostaje rozwiniete. */
(function () {
  'use strict';
  var steps = document.querySelectorAll('.step');
  if (!steps.length || !('IntersectionObserver' in window)) return;

  function setDone(el, done) {
    if (el.classList.contains('is-done') === done) return;
    var before = el.getBoundingClientRect().height;
    el.classList.toggle('is-done', done);
    var delta = el.getBoundingClientRect().height - before;
    if (delta) {
      try { window.scrollBy({ top: delta, left: 0, behavior: 'instant' }); }
      catch (e) { window.scrollBy(0, delta); }
    }
  }

  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      var line = e.rootBounds ? e.rootBounds.top : 0;
      setDone(e.target, !e.isIntersecting && e.boundingClientRect.bottom <= line);
    });
  }, { rootMargin: '-26% 0px 0px 0px', threshold: 0 });

  for (var i = 0; i < steps.length; i++) io.observe(steps[i]);
}());
