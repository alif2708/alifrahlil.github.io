// Tombol ganti mode terang/gelap dengan animasi lingkaran
(function () {
  var root = document.documentElement;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var btn = document.getElementById("theme");
  root.setAttribute("data-theme", "dark");

  function flip() {
    root.setAttribute("data-theme", root.getAttribute("data-theme") === "dark" ? "light" : "dark");
  }

  btn.addEventListener("click", function () {
    if (reduce) { flip(); return; }
    if (document.startViewTransition) {
      var r = btn.getBoundingClientRect();
      var x = r.left + r.width / 2, y = r.top + r.height / 2;
      var end = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
      var t = document.startViewTransition(flip);
      t.ready.then(function () {
        root.animate(
          { clipPath: ["circle(0px at " + x + "px " + y + "px)", "circle(" + end + "px at " + x + "px " + y + "px)"] },
          { duration: 700, easing: "cubic-bezier(.4,0,.2,1)", pseudoElement: "::view-transition-new(root)" }
        );
      });
    } else {
      root.classList.add("theming");
      flip();
      setTimeout(function () { root.classList.remove("theming"); }, 600);
    }
  });
})();
