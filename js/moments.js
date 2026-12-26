// Foto kolase meluncur masuk saat bagian Moments terlihat di layar
(function () {
  var stage = document.getElementById("moments-stage");
  if (!stage) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
  stage.classList.add("pre");
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) { stage.classList.remove("pre"); io.disconnect(); }
    });
  }, { threshold: 0.2 });
  io.observe(stage);
})();
