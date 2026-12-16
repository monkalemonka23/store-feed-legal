/* Zwijanie sekcji z wyliczeniami po przewinieciu (2026-12-16).
   Punkt, ktory wyjechal nad gorna czesc ekranu, chowa swoj opis i dostaje
   zielona buzke "tym zajmuje sie Store Feed". Przewiniecie w gore cofa to.
   Bez JavaScriptu i bez IntersectionObserver wszystko zostaje rozwiniete. */
(function () {
  'use strict';
  var steps = document.querySelectorAll('.step');
  if (!steps.length || !('IntersectionObserver' in window)) return;

  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      var line = e.rootBounds ? e.rootBounds.top : 0;
      var done = !e.isIntersecting && e.boundingClientRect.bottom <= line;
      e.target.classList.toggle('is-done', done);
    });
  }, { rootMargin: '-26% 0px 0px 0px', threshold: 0 });

  for (var i = 0; i < steps.length; i++) io.observe(steps[i]);
}());
