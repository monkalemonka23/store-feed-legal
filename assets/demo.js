/* Demo widgetu na stronie glownej i na stronie aplikacji.
   Jeden przycisk: kod laduje w koszyku. Ceny na stronie sie nie zmieniaja,
   bo widget ich nie dotyka. Bez zaleznosci. */
(function () {
  'use strict';
  var box = document.querySelector('[data-demo]');
  if (!box) { return; }
  var btn = box.querySelector('[data-demo-use]');
  var cart = box.querySelector('[data-demo-cart]');
  if (!btn || !cart) { return; }
  btn.addEventListener('click', function () {
    var on = btn.getAttribute('aria-pressed') !== 'true';
    btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    btn.textContent = on ? 'Added' : 'Use code';
    cart.textContent = on ? '1 in cart, TOTE20 applied' : '1 in cart';
    cart.className = on ? 'demo__cart demo__cart--on' : 'demo__cart';
  });
})();
