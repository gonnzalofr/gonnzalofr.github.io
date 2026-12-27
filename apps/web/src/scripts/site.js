/* site.js — (1) wide drawings and code are a tab stop only when they actually scroll. (2) the CV's print button, which
   needs a script, appears once there is one. */
(function () {
  var boxes = document.querySelectorAll('.fig__scroll, .listing pre');
  if (!boxes.length) return;
  function update() {
    Array.prototype.forEach.call(boxes, function (b) { b.tabIndex = b.scrollWidth > b.clientWidth ? 0 : -1; });
  }
  update(); window.addEventListener('resize', update);
})();

(function () {
  Array.prototype.forEach.call(document.querySelectorAll('[data-print]'), function (b) {
    b.hidden = false;
    b.addEventListener('click', function () { window.print(); });
  });
})();
