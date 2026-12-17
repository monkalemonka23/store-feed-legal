/* Zwijanie sekcji z wyliczeniami po przewinieciu (2026-12-16, przepisane
   2026-12-17). Punkt, ktory wyjechal nad gorna czesc ekranu, chowa swoj
   opis, a jego numer zamienia sie w zielona buzke. Przewiniecie w gore
   cofa to.

   Dlaczego to nie jest samo przelaczanie klasy:

   1. Zwiniecie skraca strone, wiec cala tresc ponizej podjezdza w gore.
      Przy zwyklym przewijaniu przesuwamy o te sama wysokosc przewiniecie,
      zeby to, co czytelnik ma przed oczami, stalo w miejscu.
   2. Przy skoku po kotwicy ta kompensacja jest szkodliwa: przegladarka
      ustawia cel pod paskiem, a potem punkty wyzej zwijaja sie i widok
      ucieka (zmierzone 2026-12-17: cel 305 px za nisko, dokladnie tyle,
      ile zwinelo sie wyzej). Dlatego skok obslugujemy sami, w calosci
      w jednym kroku: przewiniecie do celu, ustawienie stanow bez
      kompensacji, dociagniecie do celu. Przegladarka maluje dopiero po
      calym kroku, wiec nie widac zadnego przeskoku.

   Strona nie ma plynnego przewijania (patrz assets/site.css), wiec skok
   jest natychmiastowy i nie ma czego przerywac.

   Bez JavaScriptu i bez IntersectionObserver wszystko zostaje rozwiniete. */
(function () {
  'use strict';
  var steps = document.querySelectorAll('.step');
  if (!steps.length) return;

  var LINE = 0.26;        /* linia zwijania: 26% wysokosci okna */
  var jumping = false;

  function isAbove(el) {
    return el.getBoundingClientRect().bottom <= window.innerHeight * LINE;
  }

  function paintAll() {
    for (var i = 0; i < steps.length; i++) {
      steps[i].classList.toggle('is-done', isAbove(steps[i]));
    }
  }

  function setDone(el, done) {
    if (el.classList.contains('is-done') === done) return;
    var before = el.getBoundingClientRect().height;
    el.classList.toggle('is-done', done);
    if (jumping) return;
    var delta = el.getBoundingClientRect().height - before;
    if (!delta) return;
    try { window.scrollBy({ top: delta, left: 0, behavior: 'instant' }); }
    catch (e) { window.scrollBy(0, delta); }
  }

  function goTo(el) {
    jumping = true;
    try { el.scrollIntoView({ block: 'start', behavior: 'instant' }); }
    catch (e) { el.scrollIntoView(true); }
    paintAll();
    try { el.scrollIntoView({ block: 'start', behavior: 'instant' }); }
    catch (e) { el.scrollIntoView(true); }
    jumping = false;
  }

  document.addEventListener('click', function (e) {
    if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
    if (!a) return;
    var href = a.getAttribute('href') || '';
    var hash = href.indexOf('#');
    if (hash < 0) return;
    var path = href.slice(0, hash);
    if (path && path !== location.pathname) return;      /* odnosnik na inna strone */
    var id = href.slice(hash + 1);
    var el = id && document.getElementById(id);
    if (!el) return;
    e.preventDefault();
    goTo(el);
    /* adres w pasku i przycisk wstecz jak przy zwyklym kliknieciu */
    if (window.history && history.pushState) { history.pushState(null, '', '#' + id); }
    else { location.hash = id; }
    /* czytnik ekranu i klawiatura: dalsza nawigacja rusza od celu */
    if (!el.hasAttribute('tabindex')) { el.setAttribute('tabindex', '-1'); }
    try { el.focus({ preventScroll: true }); } catch (err) { /* starsze przegladarki */ }
  }, true);

  function fromHash() {
    var el = location.hash && document.getElementById(location.hash.slice(1));
    if (el) goTo(el); else paintAll();
  }
  window.addEventListener('hashchange', fromHash);
  window.addEventListener('popstate', fromHash);
  if (location.hash) { setTimeout(fromHash, 0); }

  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        var line = e.rootBounds ? e.rootBounds.top : 0;
        setDone(e.target, !e.isIntersecting && e.boundingClientRect.bottom <= line);
      });
    }, { rootMargin: '-26% 0px 0px 0px', threshold: 0 });
    for (var i = 0; i < steps.length; i++) io.observe(steps[i]);
  }
}());
