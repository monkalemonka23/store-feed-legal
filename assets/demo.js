/* Demo widgetu na stronie glownej i na stronie aplikacji.
   Jeden przycisk: cena spada, kod laduje w koszyku. Bez zaleznosci. */
(function () {
  'use strict';
  var box = document.querySelector('[data-demo]');
  if (!box) { return; }
  var btn = box.querySelector('[data-demo-use]');
  var price = box.querySelector('[data-demo-price]');
  var cart = box.querySelector('[data-demo-cart]');
  if (!btn || !price || !cart) { return; }
  btn.addEventListener('click', function () {
    var on = btn.getAttribute('aria-pressed') !== 'true';
    btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    btn.textContent = on ? 'Added' : 'Use code';
    price.innerHTML = on ? '<s>$40.00</s>$32.00' : '$40.00';
    cart.textContent = on ? '1 in cart, TOTE20 applied' : '1 in cart';
  });
})();
