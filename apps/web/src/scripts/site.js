/* site.js — progressive enhancement only (site works with JS disabled):
   (1) marks html.js for JS-only triggers like Print A4; (2) --head-h for sticky scroll-margin;
   (3) scrollable-figure tab stops; (4) [data-print] click -> window.print(); (5) ?depth=short radio sync. */
document.documentElement.classList.add('js');

(function () {
  var head = document.querySelector('.head');
  if (!head || !('ResizeObserver' in window)) return;
  var root = document.documentElement.style;
  new ResizeObserver(function () {
    if (getComputedStyle(head).position === 'sticky') root.setProperty('--head-h', head.offsetHeight + 'px');
    else root.removeProperty('--head-h');
  }).observe(head);
})();

(function () {
  var figs = document.querySelectorAll('.fig__scroll');
  if (!figs.length) return;
  function update() {
    Array.prototype.forEach.call(figs, function (f) { f.tabIndex = f.scrollWidth > f.clientWidth ? 0 : -1; });
  }
  update();
  window.addEventListener('resize', update);
})();

(function () {
  var prints = document.querySelectorAll('[data-print]');
  Array.prototype.forEach.call(prints, function (btn) {
    btn.addEventListener('click', function () { window.print(); });
  });
})();

(function () {
  if (new URLSearchParams(location.search).get('depth') !== 'short') return;
  var radio = document.getElementById('depth-short');
  if (radio && radio instanceof HTMLInputElement) radio.checked = true;
})();
