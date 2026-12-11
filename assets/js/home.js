/* Homepage: highlight the step in view and show its screen in the sticky phone. */
(function () {
  document.documentElement.classList.add('js');
  var steps = document.querySelectorAll('.how-step');
  var shots = document.querySelectorAll('.how-phone .phone-screen img');
  if (!steps.length || !('IntersectionObserver' in window)) return;
  function activate(i) {
    steps.forEach(function (s, n) { s.classList.toggle('is-active', n === i); });
    shots.forEach(function (s, n) { s.classList.toggle('is-active', n === i); });
  }
  activate(0);
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) activate(Array.prototype.indexOf.call(steps, e.target));
    });
  }, { rootMargin: '-45% 0px -45% 0px' });
  steps.forEach(function (s) { io.observe(s); });
})();
